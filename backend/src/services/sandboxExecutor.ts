import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { SANDBOX_SCHEMA_PATH, SANDBOX_DATA_PATH } from '../db/connection.js';
import { getLocalDateString } from '../utils/date.js';

export interface QueryResult {
  columns: string[];
  rows: Record<string, unknown>[];
  executionMs: number;
  executedSql?: string;
}

export interface SchemaTableInfo {
  name: string;
  columns: { name: string; type: string; pk: boolean }[];
  rowCount: number;
  sampleRows: Record<string, unknown>[];
}

let cachedSandboxSchema: string | null = null;
let cachedSandboxData: string | null = null;

function getSandboxSql(): { schema: string; data: string } {
  if (!cachedSandboxSchema) {
    cachedSandboxSchema = fs.readFileSync(SANDBOX_SCHEMA_PATH, 'utf-8');
  }
  if (!cachedSandboxData) {
    cachedSandboxData = fs.readFileSync(SANDBOX_DATA_PATH, 'utf-8');
  }
  return { schema: cachedSandboxSchema, data: cachedSandboxData };
}

function createSandboxDb(): DatabaseSync {
  const db = new DatabaseSync(':memory:');
  const { schema, data } = getSandboxSql();
  db.exec(schema);
  db.exec(data);

  // Register T-SQL compatible scalar functions
  db.function('YEAR', (val: unknown) => {
    if (val === null || val === undefined) return null;
    const match = String(val).match(/^(\d{4})/);
    return match ? Number(match[1]) : null;
  });

  db.function('MONTH', (val: unknown) => {
    if (val === null || val === undefined) return null;
    const match = String(val).match(/^\d{4}-(\d{1,2})/);
    return match ? Number(match[1]) : null;
  });

  db.function('DAY', (val: unknown) => {
    if (val === null || val === undefined) return null;
    const match = String(val).match(/^\d{4}-\d{1,2}-(\d{1,2})/);
    return match ? Number(match[1]) : null;
  });

  db.function('GETDATE', () => getLocalDateString());

  db.function('LEN', (val: unknown) => {
    if (val === null || val === undefined) return null;
    return String(val).length;
  });

  return db;
}

/**
 * Strip comments and string literals for safe static inspection.
 */
function stripLiteralsAndComments(sql: string): string {
  let out = '';
  let i = 0;
  while (i < sql.length) {
    const ch = sql[i];
    const next = sql[i + 1];

    // Line comment --
    if (ch === '-' && next === '-') {
      while (i < sql.length && sql[i] !== '\n') i++;
      out += ' ';
      continue;
    }
    // Block comment /* ... */
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < sql.length && !(sql[i] === '*' && sql[i + 1] === '/')) i++;
      i += 2;
      out += ' ';
      continue;
    }
    // Single-quoted string literal
    if (ch === "'") {
      i++;
      while (i < sql.length) {
        if (sql[i] === "'" && sql[i + 1] === "'") {
          i += 2;
          continue;
        }
        if (sql[i] === "'") {
          i++;
          break;
        }
        i++;
      }
      out += " '' ";
      continue;
    }
    out += ch;
    i++;
  }
  return out;
}

/**
 * Strictly allow only single read-only SELECT or WITH...SELECT statements.
 */
export function validateReadOnlySql(rawSql: string): { ok: true; cleanedSql: string } | { ok: false; error: string } {
  const trimmed = rawSql.trim();
  if (!trimmed) {
    return { ok: false, error: 'Câu truy vấn SQL không được để trống.' };
  }

  const sanitized = stripLiteralsAndComments(trimmed).trim();
  // Remove optional trailing semicolons
  const withoutTrailingSemi = sanitized.replace(/;+\s*$/, '').trim();
  if (!withoutTrailingSemi) {
    return { ok: false, error: 'Câu truy vấn SQL không hợp lệ.' };
  }

  // Block multiple statements
  if (withoutTrailingSemi.includes(';')) {
    return {
      ok: false,
      error: 'Chỉ được phép thực thi đúng MỘT câu truy vấn SELECT tại một thời điểm (không dùng dấu `;` ở giữa).',
    };
  }

  // Must start with SELECT or WITH
  if (!/^(SELECT|WITH)\b/i.test(withoutTrailingSemi)) {
    return {
      ok: false,
      error: 'Vì lý do an toàn, môi trường luyện tập chỉ cho phép câu truy vấn đọc dữ liệu (`SELECT` hoặc `WITH ... SELECT`).',
    };
  }

  // Block forbidden DDL/DML/PRAGMA keywords
  const forbidden = /\b(INSERT|UPDATE|DELETE|DROP|ALTER|CREATE|REPLACE|TRUNCATE|PRAGMA|ATTACH|DETACH|VACUUM|REINDEX|BEGIN|COMMIT|ROLLBACK|SAVEPOINT|RELEASE|EXEC|EXECUTE)\b/i;
  const match = withoutTrailingSemi.match(forbidden);
  if (match) {
    return {
      ok: false,
      error: `Từ khóa \`${match[1].toUpperCase()}\` không được phép trong môi trường luyện tập chỉ đọc (SELECT-only).`,
    };
  }

  // Also strip trailing semicolon from actual SQL
  const cleanedSql = trimmed.replace(/;+\s*$/, '').trim();
  return { ok: true, cleanedSql };
}

/**
 * Transform T-SQL conveniences into SQLite syntax without corrupting string literals.
 * Supports:
 * - N'...' -> '...'
 * - SELECT TOP N ... -> SELECT ... LIMIT N
 * - SELECT DISTINCT TOP N ... -> SELECT DISTINCT ... LIMIT N
 */
export function preprocessTSqlToSqlite(sql: string): string {
  // 1. Replace N'...' with '...' outside existing string literals/comments
  let out = '';
  let i = 0;
  while (i < sql.length) {
    const ch = sql[i];
    const next = sql[i + 1];

    if (ch === '-' && next === '-') {
      while (i < sql.length && sql[i] !== '\n') {
        out += sql[i++];
      }
      continue;
    }
    if (ch === '/' && next === '*') {
      out += sql[i++];
      out += sql[i++];
      while (i < sql.length && !(sql[i] === '*' && sql[i + 1] === '/')) {
        out += sql[i++];
      }
      if (i < sql.length) {
        out += sql[i++];
        out += sql[i++];
      }
      continue;
    }
    if (ch === "'") {
      out += sql[i++];
      while (i < sql.length) {
        if (sql[i] === "'" && sql[i + 1] === "'") {
          out += "''";
          i += 2;
          continue;
        }
        out += sql[i];
        if (sql[i] === "'") {
          i++;
          break;
        }
        i++;
      }
      continue;
    }
    // Check N'...'
    if ((ch === 'N' || ch === 'n') && next === "'") {
      const prev = i > 0 ? sql[i - 1] : ' ';
      if (!/[a-zA-Z0-9_]/.test(prev)) {
        // skip the N prefix
        i++;
        continue;
      }
    }
    out += ch;
    i++;
  }

  // 2. Transform top-level SELECT [DISTINCT] TOP N ... -> SELECT [DISTINCT] ... LIMIT N
  const topMatch = out.match(/^\s*SELECT\s+(DISTINCT\s+)?TOP\s+(\d+)\s+([\s\S]+)$/i);
  if (topMatch && !/\bLIMIT\s+\d+\s*$/i.test(out)) {
    const distinct = topMatch[1] ?? '';
    const limitN = topMatch[2];
    const rest = topMatch[3];
    out = `SELECT ${distinct}${rest} LIMIT ${limitN}`;
  }

  return out;
}

export function executeSandboxQuery(rawSql: string): { ok: true; result: QueryResult } | { ok: false; error: string } {
  const validation = validateReadOnlySql(rawSql);
  if (!validation.ok) {
    return validation;
  }

  const transformedSql = preprocessTSqlToSqlite(validation.cleanedSql);
  const db = createSandboxDb();
  const start = performance.now();

  try {
    const stmt = db.prepare(transformedSql);
    const rawRows = stmt.all() as Record<string, unknown>[];
    const executionMs = Math.max(0, Math.round((performance.now() - start) * 100) / 100);

    // Extract column names reliably (even if 0 rows returned)
    let columns: string[] = [];
    if (typeof (stmt as unknown as { columns?: () => { name: string }[] }).columns === 'function') {
      columns = (stmt as unknown as { columns: () => { name: string }[] }).columns().map((c) => c.name);
    } else if (rawRows.length > 0) {
      columns = Object.keys(rawRows[0]);
    }

    // Convert null-prototype objects into plain JSON-serializable objects
    const rows = rawRows.map((row) => {
      const plain: Record<string, unknown> = {};
      for (const col of columns) {
        plain[col] = row[col];
      }
      return plain;
    });

    return {
      ok: true,
      result: {
        columns,
        rows,
        executionMs,
        executedSql: transformedSql,
      },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      error: translateSqliteError(message),
    };
  } finally {
    db.close();
  }
}

function translateSqliteError(message: string): string {
  if (/no such table:\s*(\S+)/i.test(message)) {
    const m = message.match(/no such table:\s*(\S+)/i);
    return `Lỗi: Không tìm thấy bảng \`${m?.[1]}\`. Hãy kiểm tra lại tên bảng trong mục Xem Schema.`;
  }
  if (/no such column:\s*(\S+)/i.test(message)) {
    const m = message.match(/no such column:\s*(\S+)/i);
    return `Lỗi: Không tìm thấy cột \`${m?.[1]}\`. Hãy kiểm tra chính tả tên cột hoặc bí danh bảng.`;
  }
  if (/ambiguous column name:\s*(\S+)/i.test(message)) {
    const m = message.match(/ambiguous column name:\s*(\S+)/i);
    return `Lỗi: Cột \`${m?.[1]}\` xuất hiện ở nhiều bảng. Hãy ghi rõ tiền tố bí danh (ví dụ \`e.${m?.[1]}\`).`;
  }
  if (/syntax error/i.test(message)) {
    return `Lỗi cú pháp SQL (${message}). Hãy kiểm tra dấu phẩy, ngoặc đơn, thứ tự mệnh đề (SELECT -> FROM -> WHERE -> GROUP BY -> HAVING -> ORDER BY).`;
  }
  if (/misuse of aggregate/i.test(message)) {
    return `Lỗi hàm tổng hợp: Không thể dùng hàm tổng hợp (COUNT/SUM/AVG/MIN/MAX) trực tiếp trong mệnh đề WHERE. Hãy dùng HAVING hoặc subquery.`;
  }
  return `Lỗi thực thi SQL: ${message}`;
}

export function getSandboxSchemaInfo(): SchemaTableInfo[] {
  const db = createSandboxDb();
  try {
    const tables = db
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
      .all() as { name: string }[];

    return tables.map((t) => {
      const cols = db.prepare(`PRAGMA table_info(${t.name})`).all() as {
        name: string;
        type: string;
        pk: number;
      }[];
      const countRow = db.prepare(`SELECT COUNT(*) AS cnt FROM ${t.name}`).get() as { cnt: number };
      const sampleRaw = db.prepare(`SELECT * FROM ${t.name} LIMIT 100`).all() as Record<string, unknown>[];
      const sampleRows = sampleRaw.map((r) => ({ ...r }));

      return {
        name: t.name,
        columns: cols.map((c) => ({ name: c.name, type: c.type, pk: c.pk > 0 })),
        rowCount: countRow.cnt,
        sampleRows,
      };
    });
  } finally {
    db.close();
  }
}
