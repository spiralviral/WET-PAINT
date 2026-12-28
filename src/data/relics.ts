export type RelicId = 'solvent_swab' | 'pillai_coin' | 'philo_rag' | 'kabir_pencil';

export interface RelicDef {
  id: RelicId;
  name: string;
  does: string;
  rechargesWhen: string;
  useLabel: string;
  useText: string;
}

/** Exact Part 3 Relics table from story.md ("Canvases and relics"). */
export const RELICS: RelicDef[] = [
  {
    id: 'solvent_swab',
    name: 'Nira’s solvent swab',
    does: 'Shows one underpainting',
    rechargesWhen: 'Milo tells her something true',
    useLabel: 'Wipe the top coat',
    useText:
      'Thin enamel peels back cleanly under the cotton swab. Beneath the wet colour sits an earlier layer of lettering — older strokes somebody tried to paint out.',
  },
  {
    id: 'pillai_coin',
    name: 'Pillai-Nguyen’s coin',
    does: 'Forces one honest yes or no',
    rechargesWhen: 'Milo confesses anything',
    useLabel: 'Set the coin on the table',
    useText:
      'The worn coin stops spinning flat. Nobody in Veyra Quay can pad an answer while it sits between you. If you are in a fight or duel, opponent nerve/Resolve drops by 2.',
  },
  {
    id: 'philo_rag',
    name: 'The Lattice Room rag',
    does: 'Restores 1d6 Composure',
    rechargesWhen: 'He rests at her bar',
    useLabel: 'Press cold cotton to your face (1d6)',
    useText:
      'Lime, tap water, and bleach. Not pretty, not magic, just enough cold air behind the eyes to keep standing.',
  },
  {
    id: 'kabir_pencil',
    name: 'Kabir’s pencil',
    does: 'Maps one drain route',
    rechargesWhen: 'Something is returned to its owner',
    useLabel: 'Sketch the runoff line',
    useText:
      'Stubby carpenter’s graphite scratches out a dry brick culvert behind the Saltline Terraces, clear of Deputy Registrar Elias Brant-Sato’s stairs.',
  },
];

export const DEFAULT_RELIC_CHARGES: Record<RelicId, boolean> = {
  solvent_swab: true,
  pillai_coin: true,
  philo_rag: true,
  kabir_pencil: true,
};
