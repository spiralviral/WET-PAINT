import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(process.argv[2] || 'tools/wet-paint-studio');
const appPath = path.join(root, 'src/App.tsx');
const typePath = path.join(root, 'src/types/wetpaint.ts');
const packagePath = path.join(root, 'package.json');
const htmlPath = path.join(root, 'index.html');

function replaceOnce(source, before, after, label) {
  const index = source.indexOf(before);
  if (index < 0) throw new Error('Scene Art integration could not find ' + label + '.');
  return source.slice(0, index) + after + source.slice(index + before.length);
}

let app = await readFile(appPath, 'utf8');
app = replaceOnce(app, "import { LegacyToolRouter } from './components/LegacyToolRouter';",
  "import { LegacyToolRouter } from './components/LegacyToolRouter';\nimport { SceneArtStudio } from './components/SceneArtStudio';",
  'the refactored LegacyToolRouter import');
app = app.replace(
  'type ActiveRoute = PrimaryViewId | StudioToolId;',
  "type ActiveRoute = PrimaryViewId | StudioToolId | 'scene-art';"
);
app = app.replace(
  'const PHASE1_NAV: { id: PrimaryViewId; label: string; icon: React.FC<{ className?: string }> }[] = [',
  "const PHASE1_NAV: { id: PrimaryViewId | 'scene-art'; label: string; icon: React.FC<{ className?: string }> }[] = ["
);
app = replaceOnce(app,
  "  { id: 'revisions', label: 'Revision History', icon: History },",
  "  { id: 'revisions', label: 'Revision History', icon: History },\n  { id: 'scene-art', label: 'Scene Art Studio', icon: ImageIcon },",
  'the core navigation list');
app = replaceOnce(app,
  "  revisions: 'Revision History',",
  "  revisions: 'Revision History',\n  'scene-art': 'Scene Art Studio',",
  'route title table');
app = replaceOnce(app,
  "    route === 'canon' ||",
  "    route === 'scene-art' ||\n    route === 'canon' ||",
  'full-viewport route predicate');
app = replaceOnce(app,
  '          <LegacyToolRouter route={route}',
  "          {route === 'scene-art' && <SceneArtStudio />}\n          <LegacyToolRouter route={route}",
  'legacy tool render boundary');
await writeFile(appPath, app);

const types = await readFile(typePath, 'utf8');
if (!types.includes('export type StudioToolId')) throw new Error('StudioToolId declaration is missing.');
await writeFile(typePath, types);

const pkg = JSON.parse(await readFile(packagePath, 'utf8'));
pkg.scripts = pkg.scripts || {};
pkg.scripts.test = 'tsx tests/phase1-verify.ts && tsx tests/source-provenance-verify.ts && tsx tests/scene-art-verify.ts';
await writeFile(packagePath, JSON.stringify(pkg, null, 2) + '\n');

let html = await readFile(htmlPath, 'utf8');
html = html.replace(
  'All-in-one tabletop RPG studio for WET PAINT combining map drawing, dice probability, rulebook press, campaign wiki, character sheets, 3D miniatures, pixel cards, encounter balancing, and generators.',
  'Local-first WET-PAINT production studio with canon tools, editable layered Scene Art, vector and PNG exports, and tabletop authoring previews.'
);
await writeFile(htmlPath, html);

const appLines = app.split('\n').length;
if (appLines > 500) throw new Error('App.tsx exceeds the 500-line source limit after Scene Art integration (' + appLines + ').');
console.log(JSON.stringify({ appLines, integratedRoute: 'scene-art', testCommand: pkg.scripts.test }, null, 2));
