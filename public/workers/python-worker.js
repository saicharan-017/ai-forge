/* Python runner using Pyodide inside a dedicated worker. The main page never executes learner code. */
"use strict";

const PYODIDE_VERSION = "0.27.2";
const CDN = "https://cdn.jsdelivr.net/pyodide/v" + PYODIDE_VERSION + "/full/";
const MAX_OUTPUT = 12000;

let pyodide = null;
let loading = null;

function loadPyodideRuntime() {
  if (pyodide) return Promise.resolve(pyodide);
  if (loading) return loading;
  loading = (async () => {
    self.postMessage({ type: "status", text: "Downloading the Python runtime (first run only)…" });
    importScripts(CDN + "pyodide.js");
    pyodide = await self.loadPyodide({ indexURL: CDN });
    self.postMessage({ type: "ready" });
    return pyodide;
  })();
  return loading;
}

function encodeBase64(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

const HARNESS = [
  "import base64, contextlib, io, json, sys, traceback",
  "_payload = json.loads(base64.b64decode('__PAYLOAD__').decode('utf-8'))",
  "_code = _payload['code']",
  "_tests = _payload.get('tests') or []",
  "_default_stdin = _payload.get('stdin') or ''",
  "",
  "def _run(input_text):",
  "    ns = {'__name__': '__main__'}",
  "    old_stdin = sys.stdin",
  "    sys.stdin = io.StringIO(input_text)",
  "    buffer = io.StringIO()",
  "    error = None",
  "    try:",
  "        compiled = compile(_code, '<learner>', 'exec')",
  "        with contextlib.redirect_stdout(buffer):",
  "            exec(compiled, ns)",
  "    except Exception:",
  "        error = traceback.format_exc(limit=4)",
  "    finally:",
  "        sys.stdin = old_stdin",
  "    return ns, buffer.getvalue(), error",
  "",
  "_results = []",
  "if not _tests:",
  "    _ns, _out, _err = _run(_default_stdin)",
  "    _results.append({'id': 'run', 'name': 'Run', 'mode': 'run', 'passed': _err is None, 'expected': '', 'actual': _out[:12000], 'error': _err})",
  "else:",
  "    for _t in _tests:",
  "        _input = _t.get('stdin') if _t.get('stdin') is not None else _default_stdin",
  "        _ns, _out, _err = _run(_input)",
  "        _passed = False",
  "        _actual = _out",
  "        _mode = _t.get('mode')",
  "        if _err is None and _mode == 'function':",
  "            try:",
  "                _fn = _ns.get('solve')",
  "                if not callable(_fn):",
  "                    _err = 'NameError: define a function named solve(...) so the tests can call it'",
  "                else:",
  "                    _value = _fn(*_t.get('args', []))",
  "                    _expected = json.loads(_t['expected'])",
  "                    _passed = _value == _expected",
  "                    try:",
  "                        _actual = json.dumps(_value, ensure_ascii=False, default=str)",
  "                    except Exception:",
  "                        _actual = str(_value)",
  "            except Exception:",
  "                _err = traceback.format_exc(limit=4)",
  "        elif _err is None:",
  "            _passed = _out.strip() == str(_t.get('expected', '')).strip()",
  "        _results.append({'id': _t.get('id'), 'name': _t.get('name'), 'mode': _mode, 'passed': bool(_passed), 'expected': str(_t.get('expected', '')), 'actual': str(_actual)[:12000], 'error': _err})",
  "",
  "json.dumps({'tests': _results})",
].join("\n");

self.onmessage = async (event) => {
  const { code, tests, stdin } = event.data || {};
  const payload = encodeBase64(JSON.stringify({ code, tests, stdin }));
  try {
    await loadPyodideRuntime();
    self.postMessage({ type: "status", text: "Running Python…" });
    const script = HARNESS.replace("__PAYLOAD__", payload);
    const raw = await pyodide.runPythonAsync(script);
    const parsed = JSON.parse(String(raw));
    self.postMessage({ type: "result", results: parsed.tests });
  } catch (error) {
    self.postMessage({
      type: "result",
      results: [
        {
          id: "fatal",
          name: "Python runner error",
          mode: "run",
          passed: false,
          expected: "",
          actual: "",
          error: String(error && error.message ? error.message : error),
        },
      ],
    });
  }
};
