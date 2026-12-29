import React from 'react';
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
          {/* Frozen v1 Studio-Only Previews */}
          {route === 'maps' && (
            <MapStudio
              maps={legacyWs.maps}
              activeMapId={legacyWs.activeMapId}
              onSelectMap={(id) => setLegacyWs((ws) => ({ ...ws, activeMapId: id }))}
              onUpdateMap={(next: MapDocument) =>
                setLegacyWs((ws) => ({ ...ws, maps: ws.maps.map((m) => (m.id === next.id ? next : m)) }))
              }
              onAddMap={(doc) =>
                setLegacyWs((ws) => ({ ...ws, maps: [...ws.maps, doc], activeMapId: doc.id }))
              }
              onDeleteMap={(id) =>
                setLegacyWs((ws) => {
                  const rest = ws.maps.filter((m) => m.id !== id);
                  return rest.length ? { ...ws, maps: rest, activeMapId: rest[0].id } : ws;
                })
              }
            />
          )}

          {route === 'dice' && (
            <DiceLab
              script={legacyWs.diceScript}
              history={legacyWs.diceHistory}
              onUpdateScript={(diceScript) => setLegacyWs((ws) => ({ ...ws, diceScript }))}
              onAddRoll={(entry) =>
                setLegacyWs((ws) => ({ ...ws, diceHistory: [entry, ...ws.diceHistory].slice(0, 30) }))
              }
              onClearHistory={() => setLegacyWs((ws) => ({ ...ws, diceHistory: [] }))}
            />
          )}

          {route === 'encounters' && (
            <EncounterBuilder
              system={legacyWs.system}
              bestiary={legacyWs.bestiary}
              partySize={legacyWs.encounter.partySize}
              partyTier={legacyWs.encounter.partyTier}
              slots={legacyWs.encounter.slots}
              onUpdateEncounter={(encounter) => setLegacyWs((ws) => ({ ...ws, encounter }))}
              onAddBestiaryEntry={(entry: BestiaryEntry) =>
                setLegacyWs((ws) => ({ ...ws, bestiary: [entry, ...ws.bestiary] }))
              }
            />
          )}

          {route === 'characters' && (
            <CharacterStudio
              system={legacyWs.system}
              characters={legacyWs.characters}
              activeCharacterId={legacyWs.activeCharacterId}
              onSelectCharacter={(id) => setLegacyWs((ws) => ({ ...ws, activeCharacterId: id }))}
              onUpdateCharacter={(next) =>
                setLegacyWs((ws) => ({
                  ...ws,
                  characters: ws.characters.map((c) => (c.id === next.id ? next : c)),
                }))
              }
              onAddCharacters={(list) =>
                setLegacyWs((ws) => ({
                  ...ws,
                  characters: [...list, ...ws.characters],
                  activeCharacterId: list[0]?.id || ws.activeCharacterId,
                }))
              }
              onDeleteCharacter={(id) =>
                setLegacyWs((ws) => {
                  const rest = ws.characters.filter((c) => c.id !== id);
                  return rest.length ? { ...ws, characters: rest, activeCharacterId: rest[0].id } : ws;
                })
              }
              onSendToPixel={sendCharacterToPixel}
              onSendToMini={sendCharacterToMini}
              onSendToWiki={(c) => ensureWikiNote(c.name, 'Character')}
            />
          )}

          {route === 'miniature' && (
            <MiniatureStudio
              mini={legacyWs.mini}
              onUpdateMini={(mini) => setLegacyWs((ws) => ({ ...ws, mini }))}
            />
          )}

          {route === 'pixel' && (
            <PixelCardStudio
              pixel={legacyWs.pixel}
              onUpdatePixel={(pixel) => setLegacyWs((ws) => ({ ...ws, pixel }))}
            />
          )}

          {route === 'rulebook' && (
            <RulebookPress
              docs={legacyWs.rulebooks}
              activeDocId={legacyWs.activeRulebookId}
              onSelectDoc={(id) => setLegacyWs((ws) => ({ ...ws, activeRulebookId: id }))}
              onUpdateDoc={(next: RulebookDoc) =>
                setLegacyWs((ws) => ({
                  ...ws,
                  rulebooks: ws.rulebooks.map((d) => (d.id === next.id ? next : d)),
                }))
              }
              onAddDoc={(doc) =>
                setLegacyWs((ws) => ({
                  ...ws,
                  rulebooks: [...ws.rulebooks, doc],
                  activeRulebookId: doc.id,
                }))
              }
              onDeleteDoc={(id) =>
                setLegacyWs((ws) => {
                  const rest = ws.rulebooks.filter((d) => d.id !== id);
                  return rest.length ? { ...ws, rulebooks: rest, activeRulebookId: rest[0].id } : ws;
                })
              }
            />
          )}

          {route === 'wiki' && (
            <CampaignWiki
              notes={legacyWs.wikiNotes}
              activeNoteId={legacyWs.activeWikiNoteId}
              timeline={legacyWs.timeline}
              onSelectNote={(id) => setLegacyWs((ws) => ({ ...ws, activeWikiNoteId: id }))}
              onUpdateNote={(next: WikiNote) =>
                setLegacyWs((ws) => ({
                  ...ws,
                  wikiNotes: ws.wikiNotes.map((n) => (n.id === next.id ? next : n)),
                }))
              }
              onAddNote={(note) =>
                setLegacyWs((ws) => ({
                  ...ws,
                  wikiNotes: [note, ...ws.wikiNotes],
                  activeWikiNoteId: note.id,
                }))
              }
              onDeleteNote={(id) =>
                setLegacyWs((ws) => {
                  const rest = ws.wikiNotes.filter((n) => n.id !== id);
                  return rest.length ? { ...ws, wikiNotes: rest, activeWikiNoteId: rest[0].id } : ws;
                })
              }
              onUpdateTimeline={(timeline) => setLegacyWs((ws) => ({ ...ws, timeline }))}
            />
          )}

          {route === 'names' && (
            <NameForge
              savedNames={legacyWs.savedNames}
              onToggleSave={(name) =>
                setLegacyWs((ws) => ({
                  ...ws,
                  savedNames: ws.savedNames.includes(name)
                    ? ws.savedNames.filter((x) => x !== name)
                    : [name, ...ws.savedNames],
                }))
              }
              onSendToWiki={(title) => ensureWikiNote(title, 'Location')}
            />
          )}
 </>
);
