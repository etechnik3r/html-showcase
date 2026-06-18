# Technologie-Nachschlagewerk

Eine kompakte Übersicht aller im Showcase gezeigten Technologien – was sie sind,
wie sie im Browser laufen und wo man weiterliest.

## Skriptsprachen im Browser

| Sprache | Mechanismus | Demo-Sektion | Einbindung |
|---------|-------------|--------------|------------|
| **JavaScript** | nativ in jeder Engine (V8, SpiderMonkey, JavaScriptCore) | „JavaScript“ | `<script>` |
| **Python** | [Pyodide](https://pyodide.org) (CPython → WebAssembly), verpackt als [PyScript](https://pyscript.net) | „Python“ | `<script type="py">` |
| **WebAssembly** | natives Bytecode-Format, das alle Browser ausführen | „WebAssembly“ | `WebAssembly.instantiate()` |
| **Lua** | [Wasmoon](https://github.com/ceifa/wasmoon) (Lua 5.4 → WASM) | „Lua“ | dynamischer ESM-Import |
| **Ruby** | [ruby.wasm](https://github.com/ruby/ruby.wasm) (CRuby → WASM) | – (erwähnt) | `<script type="text/ruby">` |
| **C / C++ / Rust / Go** | Compiler-Ziel WebAssembly (Emscripten, `wasm32`) | „WebAssembly“ | `.wasm`-Datei laden |
| **TypeScript** | wird zu JavaScript kompiliert (kein Laufzeit-Anteil) | – | Build-Schritt |

### Wie kommt Python in den Browser?

PyScript lädt im Hintergrund **Pyodide** – das ist der echte CPython-Interpreter,
mit Emscripten nach WebAssembly kompiliert. Dadurch laufen reiner Python-Code und
sogar viele Pakete (NumPy, Pandas …) clientseitig. Der erste Start dauert ein paar
Sekunden, weil die Laufzeit (mehrere MB) geladen wird; danach ist es schnell.

## Bibliotheken & Plugins (via CDN)

| Bibliothek | Zweck | CDN-Beispiel |
|------------|-------|--------------|
| **marked.js** | Markdown → HTML | `cdn.jsdelivr.net/npm/marked` |
| **highlight.js** | Syntax-Highlighting | `cdn.jsdelivr.net/npm/highlight.js` |
| **KaTeX** | LaTeX-Formelsatz | `cdn.jsdelivr.net/npm/katex` |
| **Chart.js** | Diagramme | `cdn.jsdelivr.net/npm/chart.js` |
| **Three.js** | 3D / WebGL | `cdn.jsdelivr.net/npm/three` |

„Plugin“ bedeutet im Web meist: eine JavaScript-Bibliothek per `<script>` oder
ES-Modul-Import einbinden. Es gibt keine Installation – der Browser lädt die
Datei und stellt ihre Funktionen bereit.

## Native Browser-APIs (ohne Bibliothek)

- **Canvas 2D** – pixelgenaues Zeichnen (`getContext("2d")`)
- **WebGL / WebGPU** – hardwarebeschleunigte Grafik
- **Web Audio API** – Klangsynthese und -verarbeitung
- **SVG** – Vektorgrafik direkt im Markup, animierbar per CSS/SMIL
- **Pointer Events** – Maus, Touch und Stift in einer API (inkl. Druck, Multitouch)
- **Keyboard Events** – Tastatureingaben & Shortcuts (`keydown`)
- **Web Speech API** – Sprachausgabe (Text-to-Speech) und -erkennung
- **fetch()** – Daten/Dateien von APIs nachladen
- **localStorage / IndexedDB** – Daten dauerhaft im Browser speichern (Mini-Datenbank)
- **Clipboard API / Web Share API** – Kopieren & natives Teilen
- **Web Components** – eigene HTML-Elemente (`customElements`, Shadow DOM)
- **IntersectionObserver** – Sichtbarkeit erkennen (hier fürs Lazy-Loading)
- Weitere: WebSockets, WebRTC, Geolocation, Service Worker (Offline),
  File System Access, WebXR (VR/AR), Notifications, Gamepad …

## Historische Plugins (heute überholt)

Früher brauchte man Browser-Plugins wie **Flash**, **Java-Applets** oder
**Silverlight** für Interaktivität, Video und Spiele. Diese sind ausgestorben –
ihre Aufgaben übernehmen heute **HTML5**, **JavaScript**, **WebAssembly**,
**WebGL** und die **Web Audio/Video**-APIs, alles ohne Installation.

## Weiterführende Links

- MDN Web Docs – <https://developer.mozilla.org>
- WebAssembly – <https://webassembly.org>
- PyScript – <https://pyscript.net>
- Can I use … (Browser-Support) – <https://caniuse.com>
