import React from 'react';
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
  return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 rounded-lg border border-hairline bg-surface p-5 space-y-4">
            <h2 className="font-display text-xl font-semibold text-ink">Export Bundle Files</h2>
            <p className="text-xs text-graphite leading-relaxed">
              Attach the structured Game Pack and all read-only canon references to ChatGPT. Only the Game Pack / ChangeSet schema is importable; the current Story Bible, WORLD_CANON and playable source are read-only references.
            </p>
            <div className="space-y-2">
              <button
                onClick={() =>
                  downloadTextFile(
                    'wet-paint-game-pack.json',
                    JSON.stringify(gamePack, null, 2),
                    'application/json'
                  )
                }
                className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-medium bg-cobalt text-white rounded-md hover:bg-cobalt-deep"
              >
                <span className="inline-flex items-center gap-2">
                  <FileJson className="w-4 h-4" />
                  wet-paint-game-pack.json
                </span>
                <Download className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() =>
                  onDownloadAsset(
                    '/canon/Wet_Paint_story_bible_3e81b42c.md',
                    'Wet_Paint_story_bible_3e81b42c.md',
                    'text/markdown'
                  )
                }
                className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-medium bg-canvas border border-hairline rounded-md hover:bg-well text-ink"
              >
                <span className="inline-flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  Wet_Paint_story_bible_3e81b42c.md
                </span>
                <Download className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() =>
                  onDownloadAsset('/canon/WORLD_CANON.md', 'WORLD_CANON.md', 'text/markdown')
                }
                className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-medium bg-canvas border border-hairline rounded-md hover:bg-well text-ink"
              >
                <span className="inline-flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  WORLD_CANON.md (read-only rules)
                </span>
                <Download className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() =>
                  onDownloadAsset('/canon/playable-story-source.json', 'wet-paint-playable-story-source.json', 'application/json')
                }
                className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-medium bg-canvas border border-hairline rounded-md hover:bg-well text-ink"
              >
                <span className="inline-flex items-center gap-2">
                  <FileJson className="w-4 h-4" />
                  playable-story-source.json (read-only)
                </span>
                <Download className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() =>
                  downloadTextFile(
                    'manifest.json',
                    JSON.stringify(gamePack.manifest, null, 2),
                    'application/json'
                  )
                }
                className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-medium bg-canvas border border-hairline rounded-md hover:bg-well text-ink"
              >
                <span className="inline-flex items-center gap-2">
                  <FileJson className="w-4 h-4" />
                  manifest.json (SHA-256 hashes)
                </span>
                <Download className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() =>
                  onDownloadAsset('/canon/contracts.d.ts', 'contracts.d.ts', 'text/plain')
                }
                className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-medium bg-canvas border border-hairline rounded-md hover:bg-well text-ink"
              >
                <span className="inline-flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  contracts.d.ts (Repo types)
                </span>
                <Download className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() =>
                  downloadTextFile('chatgpt-authoring-prompt.md', promptText, 'text/markdown')
                }
                className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-medium bg-canvas border border-hairline rounded-md hover:bg-well text-ink"
              >
                <span className="inline-flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  chatgpt-authoring-prompt.md
                </span>
                <Download className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-lg border border-hairline bg-surface p-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-xl font-semibold text-ink">
                Generated ChatGPT Authoring Prompt
              </h2>
              <button
                onClick={onCopyPrompt}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-canvas border border-hairline rounded-md hover:bg-well"
              >
                {copiedPrompt ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedPrompt ? 'Copied' : 'Copy Prompt'}
              </button>
            </div>
            <pre className="p-4 rounded-md bg-canvas border border-hairline font-mono-tabular text-[11.5px] leading-relaxed overflow-auto max-h-[460px] whitespace-pre-wrap text-ink">
              {promptText}
            </pre>
          </div>
        </div>
        );
};
