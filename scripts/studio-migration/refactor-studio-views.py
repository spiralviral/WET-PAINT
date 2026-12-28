from pathlib import Path
import re, sys
root=Path(sys.argv[1])

# Split large workspace defaults into data modules.
p=root/'src/data/defaults.ts'; s=p.read_text()
a=s.index('export const DEFAULT_SYSTEM:'); b=s.index('\n\nfunction makeStarterDungeon',a)
(root/'src/data/defaultSystem.ts').write_text("import type { SystemConfig } from '../types/wetpaint';\n\n"+s[a:b]+"\n")
a=s.index('function makeStarterDungeon'); b=s.index('\n\nexport const DEFAULT_BESTIARY',a)
maps=s[a:b].replace('function makeStarterDungeon','export function makeStarterDungeon').replace('function makePainterlyRegion','export function makePainterlyRegion')
(root/'src/data/defaultMaps.ts').write_text("import type { MapDocument, TerrainKind } from '../types/wetpaint';\n\n"+maps+"\n")
a=s.index('export const DEFAULT_BESTIARY:'); b=s.index('export const DEFAULT_CHARACTERS:',a)
(root/'src/data/defaultBestiary.ts').write_text("import type { BestiaryEntry } from '../types/wetpaint';\n\n"+s[a:b])
a=s.index('export const DEFAULT_CHARACTERS:'); b=s.index('export function createDefaultWorkspace',a)
(root/'src/data/defaultCharacters.ts').write_text("import type { CharacterRecord } from '../types/wetpaint';\n\n"+s[a:b])
workspace=s[b:]
p.write_text("""import type { StudioWorkspace } from '../types/wetpaint';
import { DEFAULT_SYSTEM } from './defaultSystem';
import { DEFAULT_BESTIARY } from './defaultBestiary';
import { DEFAULT_CHARACTERS } from './defaultCharacters';
import { makePainterlyRegion, makeStarterDungeon } from './defaultMaps';
export { DEFAULT_SYSTEM } from './defaultSystem';
export { DEFAULT_BESTIARY } from './defaultBestiary';
export { DEFAULT_CHARACTERS } from './defaultCharacters';

"""+workspace)

# Split CampaignWiki utilities.
p=root/'src/components/CampaignWiki.tsx'; s=p.read_text()
a=s.index('const CATEGORIES:'); b=s.index('\n\nexport const CampaignWiki',a)
u=s[a:b].replace('\nconst CAT_COLORS','\nexport const CAT_COLORS').replace('\nfunction extractLinks','\nexport function extractLinks')
(root/'src/components/campaignWikiUtils.ts').write_text("import type { WikiNote } from '../types/wetpaint';\n\nexport "+u+"\n")
s=s[:a]+s[b:]
s=s.replace("import { makeId } from '../lib/storage';","import { makeId } from '../lib/storage';\nimport { CATEGORIES, CAT_COLORS, extractLinks } from './campaignWikiUtils';")
p.write_text(s)

# Split EncounterBuilder calculations and generation.
p=root/'src/components/EncounterBuilder.tsx'; s=p.read_text()
a=s.index('const ROLES:'); b=s.index('\n\nexport const EncounterBuilder',a)
roles=s[a:s.index('\n\nfunction getMultiplier',a)].replace('const ROLES:','export const ROLES:')
mult=s[s.index('function getMultiplier',a):b].replace('function getMultiplier','export function getMultiplier')
a=s.index('  const stats = useMemo(() => {'); b=s.index('\n\n  const setQty',a)
stats=s[a:b]
statsBody=stats[stats.index('    let rawThreat'):stats.rfind('\n  }, [slots, entryMap, partySize, partyTier]);')]
statsFn="""export function calculateEncounterStats(
 slots: EncounterSlot[], entryMap: Map<string, BestiaryEntry>, partySize: number, partyTier: number
) {
"""+statsBody+"\n}\n"
a=s.index('  const generateRandom = (targetDifficulty:'); b=s.index('\n\n  const rollInitiative',a)
rand=s[a:b]; randBody=rand[rand.index('    const targetRatio'):rand.rfind('\n  };')]
randFn="""export function generateEncounterSlots(
 bestiary: BestiaryEntry[], partySize: number, partyTier: number,
 targetDifficulty: 'fair' | 'tense' | 'deadly', getMultiplier: (count:number)=>number
): EncounterSlot[] {
"""+randBody.replace('    onUpdateEncounter({ partySize, partyTier, slots: next });','    return next;')+"\n}\n"
a=s.index('  const rollInitiative = () => {'); b=s.index('\n\n  const handleAddCustom',a)
ini=s[a:b]; iniBody=ini[ini.index('    const rows:'):ini.rfind('\n  };')]
iniFn="""export function rollEncounterInitiative(
 partySize: number, slots: EncounterSlot[], entryMap: Map<string, BestiaryEntry>
): { label: string; score: number }[] {
"""+iniBody.replace('    setInitiative(rows);','    return rows;')+"\n}\n"
(root/'src/components/encounterBuilderUtils.ts').write_text(
"import type { BestiaryEntry, EncounterSlot } from '../types/wetpaint';\n\n"+roles+"\n\n"+mult+"\n\n"+statsFn+"\n"+randFn+"\n"+iniFn
)
s=s.replace("import { makeId } from '../lib/storage';","import { makeId } from '../lib/storage';\nimport { ROLES, getMultiplier, calculateEncounterStats, generateEncounterSlots, rollEncounterInitiative } from './encounterBuilderUtils';")
a=s.index('  const stats = useMemo(() => {'); b=s.index('\n\n  const setQty',a)
s=s[:a]+"""  const stats = useMemo(
    () => calculateEncounterStats(slots, entryMap, partySize, partyTier),
    [slots, entryMap, partySize, partyTier]
  );"""+s[b:]
a=s.index('  const generateRandom = (targetDifficulty:'); b=s.index('\n\n  const rollInitiative',a)
s=s[:a]+"""  const generateRandom = (targetDifficulty: 'fair' | 'tense' | 'deadly') => {
    onUpdateEncounter({ partySize, partyTier, slots: generateEncounterSlots(bestiary, partySize, partyTier, targetDifficulty, getMultiplier) });
  };"""+s[b:]
a=s.index('  const rollInitiative = () => {'); b=s.index('\n\n  const handleAddCustom',a)
s=s[:a]+"  const rollInitiative = () => setInitiative(rollEncounterInitiative(partySize, slots, entryMap));"+s[b:]
p.write_text(s)

# Split GamePackHub export panel into its own view.
p=root/'src/components/GamePackHub.tsx'; s=p.read_text()
a=s.index("      {tab === 'export' && ("); b=s.index("\n\n      {tab === 'import' && (",a)
block=s[a:b].replace("      {tab === 'export' && (","  return (",1)
if block.rstrip().endswith(')}'):
    block=block.rstrip()[:-2]+'  );'
child="""import React from 'react';
import { Check, Copy, Download, FileJson, FileText } from 'lucide-react';
import type { GamePack } from '../types/studioCanon';
import { downloadTextFile } from '../lib/storage';
interface GamePackExportPanelProps {
 gamePack: GamePack; promptText: string; copiedPrompt: boolean; onCopyPrompt: () => void;
 onDownloadAsset: (path: string, filename: string, mime: string) => Promise<void>;
}
export const GamePackExportPanel: React.FC<GamePackExportPanelProps> = ({
 gamePack, promptText, copiedPrompt, onCopyPrompt, onDownloadAsset,
}) => {
"""+block.replace('downloadAssetFile(', 'onDownloadAsset(').replace('handleCopyPrompt','onCopyPrompt')+"\n};\n"
(root/'src/components/GamePackExportPanel.tsx').write_text(child)
s=s[:a]+"""      {tab === 'export' && (
        <GamePackExportPanel gamePack={gamePack} promptText={promptText} copiedPrompt={copiedPrompt}
          onCopyPrompt={handleCopyPrompt} onDownloadAsset={downloadAssetFile}/>
      )}"""+s[b:]
s=s.replace("import { downloadTextFile } from '../lib/storage';","import { downloadTextFile } from '../lib/storage';\nimport { GamePackExportPanel } from './GamePackExportPanel';")
p.write_text(s)

# Move the deferred legacy tool subtree out of App.
p=root/'src/App.tsx'; s=p.read_text()
a=s.index("          {/* Frozen v1 Studio-Only Previews */}"); b=s.index('\n        </main>',a)
jsx=s[a:b]
legacy="""import React from 'react';
import type { BestiaryEntry, CharacterRecord, MapDocument, RulebookDoc, StudioWorkspace, WikiNote } from '../types/wetpaint';
import { MapStudio } from './MapStudio';
import { DiceLab } from './DiceLab';
import { EncounterBuilder } from './EncounterBuilder';
import { CharacterStudio } from './CharacterStudio';
import { MiniatureStudio } from './MiniatureStudio';
import { PixelCardStudio } from './PixelCardStudio';
import { RulebookPress } from './RulebookPress';
import { CampaignWiki } from './CampaignWiki';
import { NameForge } from './NameForge';
interface LegacyToolRouterProps {
 route: string; legacyWs: StudioWorkspace; setLegacyWs: React.Dispatch<React.SetStateAction<StudioWorkspace>>;
 sendCharacterToPixel: (character: CharacterRecord) => void; sendCharacterToMini: (character: CharacterRecord) => void;
 ensureWikiNote: (title: string, category?: WikiNote['category'], body?: string) => void;
}
export const LegacyToolRouter: React.FC<LegacyToolRouterProps> = ({
 route, legacyWs, setLegacyWs, sendCharacterToPixel, sendCharacterToMini, ensureWikiNote,
}) => (
 <>
"""+jsx+"\n </>\n);\n"
(root/'src/components/LegacyToolRouter.tsx').write_text(legacy)
s=s[:a]+"""          <LegacyToolRouter route={route} legacyWs={legacyWs} setLegacyWs={setLegacyWs}
            sendCharacterToPixel={sendCharacterToPixel} sendCharacterToMini={sendCharacterToMini}
            ensureWikiNote={ensureWikiNote}/>"""+s[b:]
s=s.replace("""import type {
  BestiaryEntry,
  CharacterRecord,
  MapDocument,
  RulebookDoc,
  StudioToolId,
  StudioWorkspace,
  WikiNote,
} from './types/wetpaint';""","import type { CharacterRecord, StudioToolId, StudioWorkspace, WikiNote } from './types/wetpaint';")
for name in ['MapStudio','DiceLab','EncounterBuilder','CharacterStudio','MiniatureStudio','PixelCardStudio','RulebookPress','CampaignWiki','NameForge']:
    s=re.sub(rf"import \\{{ {name} \\}} from './components/{name}';\\n",'',s)
s=s.replace("import { CanonOverview, type PrimaryViewId } from './components/CanonOverview';",
"import { CanonOverview, type PrimaryViewId } from './components/CanonOverview';\nimport { LegacyToolRouter } from './components/LegacyToolRouter';")
p.write_text(s)

# Final fixes to exports moved out of these components.
p=root/'src/components/encounterBuilderUtils.ts'
s=p.read_text().replace('const ROLES:','export const ROLES:').replace('function getMultiplier','export function getMultiplier'); p.write_text(s)
p=root/'src/components/campaignWikiUtils.ts'
s=p.read_text().replace('\nexport { CATEGORIES };\n','\n'); p.write_text(s)
