# HTML-Showcase 🧪

> Eine interaktive Erklärseite, die zeigt, **was heute direkt im Browser möglich ist** –
> von JavaScript über Python und WebAssembly bis zu 3D, Audio und Diagrammen.

Diese Seite ist als lebende Demo gedacht: Jede Sektion erklärt eine Technologie in
aller Kürze, lässt sie **live ausprobieren** und zeigt auf Wunsch den Quellcode. So
bekommst du einen Überblick, welche Sprachen, Bibliotheken („Plugins“) und nativen
Browser-Funktionen es inzwischen gibt – und wie man sie einbindet.

## 🚀 Schnellstart

Da eine Demo Dateien per `fetch()` nachlädt (Markdown), startest du am besten einen
kleinen lokalen Webserver:

```bash
# im Projektordner
python3 -m http.server 8000
# dann im Browser öffnen:
#   http://localhost:8000
```

Alternativ funktioniert das meiste auch, wenn du `index.html` direkt im Browser
öffnest. Für die Live-Demos (Python, Lua, 3D, Markdown …) wird eine
**Internetverbindung** benötigt, weil die jeweiligen Bibliotheken von einem CDN
geladen werden. Schlägt ein CDN fehl, zeigt nur die betroffene Kachel eine
Hinweismeldung – der Rest der Seite bleibt nutzbar.

## 🧩 Was wird gezeigt?

| # | Sektion | Technologie | Live? |
|---|---------|-------------|-------|
| 1 | Bilder | PNG einbinden (`<img>`, `<picture>`) | statisch |
| 2 | JavaScript | Canvas-Partikel, `requestAnimationFrame` | ✅ nativ |
| 3 | Python | **PyScript / Pyodide** – Python via WebAssembly | ✅ |
| 4 | WebAssembly | von Hand erzeugtes WASM-Modul `add(a,b)` | ✅ nativ |
| 5 | Lua | **Wasmoon** – Lua-Laufzeit in WASM | ✅ |
| 6 | Markdown | **marked.js** + **highlight.js**, lädt `content/markdown-demo.md` | ✅ |
| 7 | Mathematik | **KaTeX** – LaTeX-Formelsatz | ✅ |
| 8 | Diagramme | **Chart.js** | ✅ |
| 9 | 3D / WebGL | **Three.js** – rotierendes Ikosaeder | ✅ |
| 10 | Web Audio | nativer Oszillator-Synthesizer | ✅ nativ |
| 11 | SVG | Vektorgrafik + Animation **ganz ohne JavaScript** | ✅ |

## 🗂️ Projektstruktur

```
html-showcase/
├─ index.html            # die Seite – alle Sektionen & Erklärungen
├─ README.md             # diese Datei
├─ css/
│   └─ style.css         # komplettes Layout (CSS-Variablen, Grid, Flexbox)
├─ js/
│   ├─ app.js            # Navigation & Scroll-Spy (klassisches Skript)
│   └─ demos.js          # alle interaktiven Demos (ES-Modul, Lazy-Loading)
├─ content/
│   └─ markdown-demo.md  # wird zur Laufzeit zu HTML gerendert
├─ assets/
│   └─ banner.png        # eingebundenes Bild (Hero-Banner)
├─ tools/
│   └─ make_logo.py      # erzeugt banner.png – nur mit Python-Standardbibliothek
└─ docs/
    └─ TECHNOLOGIEN.md   # Nachschlagewerk zu allen Technologien
```

## 💡 Kernaussagen

- **Der Browser ist eine universelle Laufzeit.** Über **WebAssembly** laufen heute
  Python, Lua, Ruby, C/Rust u. v. m. direkt im Tab – ohne Server, ohne Installation.
- **„Plugins“** sind im modernen Web schlicht JavaScript-Bibliotheken, die man per
  `<script>` oder ES-Modul-Import einbindet. Alte Browser-Plugins (Flash, Java-Applets)
  sind überflüssig geworden.
- **Native APIs** (Canvas, WebGL, Web Audio, SVG, fetch, IntersectionObserver …) decken
  Grafik, Klang, Animation und Datenladen ohne jede Fremdbibliothek ab.

Mehr Details und Links: siehe [`docs/TECHNOLOGIEN.md`](docs/TECHNOLOGIEN.md).

## 🛠️ Das Banner neu erzeugen

```bash
python3 tools/make_logo.py   # schreibt assets/banner.png (keine Abhängigkeiten)
```

---

*Version 1 · erstellt als interaktiver HTML-Showcase.*
