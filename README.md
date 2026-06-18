# HTML-Showcase 🧪

> Eine interaktive Erklärseite, die zeigt, **was heute direkt im Browser möglich ist** –
> von JavaScript über Python und WebAssembly bis zu 3D, Audio und Diagrammen.

Diese Seite ist als lebende Demo gedacht: Jede Sektion erklärt eine Technologie in
aller Kürze, lässt sie **live ausprobieren** und zeigt auf Wunsch den Quellcode. So
bekommst du einen Überblick, welche Sprachen, Bibliotheken („Plugins“) und nativen
Browser-Funktionen es inzwischen gibt – und wie man sie einbindet.

## 🚀 Deployment

Dies ist eine **rein statische Website** – kein Build, kein Backend. Sie läuft auf
jedem Webserver und ist für **GitHub Pages** vorbereitet.

### Variante A – GitHub Pages per Actions (empfohlen, automatisch)

1. Im Repository: **Settings → Pages → Build and deployment → Source: „GitHub Actions“**.
2. Fertig. Der mitgelieferte Workflow [`.github/workflows/pages.yml`](.github/workflows/pages.yml)
   deployt bei jedem Push auf `main` automatisch. Die Seite erscheint danach unter
   `https://<dein-name>.github.io/html-showcase/`.

### Variante B – GitHub Pages aus dem Branch

**Settings → Pages → Source: „Deploy from a branch“ → Branch: `main` / `(root)`** auswählen.

### Variante C – beliebiger Webserver

Einfach den Ordnerinhalt hochladen (z. B. per FTP, Nginx, Apache, Netlify, Vercel …).

> Die Live-Demos (Python, Lua, 3D, Markdown, API …) laden ihre Bibliotheken zur
> Laufzeit von einem CDN und brauchen daher eine Internetverbindung im Browser.
> Schlägt ein CDN fehl, zeigt nur die betroffene Kachel eine Hinweismeldung –
> der Rest der Seite bleibt nutzbar. Die Datei `.nojekyll` sorgt dafür, dass
> GitHub Pages alle Dateien unverändert ausliefert.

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
| 12 | Eingabe | Maus/Touch/Stift (**Pointer Events**) + Tastatur | ✅ nativ |
| 13 | Sprachausgabe | **Web Speech API** (Text-to-Speech) | ✅ nativ |
| 14 | Live-API | `fetch()` gegen die **GitHub-REST-API** | ✅ |
| 15 | Datenbank | **localStorage** (persistent) + Hinweis IndexedDB | ✅ nativ |
| 16 | Verlinken & Teilen | Links, **Clipboard API**, **Web Share API** | ✅ nativ |
| 17 | Web Components | eigenes `<rating-stars>` mit **Shadow DOM** | ✅ nativ |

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
├─ docs/
│   └─ TECHNOLOGIEN.md   # Nachschlagewerk zu allen Technologien
├─ .nojekyll             # GitHub Pages: Dateien unverändert ausliefern
└─ .github/workflows/
    └─ pages.yml         # Auto-Deploy zu GitHub Pages bei Push auf main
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
