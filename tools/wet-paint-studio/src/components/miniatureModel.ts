import * as THREE from 'three';
import type { MiniConfig, MiniFinish } from '../types/wetpaint';

export const FINISH_PARAMS: Record<
  MiniFinish,
  { roughness: number; metalness: number; clearcoat: number; armorMetalBoost: number; label: string }
> = {
  matte: { roughness: 0.88, metalness: 0.04, clearcoat: 0.0, armorMetalBoost: 0.0, label: 'Matte Primer' },
  satin: { roughness: 0.48, metalness: 0.14, clearcoat: 0.15, armorMetalBoost: 0.25, label: 'Satin Acrylic' },
  wet: { roughness: 0.18, metalness: 0.12, clearcoat: 0.9, armorMetalBoost: 0.2, label: 'Wet Gloss' },
  metallic: { roughness: 0.28, metalness: 0.72, clearcoat: 0.35, armorMetalBoost: 0.25, label: 'Metallic Ink' },
  drybrush: { roughness: 0.72, metalness: 0.22, clearcoat: 0.0, armorMetalBoost: 0.3, label: 'Drybrush' },
};

export const PAINT_SWATCHES = ['#1D4ED8', '#C83E2B', '#C28218', '#1F6E52', '#3B4A5E', '#1E242B', '#94A3B8', '#D9B59A'];

export function disposeGroup(group: THREE.Group) {
  group.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.geometry.dispose();
      if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
      else child.material.dispose();
    }
  });
  group.clear();
}

export function buildMiniature(cfg: MiniConfig): THREE.Group {
  const root = new THREE.Group();
  const fp = FINISH_PARAMS[cfg.finish];

  const makeMat = (hex: string, opts?: { metal?: number; rough?: number; coat?: number }) =>
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(hex),
      roughness: opts?.rough ?? fp.roughness,
      metalness: opts?.metal ?? fp.metalness,
      clearcoat: opts?.coat ?? fp.clearcoat,
      clearcoatRoughness: cfg.finish === 'wet' ? 0.08 : 0.25,
    });

  const skinMat = makeMat(cfg.skinColor, { rough: Math.max(0.32, fp.roughness * 0.92), metal: 0.02 });
  const armorMat = makeMat(cfg.armorColor, {
    metal: Math.min(0.95, fp.metalness + fp.armorMetalBoost),
    rough: Math.max(0.2, fp.roughness - 0.14),
  });
  const cloakMat = makeMat(cfg.cloakColor, { rough: Math.min(0.96, fp.roughness + 0.18), metal: 0.04 });
  const weaponMat = makeMat(cfg.weaponColor, { metal: 0.78, rough: 0.24, coat: 0.3 });
  const accentMat = makeMat(cfg.accentColor, { metal: 0.55, rough: 0.32, coat: fp.clearcoat });
  const baseMat = makeMat(cfg.baseColor, { rough: 0.85, metal: 0.06, coat: 0.0 });

  // 1. Base Plinth (bottom-center flush at y = 0)
  const plinthGroup = new THREE.Group();
  const baseH = 0.22;
  if (cfg.base === 'hex') {
    const geo = new THREE.CylinderGeometry(0.92, 1.0, baseH, 6);
    const m = new THREE.Mesh(geo, baseMat);
    m.position.y = baseH / 2;
    m.castShadow = true;
    m.receiveShadow = true;
    plinthGroup.add(m);
  } else if (cfg.base === 'palette') {
    const shape = new THREE.Shape();
    shape.absellipse(0, 0, 1.05, 0.82, 0, Math.PI * 2, false, 0);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: baseH - 0.05, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.04, bevelSegments: 2 });
    geo.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, makeMat('#c8a882', { rough: 0.55, metal: 0.05, coat: 0.2 }));
    m.position.y = 0.04;
    m.castShadow = true;
    m.receiveShadow = true;
    plinthGroup.add(m);
    // Pigment dabs on palette base
    ['#1D4ED8', '#C83E2B', '#1F6E52', '#C28218'].forEach((c, i) => {
      const a = -0.7 + i * 0.55;
      const dab = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 14, 10),
        makeMat(c, { rough: 0.16, coat: 0.9, metal: 0.04 })
      );
      dab.scale.set(1.2, 0.35, 1);
      dab.position.set(Math.cos(a) * 0.68, baseH + 0.01, Math.sin(a) * 0.5);
      plinthGroup.add(dab);
    });
  } else {
    // Round bevelled lip plinth (LatheGeometry)
    const pts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.98, 0),
      new THREE.Vector2(0.94, baseH * 0.65),
      new THREE.Vector2(0.86, baseH),
      new THREE.Vector2(0, baseH),
    ];
    const geo = new THREE.LatheGeometry(pts, 36);
    const m = new THREE.Mesh(geo, baseMat);
    m.castShadow = true;
    m.receiveShadow = true;
    plinthGroup.add(m);
    // Rim accent ring
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.87, 0.025, 10, 36), accentMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = baseH - 0.015;
    plinthGroup.add(rim);
    if (cfg.base === 'cobble') {
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + 0.2;
        const r = 0.44 + (i % 2) * 0.18;
        const tile = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.2), makeMat('#7b838d', { rough: 0.9, metal: 0.02 }));
        tile.position.set(Math.cos(ang) * r, baseH + 0.02, Math.sin(ang) * r);
        tile.rotation.y = ang * 0.7;
        tile.receiveShadow = true;
        plinthGroup.add(tile);
      }
    }
  }
  root.add(plinthGroup);

  // Figure group seated directly on baseH
  const fig = new THREE.Group();
  fig.position.y = baseH;
  if (cfg.pose === 'heroic') fig.rotation.y = -0.22;
  else if (cfg.pose === 'guard') fig.rotation.y = 0.28;
  root.add(fig);

  // 2. Legs & Boots
  const stanceX = cfg.pose === 'guard' ? 0.2 : cfg.pose === 'heroic' ? 0.22 : 0.16;
  const bootMat = makeMat('#242830', { rough: 0.7, metal: 0.1 });
  [-1, 1].forEach((side) => {
    const leg = new THREE.Group();
    leg.position.set(side * stanceX, 0, cfg.pose === 'heroic' ? side * -0.07 : side * 0.03);
    const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.38, 12), bootMat);
    boot.position.y = 0.19;
    boot.castShadow = true;
    leg.add(boot);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.28), bootMat);
    foot.position.set(0, 0.055, 0.06);
    foot.castShadow = true;
    leg.add(foot);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.42, 12), armorMat);
    thigh.position.y = 0.56;
    thigh.castShadow = true;
    leg.add(thigh);
    fig.add(leg);
  });

  // 3. Lower Tunic / Coat Skirt
  const skirtScale = cfg.archetype === 'scholar' || cfg.archetype === 'painter' ? 1.15 : 0.92;
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38 * skirtScale, 0.48, 18), cloakMat);
  skirt.position.y = 0.78;
  skirt.castShadow = true;
  fig.add(skirt);

  // Belt & Buckle
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.305, 0.305, 0.1, 20), bootMat);
  belt.position.y = 1.0;
  fig.add(belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.08), accentMat);
  buckle.position.set(0, 1.0, 0.29);
  fig.add(buckle);

  // 4. Torso / Cuirass
  const chestW = cfg.archetype === 'warden' ? 1.18 : cfg.archetype === 'duelist' ? 0.92 : 1.0;
  const torsoPts = [
    new THREE.Vector2(0.24 * chestW, 0),
    new THREE.Vector2(0.32 * chestW, 0.38),
    new THREE.Vector2(0.34 * chestW, 0.6),
    new THREE.Vector2(0.21 * chestW, 0.74),
    new THREE.Vector2(0, 0.74),
  ];
  const torso = new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 20), armorMat);
  torso.position.y = 1.02;
  torso.scale.z = 0.74;
  torso.castShadow = true;
  fig.add(torso);

  // Chest sash / painterly diagonal strap
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.045, 8, 24), accentMat);
  strap.position.set(0, 1.38, 0);
  strap.rotation.set(0.25, 0, 0.85);
  strap.scale.z = 0.78;
  fig.add(strap);

  // 5. Pauldrons / Shoulder Pads
  [-1, 1].forEach((side) => {
    const p = new THREE.Mesh(
      new THREE.SphereGeometry(cfg.archetype === 'warden' ? 0.21 : 0.15, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.65),
      cfg.archetype === 'warden' ? armorMat : cloakMat
    );
    p.position.set(side * 0.37 * chestW, 1.62, 0);
    p.rotation.z = side * -0.4;
    p.castShadow = true;
    fig.add(p);
  });

  // 6. Cloak / Cape (Extruded curve behind torso)
  if (cfg.hasCape) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.68, -0.22),
      new THREE.Vector3(0, 1.15, -0.4),
      new THREE.Vector3(0, 0.45, -0.58),
    ]);
    const capeShape = new THREE.Shape();
    capeShape.moveTo(-0.34, 0);
    capeShape.lineTo(0.34, 0);
    capeShape.lineTo(0.46, -1.24);
    capeShape.quadraticCurveTo(0, -1.36, -0.46, -1.24);
    capeShape.closePath();
    const capeGeo = new THREE.ExtrudeGeometry(capeShape, { depth: 0.05, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.015 });
    const cape = new THREE.Mesh(capeGeo, cloakMat);
    cape.position.set(0, 1.66, -0.24);
    cape.rotation.x = 0.22;
    cape.castShadow = true;
    fig.add(cape);
    // Clasp
    const clasp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 12), accentMat);
    clasp.rotation.x = Math.PI / 2;
    clasp.position.set(0, 1.64, 0.23);
    fig.add(clasp);
    void curve;
  }

  // 7. Neck & Head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.98, 0.02);
  headGroup.rotation.y = cfg.pose === 'heroic' ? 0.22 : cfg.pose === 'guard' ? -0.18 : 0;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.16, 12), skinMat);
  neck.position.y = -0.22;
  headGroup.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 20), skinMat);
  head.scale.set(0.92, 1.08, 0.96);
  head.castShadow = true;
  headGroup.add(head);

  // Subtle sculpted nose & brows
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.1, 8), skinMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 0, 0.24);
  headGroup.add(nose);

  // 8. Headgear
  if (cfg.headgear === 'beret') {
    const beret = new THREE.Mesh(new THREE.SphereGeometry(0.27, 20, 14), cloakMat);
    beret.scale.set(1.16, 0.42, 1.08);
    beret.position.set(0.05, 0.22, -0.02);
    beret.rotation.z = -0.28;
    beret.castShadow = true;
    headGroup.add(beret);
    const nib = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.08, 8), accentMat);
    nib.position.set(0.09, 0.34, -0.02);
    headGroup.add(nib);
  } else if (cfg.headgear === 'hood') {
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.29, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.68), cloakMat);
    hood.position.set(0, 0.04, -0.04);
    hood.rotation.x = -0.3;
    hood.castShadow = true;
    headGroup.add(hood);
  } else if (cfg.headgear === 'brimhat') {
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.56, 0.04, 28), cloakMat);
    brim.position.y = 0.17;
    brim.rotation.x = -0.08;
    brim.castShadow = true;
    headGroup.add(brim);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.48, 20), cloakMat);
    cone.position.set(0, 0.4, -0.02);
    cone.rotation.x = -0.14;
    cone.castShadow = true;
    headGroup.add(cone);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.03, 8, 24), accentMat);
    band.rotation.x = Math.PI / 2 - 0.08;
    band.position.y = 0.21;
    headGroup.add(band);
  } else if (cfg.headgear === 'helm') {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.27, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.6), weaponMat);
    dome.position.y = 0.05;
    dome.castShadow = true;
    headGroup.add(dome);
    const crest = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.2, 0.42), accentMat);
    crest.position.set(0, 0.3, -0.02);
    crest.castShadow = true;
    headGroup.add(crest);
  } else if (cfg.headgear === 'crown') {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 10, 24), accentMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.2;
    headGroup.add(ring);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.14, 6), accentMat);
      spike.position.set(Math.cos(a) * 0.22, 0.28, Math.sin(a) * 0.22);
      headGroup.add(spike);
    }
  }
  fig.add(headGroup);

  // 9. Right Arm + Primary Weapon
  const rightArm = new THREE.Group();
  rightArm.position.set(-0.37 * chestW, 1.56, 0);
  if (cfg.pose === 'cast') rightArm.rotation.set(-1.1, 0, 0.2);
  else if (cfg.pose === 'heroic') rightArm.rotation.set(-0.65, 0.2, 0.35);
  else rightArm.rotation.set(-0.35, 0, 0.2);
  const rUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.56, 12), armorMat);
  rUpper.position.y = -0.26;
  rUpper.castShadow = true;
  rightArm.add(rUpper);
  const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), skinMat);
  rHand.position.set(0, -0.56, 0);
  rightArm.add(rHand);

  const wpn = new THREE.Group();
  wpn.position.set(0, -0.58, 0.06);
  wpn.rotation.x = Math.PI / 2 - 0.35;
  if (cfg.weapon === 'brushblade') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.032, 1.38, 10), makeMat('#6b4c35', { rough: 0.6 }));
    shaft.position.y = 0.42;
    shaft.castShadow = true;
    wpn.add(shaft);
    const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.038, 0.2, 12), weaponMat);
    ferrule.position.y = 1.12;
    wpn.add(ferrule);
    const bristles = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 14), makeMat(cfg.cloakColor, { rough: 0.22, coat: 0.85 }));
    bristles.position.y = 1.36;
    bristles.castShadow = true;
    wpn.add(bristles);
  } else if (cfg.weapon === 'sword') {
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.32, 8), bootMat);
    wpn.add(hilt);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.07), accentMat);
    guard.position.y = 0.16;
    wpn.add(guard);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.15, 0.025), weaponMat);
    blade.position.y = 0.75;
    blade.castShadow = true;
    wpn.add(blade);
  } else if (cfg.weapon === 'staff') {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.75, 10), makeMat('#6b4c35', { rough: 0.7 }));
    pole.position.y = 0.56;
    pole.castShadow = true;
    wpn.add(pole);
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), makeMat(cfg.accentColor, { rough: 0.12, coat: 0.95, metal: 0.25 }));
    orb.position.y = 1.5;
    wpn.add(orb);
  } else if (cfg.weapon === 'hammer') {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.25, 10), makeMat('#5c3c24', { rough: 0.7 }));
    handle.position.y = 0.38;
    wpn.add(handle);
    const headBlock = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.22), weaponMat);
    headBlock.position.y = 1.0;
    headBlock.castShadow = true;
    wpn.add(headBlock);
  } else if (cfg.weapon === 'halberd' || cfg.weapon === 'spear') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.032, 1.9, 10), makeMat('#5c3c24', { rough: 0.65 }));
    shaft.position.y = 0.6;
    shaft.castShadow = true;
    wpn.add(shaft);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.32, 6), weaponMat);
    tip.position.y = 1.66;
    wpn.add(tip);
    if (cfg.weapon === 'halberd') {
      const axe = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.03), weaponMat);
      axe.position.set(0.14, 1.38, 0);
      wpn.add(axe);
    }
  }
  rightArm.add(wpn);
  fig.add(rightArm);

  // 10. Left Arm + Offhand
  const leftArm = new THREE.Group();
  leftArm.position.set(0.37 * chestW, 1.56, 0);
  if (cfg.pose === 'guard') leftArm.rotation.set(-0.75, -0.3, -0.2);
  else leftArm.rotation.set(-0.28, 0, -0.22);
  const lUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.56, 12), armorMat);
  lUpper.position.y = -0.26;
  lUpper.castShadow = true;
  leftArm.add(lUpper);
  const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), skinMat);
  lHand.position.set(0, -0.56, 0);
  leftArm.add(lHand);

  if (cfg.offhand === 'palette') {
    const pal = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 24), makeMat('#c8a882', { rough: 0.5 }));
    pal.position.set(0.06, -0.54, 0.14);
    pal.rotation.set(0.55, 0, 0.3);
    pal.scale.z = 0.8;
    pal.castShadow = true;
    leftArm.add(pal);
    ['#1D4ED8', '#C83E2B', '#C28218'].forEach((hex, idx) => {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), makeMat(hex, { rough: 0.14, coat: 0.9 }));
      dot.position.set(0.02 + idx * 0.1 - 0.1, -0.5, 0.22);
      leftArm.add(dot);
    });
  } else if (cfg.offhand === 'shield') {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.64, 0.06), armorMat);
    sh.position.set(0.08, -0.45, 0.2);
    sh.rotation.y = 0.25;
    sh.castShadow = true;
    leftArm.add(sh);
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 12), accentMat);
    boss.scale.z = 0.45;
    boss.position.set(0.1, -0.45, 0.24);
    leftArm.add(boss);
  } else if (cfg.offhand === 'lantern') {
    const frame = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.26, 6), weaponMat);
    frame.position.set(0, -0.72, 0.1);
    leftArm.add(frame);
    const glow = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 12, 10),
      new THREE.MeshStandardMaterial({ color: '#fef08a', emissive: '#f59e0b', emissiveIntensity: 1.4, roughness: 0.2 })
    );
    glow.position.set(0, -0.72, 0.1);
    leftArm.add(glow);
  } else if (cfg.offhand === 'tome') {
    const book = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.08), cloakMat);
    book.position.set(0.04, -0.52, 0.16);
    book.rotation.set(0.4, -0.2, 0);
    book.castShadow = true;
    leftArm.add(book);
  }

  fig.add(leftArm);

  return root;
}


