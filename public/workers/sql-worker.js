/* SQLite runner powered by sql.js. Isolated in a worker so queries cannot block the UI. */
"use strict";

const MAX_OUTPUT = 12000;
let SQL = null;

function loadSql() {
  if (SQL) return SQL;
  importScripts("/sql-wasm.js");
  return self
    .initSqlJs({ locateFile: (file) => "/" + file })
    .then((module) => {
      SQL = module;
      return SQL;
    });
}

function formatRows(result) {
  if (!result || !result.columns || !result.values) return "";
  return result.values
    .map((row) => row.map((value) => (value === null ? "NULL" : String(value))).join("|"))
    .join("\n");
}

loadSql()
  .then(() => {
    self.postMessage({ type: "ready" });
  })
  .catch((error) => {
    self.postMessage({ type: "error", error: "Could not load the SQL engine: " + String(error) });
  });

self.onmessage = async (event) => {
  const { code, tests, stdin } = event.data || {};
  const results = [];
  try {
    const module = await loadSql();
    if (!Array.isArray(tests) || tests.length === 0) {
      const db = new module.Database();
      let output = "";
      let error = null;
      try {
        const raw = db.exec(code);
        const withRows = raw.filter((result) => result.values && result.values.length > 0);
        output = withRows.length ? formatRows(withRows[withRows.length - 1]) : "Statement executed successfully.";
      } catch (runError) {
        error = String(runError && runError.message ? runError.message : runError);
      } finally {
        db.close();
      }
      results.push({
        id: "run",
        name: "Run",
        mode: "run",
        passed: !error,
        expected: "",
        actual: output.slice(0, MAX_OUTPUT),
        error,
      });
    } else {
      for (const test of tests) {
        const db = new module.Database();
        let output = "";
        let error = null;
        try {
          const raw = db.exec(code);
          const withRows = raw.filter((result) => result.values && result.values.length > 0);
          output = withRows.length ? formatRows(withRows[withRows.length - 1]) : "";
        } catch (runError) {
          error = String(runError && runError.message ? runError.message : runError);
        } finally {
          db.close();
        }
        const passed = !error && output.trim() === String(test.expected || "").trim();
        results.push({
          id: test.id,
          name: test.name,
          mode: test.mode,
          passed,
          expected: String(test.expected || ""),
          actual: output.slice(0, MAX_OUTPUT),
          error,
        });
      }
    }
  } catch (fatal) {
    results.push({
      id: "fatal",
      name: "Runner error",
      mode: "run",
      passed: false,
      expected: "",
      actual: "",
      error: String(fatal && fatal.message ? fatal.message : fatal),
    });
  }
  self.postMessage({ type: "result", results });
};
