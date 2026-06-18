# Markdown direkt im Browser

Dieser Text liegt als **separate Datei** (`content/markdown-demo.md`) im Repo und
wird zur Laufzeit per `fetch()` geladen und mit **marked.js** in HTML umgewandelt.
So lassen sich Inhalte von der Darstellung trennen – ideal für Doku, Blogs oder Wikis.

## Was Markdown kann

- **Fett**, *kursiv*, ~~durchgestrichen~~ und `Inline-Code`
- Listen, verschachtelt:
  1. Erster Punkt
  2. Zweiter Punkt
     - Unterpunkt
- [Links](https://developer.mozilla.org) zu externen Seiten

> Blockzitate eignen sich für Hinweise und Merksätze.

### Tabellen

| Sprache    | Läuft im Browser via | Typische Nutzung        |
|------------|----------------------|-------------------------|
| JavaScript | nativ                | Interaktivität, DOM     |
| Python     | Pyodide / PyScript   | Daten, Wissenschaft     |
| Lua        | Wasmoon (WASM)       | Skripting, Spiele       |
| C / Rust   | WebAssembly          | Performance-Kernels     |

### Codeblock

```python
def fibonacci(n):
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a
```

Dieser Codeblock wird zusätzlich mit **highlight.js** farbig hervorgehoben.
