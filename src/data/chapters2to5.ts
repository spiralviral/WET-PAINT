import type { StoryNode } from '../types/game';
import { CHAPTER_2_NODES } from './chapter2Nodes';
import { CHAPTER_3_NODES } from './chapter3Nodes';
import { CHAPTER_4_NODES } from './chapter4Nodes';
import { CHAPTER_5_NODES } from './chapter5Nodes';
import { ENDING_NODES } from './endingNodes';

export const CHAPTER_2_TO_5_NODES: Record<string, StoryNode> = {
  ...CHAPTER_2_NODES,
  ...CHAPTER_3_NODES,
  ...CHAPTER_4_NODES,
  ...CHAPTER_5_NODES,
  ...ENDING_NODES,
};

export { CHAPTER_2_TO_5_REACTIONS } from './chapterReactions';
