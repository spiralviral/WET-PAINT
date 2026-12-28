import type { GameState, PocketItem } from '../types/game';

export type CanvasId = 'dry_step' | 'wall_door' | 'guard_face';

export interface CanvasDef {
  id: CanvasId;
  name: string;
  itemId: string;
  burdenPrefix: string;
  burdenName: string;
  slots: 2;
  subject: string;
  does: string;
  seenRequirement: string;
  useLabel: string;
  paintLabel: string;
  useText: string;
  burdenText: string;
  isSeen: (state: GameState) => boolean;
}

/**
 * Exact Part 3 Canvases from story.md ("Canvases and relics"):
 * "Canvases work like spellbooks. Each takes two slots and one use adds a burden.
 * Milo can only make them from something he has truly seen: a dry step that holds
 * back the tide, a door in a wall, a face that makes a guard hesitate."
 */
export const CANVASES: CanvasDef[] = [
  {
    id: 'dry_step',
    name: 'Canvas: A dry step',
    itemId: 'canvas_dry_step',
    burdenPrefix: 'burden_canvas_dry_step_',
    burdenName: 'Salt-crust on the cuff',
    slots: 2,
    subject: 'A dry step that holds back the tide',
    does: 'Steadies you against the next blow (+2 Composure out of combat, shield active in combat/grid, +2 Resolve & shield in a card duel).',
    seenRequirement: 'Truly seen: mud & tide line in Room 19, or drain route mapped with Kabir’s pencil.',
    paintLabel: 'Paint canvas (2 slots)',
    useLabel: 'Lay the dry step (+1 burden)',
    useText:
      'Chalk-pale oil holds a single square flat and dry while black rain slides around both shoes.',
    burdenText:
      'The rain you pushed aside settles in your hem as heavy cold salt. Fills 1 pocket until scrubbed by food, water, and rest.',
    isSeen: (state) => Boolean(state.flags.room_mud_seen || state.flags.drain_route_mapped),
  },
  {
    id: 'wall_door',
    name: 'Canvas: A door in a wall',
    itemId: 'canvas_wall_door',
    burdenPrefix: 'burden_canvas_wall_door_',
    burdenName: 'Plaster dust in the teeth',
    slots: 2,
    subject: 'A door in a wall',
    does: 'Opens a narrow gap through solid brick (Witnesses +1; barricades/exits & −1 enemy nerve in police combat, −1 enemy nerve in grid tactics, −2 Resolve in a card duel).',
    seenRequirement: 'Truly seen: painted-over wall stamp in Room 19, or underpainting wiped with Nira’s solvent swab.',
    paintLabel: 'Paint canvas (2 slots)',
    useLabel: 'Set the door on plaster (+1 burden)',
    useText:
      'Wet black edges catch the wall grain and draw a hinge where nobody ever hung one.',
    burdenText:
      'Milo tastes dry lime for hours after stepping clear of the brick. Fills 1 pocket until scrubbed by food, water, and rest.',
    isSeen: (state) => Boolean(state.flags.room_stamp_seen || state.flags.underpainting_seen),
  },
  {
    id: 'guard_face',
    name: 'Canvas: A face that stops guards',
    itemId: 'canvas_guard_face',
    burdenPrefix: 'burden_canvas_guard_face_',
    burdenName: 'Borrowed frown behind the eyes',
    slots: 2,
    subject: 'A face that makes a guard hesitate',
    does: 'Rattles uniforms (−2 enemy nerve & off-balance in combat/grid, Silence & −2 Resolve in a card duel; outside combat, primes −2 nerve against the next police encounter).',
    seenRequirement: 'Truly seen: Room 19’s fresh ledger, Philo behind her counter, Kale-Mbaye taking the ledger, or facing uniforms.',
    paintLabel: 'Paint canvas (2 slots)',
    useLabel: 'Hold up the painted face (+1 burden)',
    useText:
      'Two strokes of vermilion under hard eyebrows. Whoever looks straight at it forgets which order came first.',
    burdenText:
      'For the rest of the day your own jaw locks into a stranger’s stare. Fills 1 pocket until scrubbed by food, water, and rest.',
    isSeen: (state) =>
      Boolean(
        state.flags.room_ledger_seen ||
          state.flags.philo_tab_truth ||
          state.flags.kale_got_ledger ||
          state.lastOutcome
      ),
  },
];

export function buildCanvasPocketItem(def: CanvasDef): PocketItem {
  return {
    id: def.itemId,
    name: def.name,
    kind: 'object',
    description: `${def.subject}. Spellbook canvas: ${def.slots} slots; each use adds a 1-slot burden.`,
    droppable: true,
    slots: def.slots,
    source: 'Painted canvas',
  };
}
