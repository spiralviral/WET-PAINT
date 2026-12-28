import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTER_4_NODES } from '../data/chapter4Nodes';

const galleryChoices = CHAPTER_4_NODES.ch4_brant_gallery.choices;

test('gallery fight remains available as the combat route', () => {
  assert.ok(galleryChoices.some((choice) => choice.id === 'ch4_start_grid_brant'));
});

test('arrest requires Diallo and both corroborating Room 19 clues', () => {
  const choice = galleryChoices.find((entry) => entry.id === 'ch4_arrest_brant');
  assert.equal(choice?.requiresPartyMember, 'kale');
  assert.deepEqual(choice?.requiresFlags, ['room_stamp_seen', 'room_ledger_seen']);
});

test('talk-down requires possession and inspection of the torn ledger page', () => {
  const choice = galleryChoices.find((entry) => entry.id === 'ch4_talkdown_brant');
  assert.deepEqual(choice?.requiresFlags, ['ledger_page', 'room_ledger_seen']);
  assert.equal(choice?.effects?.flags?.brant_talked_down, true);
});

test('Biscuit hair-oil recognition is an optional evidence inspection', () => {
  const choice = galleryChoices.find((entry) => entry.id === 'ch4_biscuit_hair_oil');
  assert.equal(choice?.requiresPartyMember, 'biscuit');
  assert.deepEqual(choice?.requiresFlags, ['room_mud_seen']);
  assert.equal(choice?.setFlagOnInspect, 'biscuit_hair_oil_identified');
});
