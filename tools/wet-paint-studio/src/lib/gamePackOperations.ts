import type { CanonCollectionKey, CanonRecord, GamePackCanon, ProposedOperation } from '../types/studioCanon';
import { PINNED_COMMIT_SHA, PINNED_REPO_NAME } from '../types/studioCanon';
import {
  COLLECTION_ALLOWED_FIELDS, COLLECTION_TO_DEFAULT_FILE, FORBIDDEN_EXEC_FIELDS,
  FORBIDDEN_KEYS, VALID_COLLECTIONS, isPlainObject,
} from './gamePackValidationSupport';

export function applyAcceptedOperations(
  currentCanon: GamePackCanon,
  ops: ProposedOperation[],
  commitSha: string = PINNED_COMMIT_SHA
): GamePackCanon {
  const next = structuredClone(currentCanon);

  for (const op of ops) {
    if (!VALID_COLLECTIONS.has(op.collection)) continue;

    if (op.collection === 'rules') {
      if (op.action === 'modify' && op.after && isPlainObject(op.after)) {
        const allowed = new Set(COLLECTION_ALLOWED_FIELDS.rules);
        const safePatch: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(op.after)) {
          if (allowed.has(k) && k !== '_meta' && !FORBIDDEN_KEYS.has(k) && !FORBIDDEN_EXEC_FIELDS.has(k)) {
            safePatch[k] = structuredClone(v);
          }
        }
        next.rules = { ...next.rules, ...safePatch };
      }
      continue;
    }

    const allowed = new Set(COLLECTION_ALLOWED_FIELDS[op.collection]);
    const list = next[op.collection];
    const idx = list.findIndex((r) => r.id === op.recordId);

    if (op.action === 'delete') {
      if (idx >= 0) list.splice(idx, 1);
      continue;
    }

    if (op.action === 'add' && op.after && isPlainObject(op.after)) {
      // Never silently overwrite an existing record on add
      if (idx >= 0) continue;
      const safeBody: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(op.after)) {
        if (allowed.has(k) && k !== '_meta' && !FORBIDDEN_KEYS.has(k) && !FORBIDDEN_EXEC_FIELDS.has(k)) {
          safeBody[k] = structuredClone(v);
        }
      }
      const created: CanonRecord = {
        ...safeBody,
        id: op.recordId,
        _meta: {
          sourceFile: op.targetSourceFile || COLLECTION_TO_DEFAULT_FILE[op.collection],
          sourceCommit: commitSha,
          canonStatus: 'provisional',
        },
      };
      list.push(created);
      continue;
    }

    if (op.action === 'modify' && op.after && isPlainObject(op.after)) {
      if (idx >= 0) {
        const existing = list[idx];
        const safePatch: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(op.after)) {
          if (allowed.has(k) && k !== '_meta' && k !== 'id' && !FORBIDDEN_KEYS.has(k) && !FORBIDDEN_EXEC_FIELDS.has(k)) {
            safePatch[k] = structuredClone(v);
          }
        }
        list[idx] = {
          ...existing,
          ...safePatch,
          id: existing.id,
          // Always preserve existing canon provenance metadata on modify
          _meta: existing._meta
            ? structuredClone(existing._meta)
            : {
                sourceFile: op.targetSourceFile || COLLECTION_TO_DEFAULT_FILE[op.collection],
                sourceCommit: commitSha,
                canonStatus: 'established',
              },
        };
      }
    }
  }

  return next;
}
