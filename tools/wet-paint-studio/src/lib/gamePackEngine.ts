import type { ChangeSetAnalysis, GamePackCanon, ProposedChangeSet, SourceFileHash, ValidationIssue } from '../types/studioCanon';
import { GAME_PACK_SCHEMA_VERSION, PINNED_COMMIT_SHA, PINNED_GAME_VERSION, PINNED_REPO_NAME } from '../types/studioCanon';
import { COMMIT_SHA_RE, SHA256_HEX_RE, containsForbiddenKey, isPlainObject, isSafeSourcePath, isValidJsonPrimitiveOrNested, parseSemverMajor } from './gamePackValidationSupport';
import { reviewChangeSetOperations } from './gamePackOperationValidation';

export { buildChatGptPrompt, buildGamePack, buildManifest, buildReviewedChangeReport } from './gamePackExports';
export { applyAcceptedOperations } from './gamePackOperations';
export {
  COLLECTION_ALLOWED_FIELDS, COLLECTION_ALLOWED_SOURCE_FILES, COLLECTION_TO_DEFAULT_FILE,
  COMMIT_SHA_RE, SHA256_HEX_RE, containsForbiddenKey, computeFieldDiffs, getCurrentRecord,
  isPlainObject, isSafeSourcePath, isValidJsonPrimitiveOrNested, parseSemverMajor, stableEquals,
} from './gamePackValidationSupport';

export function validateAndDiffChangeSet(
  rawText: string,
  currentCanon: GamePackCanon,
  sourceFiles: SourceFileHash[],
  pinnedCommitSha: string = PINNED_COMMIT_SHA,
  pinnedGameVersion: number = PINNED_GAME_VERSION
): ChangeSetAnalysis {
  const emptyCounts = { added: 0, modified: 0, deleted: 0, errors: 0, warnings: 0 };

  // Refuse obvious raw Markdown mutation attempts
  const trimmed = rawText.trim();
  if (!trimmed) {
    return {
      parseOk: false,
      canApply: false,
      schemaCompatible: false,
      isStaleRevision: false,
      staleReasons: [],
      globalIssues: [{ severity: 'error', code: 'EMPTY_INPUT', message: 'Paste or upload a ProposedChangeSet JSON file.' }],
      operations: [],
      counts: { ...emptyCounts, errors: 1 },
      changeSet: null,
    };
  }
  if (trimmed.startsWith('#') && !trimmed.startsWith('{')) {
    return {
      parseOk: false,
      canApply: false,
      schemaCompatible: false,
      isStaleRevision: false,
      staleReasons: [],
      globalIssues: [
        {
          severity: 'error',
          code: 'MARKDOWN_REJECTED',
          message:
            'Markdown is a read-only companion and cannot mutate structured game data. Import a ProposedChangeSet JSON file instead.',
        },
      ],
      operations: [],
      counts: { ...emptyCounts, errors: 1 },
      changeSet: null,
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch (e) {
    return {
      parseOk: false,
      canApply: false,
      schemaCompatible: false,
      isStaleRevision: false,
      staleReasons: [],
      globalIssues: [
        {
          severity: 'error',
          code: 'INVALID_JSON',
          message: e instanceof Error ? `Malformed JSON: ${e.message}` : 'Malformed JSON.',
        },
      ],
      operations: [],
      counts: { ...emptyCounts, errors: 1 },
      changeSet: null,
    };
  }

  const globalIssues: ValidationIssue[] = [];
  const forbidden = containsForbiddenKey(parsed);
  if (forbidden) {
    globalIssues.push({
      severity: 'error',
      code: 'FORBIDDEN_KEY',
      message: `Rejected unsafe key "${forbidden}" in imported JSON.`,
    });
    return {
      parseOk: false,
      canApply: false,
      schemaCompatible: false,
      isStaleRevision: false,
      staleReasons: [],
      globalIssues,
      operations: [],
      counts: { ...emptyCounts, errors: 1 },
      changeSet: null,
    };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      parseOk: false,
      canApply: false,
      schemaCompatible: false,
      isStaleRevision: false,
      staleReasons: [],
      globalIssues: [{ severity: 'error', code: 'NOT_OBJECT', message: 'Root JSON value must be an object.' }],
      operations: [],
      counts: { ...emptyCounts, errors: 1 },
      changeSet: null,
    };
  }

  const cs = parsed as Partial<ProposedChangeSet>;

  if (cs.kind !== 'wet_paint_change_set') {
    globalIssues.push({
      severity: 'error',
      code: 'WRONG_KIND',
      message: `Expected kind "wet_paint_change_set", got "${String(cs.kind)}".`,
    });
  }

  const expectedMajor = parseSemverMajor(GAME_PACK_SCHEMA_VERSION);
  const actualMajor = typeof cs.schemaVersion === 'string' ? parseSemverMajor(cs.schemaVersion) : null;
  const schemaCompatible = actualMajor !== null && actualMajor === expectedMajor;
  if (!schemaCompatible) {
    globalIssues.push({
      severity: 'error',
      code: 'SCHEMA_INCOMPATIBLE',
      message: `Incompatible schemaVersion "${String(cs.schemaVersion)}". Expected major version ${expectedMajor}.x.x.`,
    });
  } else if (cs.schemaVersion !== GAME_PACK_SCHEMA_VERSION) {
    globalIssues.push({
      severity: 'warning',
      code: 'SCHEMA_MINOR_DIFF',
      message: `Minor schema version difference: imported "${cs.schemaVersion}" vs Studio "${GAME_PACK_SCHEMA_VERSION}".`,
    });
  }

  if (typeof cs.baseRepo !== 'string' || !cs.baseRepo.trim()) {
    globalIssues.push({
      severity: 'error',
      code: 'MISSING_REPO',
      message: `Missing required baseRepo. Expected "${PINNED_REPO_NAME}".`,
    });
  } else if (cs.baseRepo !== PINNED_REPO_NAME) {
    globalIssues.push({
      severity: 'error',
      code: 'WRONG_REPO',
      message: `Expected baseRepo "${PINNED_REPO_NAME}", got "${String(cs.baseRepo)}".`,
    });
  }

  if (typeof cs.baseGameVersion !== 'number' || !Number.isInteger(cs.baseGameVersion)) {
    globalIssues.push({
      severity: 'error',
      code: 'MISSING_GAME_VERSION',
      message: `Missing or non-integer baseGameVersion. Expected ${pinnedGameVersion}.`,
    });
  } else if (cs.baseGameVersion !== pinnedGameVersion) {
    globalIssues.push({
      severity: 'error',
      code: 'GAME_VERSION_MISMATCH',
      message: `Imported baseGameVersion (${String(cs.baseGameVersion)}) does not match pinned gameVersion (${pinnedGameVersion}).`,
    });
  }

  // Stale revision detection (strict commit SHA + full 64-char SHA-256 hashes)
  const staleReasons: string[] = [];
  if (typeof cs.baseCommitSha !== 'string' || !cs.baseCommitSha.trim()) {
    globalIssues.push({
      severity: 'error',
      code: 'MISSING_COMMIT_SHA',
      message: 'Missing required baseCommitSha — baseline revision cannot be verified.',
    });
    staleReasons.push('Missing baseCommitSha — baseline revision cannot be verified.');
  } else if (!COMMIT_SHA_RE.test(cs.baseCommitSha)) {
    globalIssues.push({
      severity: 'error',
      code: 'INVALID_COMMIT_SHA',
      message: `Invalid baseCommitSha "${cs.baseCommitSha}". Expected a full 40-character lowercase hex commit SHA.`,
    });
    staleReasons.push('Malformed baseCommitSha (must be 40-character lowercase hex).');
  } else if (cs.baseCommitSha !== pinnedCommitSha) {
    staleReasons.push(
      `Commit mismatch: change set targets ${cs.baseCommitSha}, Studio baseline is ${pinnedCommitSha}.`
    );
  }

  const hashMap = new Map(sourceFiles.map((f) => [f.path, f.sha256]));
  if (cs.baseFileHashes !== undefined) {
    if (!isPlainObject(cs.baseFileHashes)) {
      globalIssues.push({
        severity: 'error',
        code: 'INVALID_FILE_HASHES',
        message: 'baseFileHashes must be an object mapping repository paths to 64-character SHA-256 hashes.',
      });
    } else {
      for (const [path, providedHash] of Object.entries(cs.baseFileHashes)) {
        if (typeof providedHash !== 'string' || !SHA256_HEX_RE.test(providedHash)) {
          globalIssues.push({
            severity: 'error',
            code: 'INVALID_FILE_HASH',
            path,
            message: `Invalid SHA-256 hash for "${path}": got "${String(providedHash)}". Expected a full 64-character lowercase hex digest.`,
          });
          staleReasons.push(`Invalid or truncated SHA-256 hash for ${path}.`);
          continue;
        }
        const expected = hashMap.get(path);
        if (!expected) {
          globalIssues.push({
            severity: 'warning',
            code: 'UNKNOWN_MANIFEST_PATH',
            path,
            message: `File "${path}" in baseFileHashes is not present in the pinned source manifest.`,
          });
        } else if (expected !== providedHash) {
          staleReasons.push(
            `Stale file hash for ${path}: expected ${expected}, got ${providedHash}.`
          );
        }
      }
    }
  }

  const isStaleRevision = staleReasons.length > 0;
  if (isStaleRevision) {
    globalIssues.push({
      severity: 'warning',
      code: 'STALE_REVISION',
      message: staleReasons.join(' '),
    });
  }

  if (!Array.isArray(cs.operations)) {
    globalIssues.push({
      severity: 'error',
      code: 'MISSING_OPERATIONS',
      message: 'Change set must contain an "operations" array.',
    });
  }

  const { reviewed, added, modified, deleted } = reviewChangeSetOperations(cs, currentCanon, sourceFiles, hashMap, globalIssues, isStaleRevision, pinnedGameVersion);

  const allIssues = [...globalIssues, ...reviewed.flatMap((r) => r.issues)];
  const errors = allIssues.filter((i) => i.severity === 'error').length;
  const warnings = allIssues.filter((i) => i.severity === 'warning').length;

  const hasFatalGlobal = globalIssues.some((i) => i.severity === 'error');
  return {
    parseOk: true,
    canApply: !hasFatalGlobal && reviewed.length > 0,
    schemaCompatible,
    isStaleRevision,
    staleReasons,
    globalIssues,
    operations: reviewed,
    counts: { added, modified, deleted, errors, warnings },
    changeSet: cs as ProposedChangeSet,
  };
}
