import type {
  CanonCollectionKey, GamePackCanon, ProposedChangeSet, ProposedOperation,
  ReviewedOperation, SourceFileHash, ValidationIssue,
} from '../types/studioCanon';
import { PINNED_REPO_NAME } from '../types/studioCanon';
import {
  COLLECTION_ALLOWED_FIELDS, COLLECTION_ALLOWED_SOURCE_FILES, FORBIDDEN_EXEC_FIELDS,
  FORBIDDEN_KEYS, RECORD_ID_RE, REQUIRED_FIELDS_ON_ADD, VALID_COLLECTIONS,
  RULES_STRING_ARRAY_FIELDS, RULES_OBJECT_FIELDS,
  computeFieldDiffs, getCurrentRecord, isPlainObject, isSafeSourcePath, isValidJsonPrimitiveOrNested,
} from './gamePackValidationSupport';

export function reviewChangeSetOperations(
  cs: Partial<ProposedChangeSet>, currentCanon: GamePackCanon, sourceFiles: SourceFileHash[],
  hashMap: Map<string, string>, globalIssues: ValidationIssue[], isStaleRevision: boolean, pinnedGameVersion: number
): { reviewed: ReviewedOperation[]; added: number; modified: number; deleted: number } {
  const seenOpIds = new Set<string>();
  const reviewed: ReviewedOperation[] = [];
  let added = 0;
  let modified = 0;
  let deleted = 0;

  for (const rawOp of Array.isArray(cs.operations) ? cs.operations : []) {
    const op = rawOp as Partial<ProposedOperation>;
    const issues: ValidationIssue[] = [];
    let guardrailBlocked = false;

    if (!isPlainObject(op)) {
      issues.push({ severity: 'error', code: 'BAD_OP', message: 'Operation entry must be an object.' });
      reviewed.push({
        op: rawOp as ProposedOperation,
        valid: false,
        issues,
        currentRecord: null,
        diffs: [],
        guardrailBlocked: false,
      });
      continue;
    }

    if (!op.opId || typeof op.opId !== 'string' || !op.opId.trim()) {
      issues.push({ severity: 'error', code: 'MISSING_OP_ID', message: 'Operation missing string opId.' });
    } else if (seenOpIds.has(op.opId)) {
      issues.push({ severity: 'error', code: 'DUPLICATE_OP_ID', opId: op.opId, message: `Duplicate opId "${op.opId}".` });
    } else {
      seenOpIds.add(op.opId);
    }

    if (!op.action || !['add', 'modify', 'delete'].includes(op.action)) {
      issues.push({ severity: 'error', code: 'INVALID_ACTION', opId: op.opId, message: `Invalid action "${String(op.action)}".` });
    }

    const hasValidCollection = !!op.collection && VALID_COLLECTIONS.has(op.collection);
    if (!hasValidCollection) {
      issues.push({
        severity: 'error',
        code: 'INVALID_COLLECTION',
        opId: op.opId,
        message: `Unknown collection "${String(op.collection)}".`,
      });
    }

    if (!op.recordId || typeof op.recordId !== 'string' || !RECORD_ID_RE.test(op.recordId)) {
      issues.push({
        severity: 'error',
        code: 'INVALID_RECORD_ID',
        opId: op.opId,
        message: `Invalid or missing recordId "${String(op.recordId)}". Use alphanumeric characters, hyphens, or underscores only.`,
      });
    }

    const collection = op.collection as CanonCollectionKey;

    // Strict destination mapping validation
    const allowedFiles = hasValidCollection ? COLLECTION_ALLOWED_SOURCE_FILES[collection] : [];
    if (typeof op.targetSourceFile !== 'string' || !op.targetSourceFile.trim()) {
      issues.push({
        severity: 'error',
        code: 'MISSING_TARGET_FILE',
        opId: op.opId,
        message: 'Operation must specify targetSourceFile matching the collection’s repository source file.',
      });
    } else if (!isSafeSourcePath(op.targetSourceFile)) {
      issues.push({
        severity: 'error',
        code: 'INVALID_TARGET_SOURCE_FILE',
        opId: op.opId,
        path: op.targetSourceFile,
        message: `Unsafe targetSourceFile path "${op.targetSourceFile}".`,
      });
    } else if (hasValidCollection && !allowedFiles.includes(op.targetSourceFile)) {
      issues.push({
        severity: 'error',
        code: 'INVALID_TARGET_SOURCE_FILE',
        opId: op.opId,
        path: op.targetSourceFile,
        message: `targetSourceFile "${op.targetSourceFile}" is not allowed for collection "${collection}". Allowed: ${allowedFiles.join(', ')}.`,
      });
    }

    const current =
      hasValidCollection && typeof op.recordId === 'string' && RECORD_ID_RE.test(op.recordId)
        ? getCurrentRecord(currentCanon, collection, op.recordId)
        : null;

    // Rules singleton protection
    if (hasValidCollection && collection === 'rules' && (op.action === 'add' || op.action === 'delete')) {
      issues.push({
        severity: 'error',
        code: 'RULES_SINGLETON_ACTION',
        opId: op.opId,
        message: `Collection "rules" is a singleton object and only supports action "modify".`,
      });
    }

    // Explicit rejection of duplicate additions
    if (op.action === 'add' && current && collection !== 'rules') {
      issues.push({
        severity: 'error',
        code: 'DUPLICATE_RECORD_ID',
        opId: op.opId,
        message: `Record "${op.recordId}" already exists in ${op.collection}. Duplicate additions are rejected — use action "modify" to update it.`,
      });
    }

    if ((op.action === 'modify' || op.action === 'delete') && !current && collection !== 'rules') {
      issues.push({
        severity: 'error',
        code: 'TARGET_NOT_FOUND',
        opId: op.opId,
        message: `Cannot ${op.action} missing record "${op.recordId}" in ${op.collection}.`,
      });
    }

    if ((op.action === 'add' || op.action === 'modify') && !isPlainObject(op.after)) {
      issues.push({
        severity: 'error',
        code: 'MISSING_AFTER',
        opId: op.opId,
        message: `Action "${op.action}" requires a plain object "after" payload.`,
      });
    }

    // Strict field allowlist, _meta protection, type validation & mechanical bounds
    if (isPlainObject(op.after) && hasValidCollection) {
      const a = op.after;
      const allowedFields = new Set(COLLECTION_ALLOWED_FIELDS[collection]);

      for (const [key, val] of Object.entries(a)) {
        if (key === '_meta') {
          issues.push({
            severity: 'error',
            code: 'META_OVERRIDE_FORBIDDEN',
            opId: op.opId,
            path: key,
            message: 'Imported records cannot override "_meta" provenance metadata.',
          });
          continue;
        }
        if (FORBIDDEN_EXEC_FIELDS.has(key)) {
          issues.push({
            severity: 'error',
            code: 'NO_EXEC_CODE',
            opId: op.opId,
            path: key,
            message: `Forbidden executable/markup field "${key}" in imported payload.`,
          });
          continue;
        }
        if (!allowedFields.has(key)) {
          issues.push({
            severity: 'error',
            code: 'UNKNOWN_FIELD',
            opId: op.opId,
            path: key,
            message: `Unknown property "${key}" is not allowed on collection "${collection}".`,
          });
          continue;
        }
        if (!isValidJsonPrimitiveOrNested(val)) {
          issues.push({
            severity: 'error',
            code: 'INVALID_FIELD_VALUE',
            opId: op.opId,
            path: key,
            message: `Field "${key}" contains an invalid or overly nested value.`,
          });
          continue;
        }
        if (collection === 'rules') {
          if (RULES_STRING_ARRAY_FIELDS.has(key)) {
            if (!Array.isArray(val) || !val.every((item) => typeof item === 'string')) {
              issues.push({
                severity: 'error',
                code: 'INVALID_FIELD_TYPE',
                opId: op.opId,
                path: key,
                message: `Rules field "${key}" must be an array of strings.`,
              });
            }
          } else if (RULES_OBJECT_FIELDS.has(key) && !isPlainObject(val)) {
            issues.push({
              severity: 'error',
              code: 'INVALID_FIELD_TYPE',
              opId: op.opId,
              path: key,
              message: `Rules field "${key}" must be an object.`,
            });
          }
        }
      }

      if (collection !== 'rules' && a.id !== undefined && a.id !== op.recordId) {
        issues.push({
          severity: 'error',
          code: 'RECORD_ID_MISMATCH',
          opId: op.opId,
          path: 'id',
          message: `Payload id "${String(a.id)}" does not match operation recordId "${op.recordId}".`,
        });
      }

      if (op.action === 'add') {
        const required = REQUIRED_FIELDS_ON_ADD[collection] || [];
        for (const reqField of required) {
          if (a[reqField] === undefined || a[reqField] === null || a[reqField] === '') {
            issues.push({
              severity: 'error',
              code: 'MISSING_REQUIRED_FIELD',
              opId: op.opId,
              path: reqField,
              message: `New record in "${collection}" is missing required field "${reqField}".`,
            });
          }
        }
      }

      if (collection === 'traits') {
        if (typeof a.min === 'number' && (a.min < -10 || a.min > 10)) {
          issues.push({ severity: 'error', code: 'TRAIT_RANGE', opId: op.opId, path: 'min', message: 'Trait min must remain within -10..+10.' });
        }
        if (typeof a.max === 'number' && (a.max < -10 || a.max > 10)) {
          issues.push({ severity: 'error', code: 'TRAIT_RANGE', opId: op.opId, path: 'max', message: 'Trait max must remain within -10..+10.' });
        }
        if (typeof a.start === 'number' && (a.start < -10 || a.start > 10)) {
          issues.push({ severity: 'error', code: 'TRAIT_RANGE', opId: op.opId, path: 'start', message: 'Trait start value must be within -10..+10.' });
        }
      }
      if (collection === 'companions' && typeof a.startingTrust === 'number') {
        if (a.startingTrust < 0 || a.startingTrust > 10) {
          issues.push({
            severity: 'error',
            code: 'TRUST_RANGE',
            opId: op.opId,
            path: 'startingTrust',
            message: 'Companion Trust must stay within 0..10.',
          });
        }
      }
      if (collection === 'rules') {
        if (a.repo !== undefined && a.repo !== PINNED_REPO_NAME) {
          issues.push({
            severity: 'error',
            code: 'WRONG_REPO',
            opId: op.opId,
            path: 'repo',
            message: `Cannot change rules.repo away from "${PINNED_REPO_NAME}".`,
          });
        }
        if (a.gameVersion !== undefined && a.gameVersion !== pinnedGameVersion) {
          issues.push({
            severity: 'error',
            code: 'GAME_VERSION_MISMATCH',
            opId: op.opId,
            path: 'gameVersion',
            message: `Cannot alter rules.gameVersion inside a ChangeSet targeting v${pinnedGameVersion}.`,
          });
        }
      }
    }

    // Story Bible Canon Guardrail: Never invent a new clue, lie, or ending.
    if (op.action === 'add' && !current) {
      const isNewEnding = collection === 'endings';
      const isNewThirtiethClue = collection === 'thirtiethClues';
      const isNewClueOrLie =
        collection === 'itemsAndLies' &&
        (op.after?.kind === 'lie' || op.after?.kind === 'clue');
      if (isNewEnding || isNewThirtiethClue || isNewClueOrLie) {
        guardrailBlocked = true;
        issues.push({
          severity: 'warning',
          code: 'CANON_GUARDRAIL',
          opId: op.opId,
          message:
            'Story Bible rule: "Never invent a new clue, lie or ending." Review carefully before approving.',
        });
      }
    }

    const beforeForDiff = op.action === 'add' ? null : current;
    const afterForDiff =
      op.action === 'delete'
        ? null
        : op.action === 'modify' && isPlainObject(op.after) && current
        ? { ...current, ...op.after }
        : isPlainObject(op.after)
        ? op.after
        : null;

    const diffs = computeFieldDiffs(beforeForDiff, afterForDiff);

    if (op.action === 'add') added++;
    else if (op.action === 'modify') modified++;
    else if (op.action === 'delete') deleted++;

    const normalizedOp: ProposedOperation = {
      opId: op.opId || 'invalid',
      action: (op.action as ProposedOperation['action']) || 'modify',
      collection,
      recordId: op.recordId || 'unknown',
      targetSourceFile: typeof op.targetSourceFile === 'string' ? op.targetSourceFile : '',
      reason: typeof op.reason === 'string' ? op.reason : '',
      before: beforeForDiff,
      after: isPlainObject(op.after) ? op.after : null,
      canonNote: op.canonNote,
    };

    reviewed.push({
      op: normalizedOp,
      valid: !issues.some((i) => i.severity === 'error'),
      issues,
      currentRecord: current,
      diffs,
      guardrailBlocked,
    });
  }

  return { reviewed, added, modified, deleted };
}
