import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

import type { MiniConfig } from '../types/wetpaint';
import { downloadDataUrl, downloadTextFile } from '../lib/storage';
import { createStudioAssetPackage, slugifyAssetName } from '../lib/assetPackage';
import { buildMiniature, disposeGroup, PAINT_SWATCHES } from './miniatureModel';
import { MiniatureStudioControls } from './MiniatureStudioControls';

interface MiniatureStudioProps {
  mini: MiniConfig;
  onUpdateMini: (next: MiniConfig) => void;
}

export const MiniatureStudio: React.FC<MiniatureStudioProps> = ({ mini, onUpdateMini }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [dockOpen, setDockOpen] = useState(true);
  const [dockTab, setDockTab] = useState<'sculpt' | 'paint' | 'camera'>('sculpt');
  const [spin, setSpin] = useState(false);

  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const miniGroupRef = useRef<THREE.Group | null>(null);
  const spinRef = useRef(spin);
  const requestRenderRef = useRef<() => void>(() => {});
  const targetCamRef = useRef<THREE.Vector3 | null>(null);

  useEffect(() => {
    spinRef.current = spin;
    requestRenderRef.current();
  }, [spin]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#dfe4ea');
    scene.fog = new THREE.Fog('#dfe4ea', 8, 18);
    sceneRef.current = scene;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 520;
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    camera.position.set(2.8, 2.3, 4.4);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Studio RoomEnvironment reflection map
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    // Warm/Cool 3-point studio rig
    const hemi = new THREE.HemisphereLight('#f5f8ff', '#a8a29e', 1.15);
    scene.add(hemi);

    const key = new THREE.DirectionalLight('#fff6e8', 2.2);
    key.position.set(4, 6, 4);
    key.castShadow = !isSoftwareGl;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -3;
    key.shadow.camera.right = 3;
    key.shadow.camera.top = 4;
    key.shadow.camera.bottom = -2;
    key.shadow.bias = -0.0005;
    key.shadow.normalBias = 0.02;
    scene.add(key);

    const rim = new THREE.DirectionalLight('#bfdbfe', 1.0);
    rim.position.set(-4, 3.5, -4);
    scene.add(rim);

    // Subtle studio floor disk + radial contact shadow
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(7, 48),
      new THREE.MeshStandardMaterial({ color: '#d5dbe3', roughness: 0.92, metalness: 0.0 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.004;
    floor.receiveShadow = true;
    scene.add(floor);

    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const sctx = shadowCanvas.getContext('2d');
    if (sctx) {
      const grad = sctx.createRadialGradient(64, 64, 8, 64, 64, 60);
      grad.addColorStop(0, 'rgba(17,20,24,0.42)');
      grad.addColorStop(0.55, 'rgba(17,20,24,0.14)');
      grad.addColorStop(1, 'rgba(17,20,24,0)');
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 128, 128);
    }
    const contactTex = new THREE.CanvasTexture(shadowCanvas);
    const contactPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 2.6),
      new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, depthWrite: false })
    );
    contactPlane.rotation.x = -Math.PI / 2;
    contactPlane.position.y = 0.001;
    scene.add(contactPlane);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.15, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.1;
    controls.maxDistance = 8.5;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();
    controlsRef.current = controls;

    const holder = new THREE.Group();
    scene.add(holder);
    miniGroupRef.current = holder;

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const st = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) frameId = window.setTimeout(poll, 5);
        else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        let keepGoing = false;
        if (spinRef.current && miniGroupRef.current) {
          miniGroupRef.current.rotation.y += 0.014;
          keepGoing = true;
        }
        if (targetCamRef.current) {
          camera.position.lerp(targetCamRef.current, 0.14);
          if (camera.position.distanceTo(targetCamRef.current) < 0.02) {
            camera.position.copy(targetCamRef.current);
            targetCamRef.current = null;
          } else {
            keepGoing = true;
          }
        }
        controls.update();
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty || keepGoing) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };
    requestRenderRef.current = requestRender;

    controls.addEventListener('change', requestRender);
    controls.addEventListener('start', () => {
      targetCamRef.current = null;
    });

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    ro.observe(container);

    // Build initial figure
    const fig = buildMiniature(mini);
    holder.add(fig);
    if (!isSoftwareGl) renderer.compile(scene, camera);
    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      disposeGroup(holder);
      contactTex.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, []);

  // Rebuild composite mesh whenever mini config updates
  useEffect(() => {
    const holder = miniGroupRef.current;
    if (!holder) return;
    disposeGroup(holder);
    holder.add(buildMiniature(mini));
    requestRenderRef.current();
  }, [mini]);

  const setCameraPreset = (pos: [number, number, number]) => {
    targetCamRef.current = new THREE.Vector3(...pos);
    requestRenderRef.current();
  };

  const handleSnapshot = () => {
    const r = rendererRef.current;
    const s = sceneRef.current;
    const c = cameraRef.current;
    if (!r || !s || !c) return;
    r.render(s, c);
    const fileName = slugifyAssetName(mini.name) + '-mini.png';
    downloadDataUrl(fileName, r.domElement.toDataURL('image/png'));
    downloadTextFile(fileName.replace(/\.png$/i, '.asset.json'), JSON.stringify(
      createStudioAssetPackage({ kind: 'miniature-preview', name: mini.name, fileName, format: 'png',
        width: r.domElement.width, height: r.domElement.height,
        extra: { exportCapability: 'png-snapshot-only', meshExport: false } }),
      null, 2
    ), 'application/json');
  };

  const randomizeMini = () => {
    const p = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
    onUpdateMini({
      ...mini,
      archetype: p(['duelist', 'painter', 'warden', 'scholar']),
      headgear: p(['none', 'hood', 'beret', 'helm', 'crown', 'brimhat']),
      weapon: p(['brushblade', 'sword', 'staff', 'halberd', 'hammer', 'spear']),
      offhand: p(['none', 'shield', 'palette', 'lantern', 'tome']),
      base: p(['round', 'cobble', 'hex', 'palette']),
      pose: p(['ready', 'guard', 'cast', 'heroic']),
      finish: p(['matte', 'satin', 'wet', 'metallic', 'drybrush']),
      cloakColor: p(PAINT_SWATCHES),
      accentColor: p(PAINT_SWATCHES),
      armorColor: p(['#3B4A5E', '#4B5563', '#64748B', '#27272A', '#57534E']),
    });
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#dfe4ea]">
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />
      <MiniatureStudioControls
        mini={mini} onUpdateMini={onUpdateMini} dockOpen={dockOpen} onToggleDock={() => setDockOpen(v => !v)}
        dockTab={dockTab} onSetDockTab={setDockTab} spin={spin} onToggleSpin={() => setSpin(v => !v)}
        onSnapshot={handleSnapshot} onRandomize={randomizeMini} onCameraPreset={setCameraPreset}
      />
    </div>
  );
};
