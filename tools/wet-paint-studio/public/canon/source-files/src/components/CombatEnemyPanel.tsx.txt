import type { EnemyState } from '../types/game';
import type { NightBleedId } from '../game/nightBleed';
import { Portrait } from './Portraits';
import { SceneArt } from './SceneArt';
import { PipBar, statusWord, moreExpression, jadhavExpression } from './CombatPrimitives';

export function CombatEnemyPanel({ enemies, artId, bleed, bleedIntensity }: {
  enemies: EnemyState[]; artId: 'police_stairs' | 'police_roof' | 'police_both'; bleed: NightBleedId; bleedIntensity: number;
}) {
  return (
        <div className="lg:col-span-5 space-y-4">
          <SceneArt
            art={artId}
            bleed={bleed}
            bleedIntensity={bleedIntensity}
            label="Two constables silhouetted in doorway 19"
            className="aspect-[16/10] w-full"
          />

          <div className="space-y-3">
            {enemies.map((enemy) => {
              const isOut =
                enemy.status === 'defeated' ||
                enemy.status === 'fled' ||
                enemy.status === 'stood_down';
              const exp = enemy.id === 'more' ? moreExpression(enemy) : jadhavExpression(enemy);
              return (
                <div
                  key={enemy.id}
                  className={`border-[3px] p-3.5 ${
                    isOut ? 'border-[#FFFFFF] dither-12' : 'border-[#FFFFFF] bg-[#000000]'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <Portrait
                      who={enemy.id}
                      expression={exp}
                      size="md"
                      bleed={bleed}
                      bleedIntensity={bleedIntensity}
                    />
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-display text-lg font-bold">{enemy.name}</span>
                        <span className="font-mono text-xs font-bold uppercase">
                          {statusWord(enemy)} · {exp}
                        </span>
                      </div>

                      <div className="space-y-1.5 font-mono text-xs font-bold tabular-nums">
                        <div>
                          <div className="flex justify-between mb-1">
                            <span>Health</span>
                            <span>{enemy.hp}/{enemy.maxHp}</span>
                          </div>
                          <PipBar value={enemy.hp} max={enemy.maxHp} />
                        </div>
                        <div>
                          <div className="flex justify-between mb-1">
                            <span>Nerve</span>
                            <span>{enemy.nerve}/{enemy.maxNerve}</span>
                          </div>
                          <PipBar value={enemy.nerve} max={enemy.maxNerve} accent={enemy.nerve <= 2 ? 'red' : 'white'} />
                        </div>
                      </div>

                      {enemy.weaknessRevealed && (
                        <p className="caption-box-tight px-2.5 py-1.5 text-xs font-bold">
                          Weakness: {enemy.weaknessText}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

  );
}
