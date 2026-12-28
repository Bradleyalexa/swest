import type { SqlJsStatic } from "sql.js";
import type { SqlProblem, SqlTestCase } from "@/data/sqlProblems";

export type SqlCell = string | number | null | Uint8Array;

export interface SqlTableResult {
  columns: string[];
  rows: SqlCell[][];
}

export interface SqlTestCaseEvaluation {
  testCase: SqlTestCase;
  passed: boolean;
  expected: SqlTableResult;
  actual: SqlTableResult | null;
  error: string | null;
  failureReason: string | null;
}

export interface SqlEvaluationSummary {
  allPassed: boolean;
  passedCount: number;
  totalCount: number;
  results: SqlTestCaseEvaluation[];
}

let sqlJsPromise: Promise<SqlJsStatic> | null = null;

async function getSqlJs(): Promise<SqlJsStatic> {
  if (!sqlJsPromise) {
    sqlJsPromise = (async () => {
      const mod = await import("sql.js");
      const initSqlJs = mod.default;
      return initSqlJs({
        locateFile: () => "/sql-wasm.wasm",
      });
    })();
  }
  return sqlJsPromise;
}

function executeQueryOnFreshDb(
  SQL: SqlJsStatic,
  schemaSql: string,
  seedSql: string,
  querySql: string
): SqlTableResult {
  const db = new SQL.Database();
  try {
    db.run(schemaSql);
    if (seedSql.trim()) {
      db.run(seedSql);
    }
    const execResults = db.exec(querySql);
    if (!execResults || execResults.length === 0) {
      return { columns: [], rows: [] };
    }
    const last = execResults[execResults.length - 1];
    return {
      columns: last.columns,
      rows: last.values as SqlCell[][],
    };
  } finally {
    db.close();
  }
}

function normalizeCell(cell: SqlCell): string {
  if (cell === null || cell === undefined) return "NULL";
  if (typeof cell === "number") {
    if (Number.isInteger(cell)) return String(cell);
    return Number(cell.toFixed(4)).toString();
  }
  if (cell instanceof Uint8Array) {
    return `[blob:${cell.length}]`;
  }
  return String(cell).trim();
}

function compareResults(
  expected: SqlTableResult,
  actual: SqlTableResult,
  orderSensitive: boolean
): { matched: boolean; reason: string | null } {
  // Handle empty result set comparison cleanly
  if (expected.rows.length === 0 && actual.rows.length === 0) {
    return { matched: true, reason: null };
  }

  if (expected.rows.length !== actual.rows.length) {
    return {
      matched: false,
      reason: `Jumlah baris tidak cocok: diharapkan ${expected.rows.length} baris, hasilmu ${actual.rows.length} baris.`,
    };
  }

  const expCols = expected.columns.map((c) => c.toLowerCase());
  const actCols = actual.columns.map((c) => c.toLowerCase());

  if (expCols.length !== actCols.length) {
    return {
      matched: false,
      reason: `Jumlah kolom tidak cocok: diharapkan ${expCols.length} kolom (${expected.columns.join(", ")}), hasilmu ${actCols.length} kolom (${actual.columns.join(", ")}).`,
    };
  }

  for (let i = 0; i < expCols.length; i++) {
    if (expCols[i] !== actCols[i]) {
      return {
        matched: false,
        reason: `Nama kolom ke-${i + 1} tidak cocok: diharapkan "${expected.columns[i]}", hasilmu "${actual.columns[i]}".`,
      };
    }
  }

  const normExpected = expected.rows.map((r) => r.map(normalizeCell));
  const normActual = actual.rows.map((r) => r.map(normalizeCell));

  const serializeRow = (r: string[]) => r.join(" | ");

  if (!orderSensitive) {
    const sortedExp = [...normExpected].map(serializeRow).sort();
    const sortedAct = [...normActual].map(serializeRow).sort();
    for (let i = 0; i < sortedExp.length; i++) {
      if (sortedExp[i] !== sortedAct[i]) {
        return {
          matched: false,
          reason: `Isi data tidak cocok pada baris hasil (urutan bebas). Cek lagi filter, agregasi, atau nilai NULL.`,
        };
      }
    }
    return { matched: true, reason: null };
  }

  for (let i = 0; i < normExpected.length; i++) {
    if (serializeRow(normExpected[i]) !== serializeRow(normActual[i])) {
      return {
        matched: false,
        reason: `Baris ke-${i + 1} tidak cocok (perhatikan nilai dan urutan ORDER BY).`,
      };
    }
  }

  return { matched: true, reason: null };
}

export async function runSqlPreview(
  schemaSql: string,
  seedSql: string,
  querySql: string
): Promise<{ result: SqlTableResult | null; error: string | null }> {
  if (!querySql.trim()) {
    return { result: null, error: "Query SQL masih kosong." };
  }
  try {
    const SQL = await getSqlJs();
    const result = executeQueryOnFreshDb(SQL, schemaSql, seedSql, querySql);
    return { result, error: null };
  } catch (err) {
    return {
      result: null,
      error: err instanceof Error ? err.message : "Terjadi error saat menjalankan SQL.",
    };
  }
}

export async function evaluateSqlProblem(
  problem: SqlProblem,
  userSql: string
): Promise<SqlEvaluationSummary> {
  const SQL = await getSqlJs();
  const results: SqlTestCaseEvaluation[] = [];

  for (const tc of problem.testCases) {
    const expected = executeQueryOnFreshDb(
      SQL,
      problem.schemaSql,
      tc.seedSql,
      problem.solutionSql
    );

    if (!userSql.trim()) {
      results.push({
        testCase: tc,
        passed: false,
        expected,
        actual: null,
        error: "Query SQL masih kosong.",
        failureReason: "Tulis query SQL terlebih dahulu.",
      });
      continue;
    }

    try {
      const actual = executeQueryOnFreshDb(
        SQL,
        problem.schemaSql,
        tc.seedSql,
        userSql
      );
      const { matched, reason } = compareResults(
        expected,
        actual,
        problem.orderSensitive
      );
      results.push({
        testCase: tc,
        passed: matched,
        expected,
        actual,
        error: null,
        failureReason: reason,
      });
    } catch (err) {
      results.push({
        testCase: tc,
        passed: false,
        expected,
        actual: null,
        error:
          err instanceof Error
            ? err.message
            : "Syntax atau runtime error pada query SQL.",
        failureReason: "Query gagal dieksekusi.",
      });
    }
  }

  const passedCount = results.filter((r) => r.passed).length;
  return {
    allPassed: passedCount === results.length && results.length > 0,
    passedCount,
    totalCount: results.length,
    results,
  };
}
