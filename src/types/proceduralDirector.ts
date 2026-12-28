import type { CityLocationId } from '../data/cityTime';

export type OracleResultClass = 'yes' | 'yes_but' | 'no' | 'no_but';
export type LocationDetailChannel =
  | 'pressure'
  | 'trace'
  | 'environment'
  | 'person'
  | 'object'
  | 'incident';

export interface OracleAnswerRecord {
  key: string;
  questionId: string;
  contextId: string;
  modifiers: number;
  naturalRoll: number;
  modifiedRoll: number;
  resultClass: OracleResultClass;
  title: string;
  text: string;
}

export interface LocationDetail {
  id: string;
  text: string;
  roll: number;
}

export interface LocationSnapshot {
  visitId: string;
  locationId: CityLocationId;
  day: number;
  channels: Record<LocationDetailChannel, LocationDetail>;
}

export interface ProceduralDirectorState {
  version: 1;
  oracleAnswers: Record<string, OracleAnswerRecord>;
  locationSnapshots: Record<string, LocationSnapshot>;
}
