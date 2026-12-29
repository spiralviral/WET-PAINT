export type PoliceRoute = 'stairs' | 'roof' | 'both';

export type ChaseOrigin = 'aster_station' | 'orison_market' | 'ravelin_turbine_yards';
export type BastianActivity = 'selling' | 'repairing' | 'queueing';
export type ResidentSetId = 'west_gate' | 'pump_house' | 'mill_steps';
export type BetterMiloAppearance = 'aoifes_breakfast' | 'koru_bellhouse_gallery' | 'milos_bed';
export type PartyVenue = 'orison_quay_roofline' | 'aveline_barge' | 'serein_cinema';
export type ClinicTiming = 'day' | 'night';
export type EntryRoute = 'vents' | 'sluice' | 'front_door';
export type GuardCondition = 'asleep' | 'doubled' | 'playing_cards';

export interface SeedVariations {
  zoyaParty: 'wedding' | 'wake' | 'film wrap';
  policeRoute: PoliceRoute;
  receiptDrink: string;
  receiptPartner: string;
  chapter2: {
    chaseOrigin: ChaseOrigin;
    bastianActivity: BastianActivity;
    residentSet: ResidentSetId;
  };
  chapter3: {
    betterMiloAppearance: BetterMiloAppearance;
    partyVenue: PartyVenue;
    clinicTiming: ClinicTiming;
  };
  chapter4: {
    entryRoute: EntryRoute;
    guardCondition: GuardCondition;
    trappedClockMinute: number;
  };
}
