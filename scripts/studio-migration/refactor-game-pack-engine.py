from pathlib import Path
import sys
p=Path(sys.argv[1])/'src/lib/gamePackEngine.ts'
s=p.read_text()
const_start=s.index('const FORBIDDEN_KEYS')
const_end=s.index('export function containsForbiddenKey',const_start)
const_block=s[const_start:const_end]
for n in ['FORBIDDEN_KEYS','FORBIDDEN_EXEC_FIELDS','RECORD_ID_RE','VALID_COLLECTIONS','REQUIRED_FIELDS_ON_ADD','RULES_STRING_ARRAY_FIELDS','RULES_OBJECT_FIELDS']:
    const_block=const_block.replace('const '+n,'export const '+n)
helper_start=s.index('export function containsForbiddenKey')
helper_end=s.index('export function buildManifest',helper_start)
helper_block=s[helper_start:helper_end]
for n in ['isPlainObject','isSafeSourcePath','isValidJsonPrimitiveOrNested','stableEquals']:
    helper_block=helper_block.replace('function '+n,'export function '+n)
export_start=s.index('export function buildManifest')
record_start=s.index('function getCurrentRecord',export_start)
export_block=s[export_start:record_start]
record_end=s.index('export function validateAndDiffChangeSet',record_start)
record_block=s[record_start:record_end].replace('function getCurrentRecord','export function getCurrentRecord').replace('function parseSemverMajor','export function parseSemverMajor')
loop_start=s.index('  const seenOpIds = new Set<string>();')
loop_end=s.index('  const allIssues =',loop_start)
loop_block=s[loop_start:loop_end]
ops_module="""import type {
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
"""+loop_block+"""  return { reviewed, added, modified, deleted };
}
"""
p.with_name('gamePackOperationValidation.ts').write_text(ops_module)
apply_start=s.index('export function applyAcceptedOperations')
apply_block=s[apply_start:]
operations_module="""import type { CanonCollectionKey, CanonRecord, GamePackCanon, ProposedOperation } from '../types/studioCanon';
import { PINNED_COMMIT_SHA, PINNED_REPO_NAME } from '../types/studioCanon';
import {
  COLLECTION_ALLOWED_FIELDS, COLLECTION_TO_DEFAULT_FILE, FORBIDDEN_EXEC_FIELDS,
  FORBIDDEN_KEYS, VALID_COLLECTIONS, isPlainObject,
} from './gamePackValidationSupport';

"""+apply_block
p.with_name('gamePackOperations.ts').write_text(operations_module)
support_imports="""import type {
  CanonCollectionKey, CanonManifest, CanonRecord, FieldDiffEntry, GamePackCanon,
  SourceFileHash, ValidationIssue,
} from '../types/studioCanon';
import { GAME_PACK_SCHEMA_VERSION, PINNED_COMMIT_SHA, PINNED_GAME_VERSION, PINNED_REPO_NAME } from '../types/studioCanon';

"""
p.with_name('gamePackValidationSupport.ts').write_text(support_imports+const_block+"\n"+helper_block+record_block)
m_start=export_block.index('export function buildManifest')
m_end=export_block.index('export function buildGamePack')
manifest_func=export_block[m_start:m_end]
p.with_name('gamePackManifest.ts').write_text(
    "import type { CanonManifest, GamePackCanon, SourceFileHash } from '../types/studioCanon';\n"
    "import { GAME_PACK_SCHEMA_VERSION, PINNED_COMMIT_DATE, PINNED_COMMIT_MESSAGE, PINNED_COMMIT_SHA, PINNED_GAME_VERSION, PINNED_REPO_NAME, PINNED_SOURCE_BRANCH } from '../types/studioCanon';\n\n"
    + manifest_func
)
exports_module="""import type { CanonManifest, GamePack, GamePackCanon, ProposedChangeSet, ProposedOperation, SourceFileHash } from '../types/studioCanon';
import { GAME_PACK_SCHEMA_VERSION, PINNED_COMMIT_DATE, PINNED_COMMIT_MESSAGE, PINNED_COMMIT_SHA, PINNED_GAME_VERSION, PINNED_REPO_NAME, PINNED_SOURCE_BRANCH } from '../types/studioCanon';
import { buildManifest } from './gamePackManifest';
export { buildManifest };

"""+export_block.replace(manifest_func,'')
p.with_name('gamePackExports.ts').write_text(exports_module)
validate_start=s.index('export function validateAndDiffChangeSet')
validate_header=s[validate_start:loop_start]
new_main="""import type { ChangeSetAnalysis, GamePackCanon, ProposedChangeSet, SourceFileHash, ValidationIssue } from '../types/studioCanon';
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

"""+validate_header
new_main+="  const { reviewed, added, modified, deleted } = reviewChangeSetOperations(cs, currentCanon, sourceFiles, hashMap, globalIssues, isStaleRevision, pinnedGameVersion);\n\n"
final_start=loop_end
final_end=s.index('\n}',final_start)
new_main+=s[final_start:final_end]+"\n}\n"
p.write_text(new_main)
