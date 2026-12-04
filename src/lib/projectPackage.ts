/**
 * Project package v1 (FR-26). A portable, self-describing JSON file that carries
 * the SQLite snapshot plus the saved queries and metadata. Never includes skill
 * progress or drafts — those are user-level, not project-level.
 */

export const PACKAGE_FORMAT = 'ruang-sql-project';
export const PACKAGE_VERSION = 1;
export const MAX_PACKAGE_BYTES = 25 * 1024 * 1024;

export interface PackageQuery {
  title: string;
  sql: string;
  notes: string;
}

export interface ProjectPackage {
  format: typeof PACKAGE_FORMAT;
  version: number;
  exportedAt: string;
  project: { name: string; importedTables: string[] };
  /** base64 of the SQLite export bytes, or null when the project has no snapshot. */
  snapshot: string | null;
  queries: PackageQuery[];
}

export class PackageError extends Error {
  constructor(
    public readonly code:
      | 'PROJECT_TOO_LARGE'
      | 'PROJECT_FORMAT'
      | 'PROJECT_VERSION'
      | 'PROJECT_SNAPSHOT'
      | 'PROJECT_QUERIES',
    message: string,
  ) {
    super(message);
    this.name = 'PackageError';
  }
}

const SQLITE_MAGIC = 'SQLite format 3\u0000';

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export function base64ToBytes(value: string): Uint8Array {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export function encodePackage(input: {
  name: string;
  importedTables: string[];
  snapshot: Uint8Array | null;
  queries: PackageQuery[];
}): ProjectPackage {
  return {
    format: PACKAGE_FORMAT,
    version: PACKAGE_VERSION,
    exportedAt: new Date().toISOString(),
    project: { name: input.name, importedTables: input.importedTables },
    snapshot: input.snapshot ? bytesToBase64(input.snapshot) : null,
    queries: input.queries,
  };
}

export function serialisePackage(pkg: ProjectPackage): string {
  return JSON.stringify(pkg, null, 2);
}

function isQuery(value: unknown): value is PackageQuery {
  if (!value || typeof value !== 'object') return false;
  const query = value as Record<string, unknown>;
  return (
    typeof query.title === 'string' &&
    typeof query.sql === 'string' &&
    query.title.trim().length > 0 &&
    query.sql.trim().length > 0 &&
    (query.notes === undefined || typeof query.notes === 'string')
  );
}

/**
 * Parse and validate a package. Every failure is a specific code so the UI can
 * explain what is wrong instead of "file tidak valid".
 */
export function decodePackage(text: string, maxBytes = MAX_PACKAGE_BYTES): ProjectPackage {
  if (new TextEncoder().encode(text).length > maxBytes) {
    throw new PackageError('PROJECT_TOO_LARGE', 'Paket proyek melebihi 25 MB.');
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new PackageError('PROJECT_FORMAT', 'File bukan JSON yang valid.');
  }
  if (!parsed || typeof parsed !== 'object') {
    throw new PackageError('PROJECT_FORMAT', 'Isi paket bukan objek.');
  }
  const pkg = parsed as Record<string, unknown>;
  if (pkg.format !== PACKAGE_FORMAT) {
    throw new PackageError('PROJECT_FORMAT', 'File ini bukan paket proyek Ruang SQL.');
  }
  if (pkg.version !== PACKAGE_VERSION) {
    throw new PackageError(
      'PROJECT_VERSION',
      `Versi paket ${String(pkg.version)} tidak didukung (harap ${PACKAGE_VERSION}).`,
    );
  }
  const project = pkg.project as Record<string, unknown> | undefined;
  if (!project || typeof project.name !== 'string') {
    throw new PackageError('PROJECT_FORMAT', 'Metadata proyek tidak lengkap.');
  }

  let snapshot: string | null = null;
  if (pkg.snapshot !== null && pkg.snapshot !== undefined) {
    if (typeof pkg.snapshot !== 'string') {
      throw new PackageError('PROJECT_SNAPSHOT', 'Snapshot bukan base64.');
    }
    let bytes: Uint8Array;
    try {
      bytes = base64ToBytes(pkg.snapshot);
    } catch {
      throw new PackageError('PROJECT_SNAPSHOT', 'Snapshot bukan base64 yang valid.');
    }
    const header = new TextDecoder().decode(bytes.subarray(0, SQLITE_MAGIC.length));
    if (header !== SQLITE_MAGIC) {
      throw new PackageError('PROJECT_SNAPSHOT', 'Snapshot bukan file SQLite.');
    }
    snapshot = pkg.snapshot;
  }

  const queries = Array.isArray(pkg.queries) ? pkg.queries : null;
  if (!queries || !queries.every(isQuery)) {
    throw new PackageError('PROJECT_QUERIES', 'Daftar query tidak valid.');
  }

  return {
    format: PACKAGE_FORMAT,
    version: PACKAGE_VERSION,
    exportedAt: typeof pkg.exportedAt === 'string' ? pkg.exportedAt : new Date().toISOString(),
    project: {
      name: project.name,
      importedTables: Array.isArray(project.importedTables)
        ? project.importedTables.filter((t): t is string => typeof t === 'string')
        : [],
    },
    snapshot,
    queries: queries.map((query) => ({
      title: query.title.trim(),
      sql: query.sql,
      notes: query.notes ?? '',
    })),
  };
}

export function snapshotBytes(pkg: ProjectPackage): Uint8Array | null {
  return pkg.snapshot ? base64ToBytes(pkg.snapshot) : null;
}
