import type { OracleResultClass } from '../types/proceduralDirector';

export interface OracleOutcomeCopy {
  title: string;
  text: string;
}

export interface OracleQuestionDef {
  id: string;
  prompt: string;
  outcomes: Record<OracleResultClass, OracleOutcomeCopy>;
}

export const ORACLE_QUESTIONS: Record<string, OracleQuestionDef> = {
  records_hall_clerk: {
    id: 'records_hall_clerk',
    prompt: 'Is a clerk still working in the Records Hall?',
    outcomes: {
      yes: { title: 'A clerk is still there', text: 'One desk lamp is lit. A clerk is working through a stack of routine forms.' },
      yes_but: { title: 'A clerk is still there', text: 'A clerk remains, but the public counter is closed and the side conversation will have to be brief.' },
      no: { title: 'The desks are empty', text: 'The public room is closed. No clerk is available to speak.' },
      no_but: { title: 'The desks are empty', text: 'No clerk remains, but a routine shift notice has been left on the public board.' },
    },
  },
  back_entrance_available: {
    id: 'back_entrance_available',
    prompt: 'Is the back entrance available at this visit?',
    outcomes: {
      yes: { title: 'The back entrance is clear', text: 'The latch is free and the passage is not currently occupied.' },
      yes_but: { title: 'The back entrance is clear', text: 'The passage is open, but the hinge makes a loud metallic complaint.' },
      no: { title: 'The back entrance is blocked', text: 'A delivery has been left across the passage. This route is unavailable for now.' },
      no_but: { title: 'The back entrance is blocked', text: 'The back passage is blocked, but a worker nearby knows when the delivery will be moved.' },
    },
  },
  followed_to_location: {
    id: 'followed_to_location',
    prompt: 'Has anyone followed Milo to this location?',
    outcomes: {
      yes: { title: 'Someone followed', text: 'A familiar coat appears at the far end of the street and does not come closer.' },
      yes_but: { title: 'Someone followed', text: 'Someone followed, but loses sight of Milo in the crowd.' },
      no: { title: 'No follower in sight', text: 'The street is busy, but nobody appears to be keeping Milo’s pace.' },
      no_but: { title: 'No follower in sight', text: 'No follower appears. A vendor does mention that someone asked after the weather and Milo’s coat.' },
    },
  },
  visitor_knows_something: {
    id: 'visitor_knows_something',
    prompt: 'Does this visitor know anything useful about the place?',
    outcomes: {
      yes: { title: 'A visitor has a detail', text: 'The visitor can describe a routine, a shift or a local habit. It is not evidence about the central case.' },
      yes_but: { title: 'A visitor has a detail', text: 'The visitor knows a small detail, but will only share it after finishing the task in front of them.' },
      no: { title: 'No useful knowledge', text: 'The visitor has nothing relevant to add and says so plainly.' },
      no_but: { title: 'No useful knowledge', text: 'The visitor has no useful information, but points out a place to buy a dry cup of tea.' },
    },
  },
  residents_moved_before_arrival: {
    id: 'residents_moved_before_arrival',
    prompt: 'Have the residents moved before Milo arrives?',
    outcomes: {
      yes: { title: 'The residents moved', text: 'Some residents have shifted to a nearby safe room. Their names and the mandatory rescue remain unchanged.' },
      yes_but: { title: 'The residents moved', text: 'A few residents moved, but one person stayed behind to watch the route.' },
      no: { title: 'The residents are still here', text: 'The residents remain where the authored scene places them.' },
      no_but: { title: 'The residents are still here', text: 'The residents have not moved, but the nearby passage is quieter than expected.' },
    },
  },
};
