/* demos.js – Sammlung aller interaktiven Demos des Showcases.
   ES-Modul. Externe Bibliotheken (Three.js, Chart.js, KaTeX, marked,
   highlight.js, Wasmoon) werden NUR BEI BEDARF nachgeladen ("lazy"),
   sobald eine Sektion ins Sichtfeld kommt. Schlägt eine CDN nicht an,
   bleibt der Rest der Seite trotzdem funktionsfähig. */

"use strict";

const $ = (sel, root = document) => root.querySelector(sel);

/* Hilfsfunktion: ES-Modul dynamisch von einer CDN laden */
async function loadESM(url) {
  return import(/* @vite-ignore */ url);
}

/* Hilfsfunktion: klassisches <script> (UMD/global) einmalig laden */
const scriptCache = new Map();
function loadScript(url) {
  if (scriptCache.has(url)) return scriptCache.get(url);
  const p = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = url;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Konnte nicht laden: " + url));
    document.head.appendChild(s);
  });
  scriptCache.set(url, p);
  return p;
}

function loadCSS(url) {
  const l = document.createElement("link");
  l.rel = "stylesheet";
  l.href = url;
  document.head.appendChild(l);
}

function showError(el, err) {
  el.innerHTML =
    '<span style="color:#fb7185">⚠ ' +
    (err && err.message ? err.message : String(err)) +
    "</span>\n(Vermutlich ist die externe CDN in dieser Umgebung blockiert – " +
    "die Demo benötigt einen Internetzugang im Browser.)";
}

/* ========================================================================
   1) JavaScript – Canvas-Partikel (nativ, keine Bibliothek)
   ===================================================================== */
function initJS() {
  const canvas = $("#js-canvas");
  if (!canvas || canvas.dataset.ready) return;
  canvas.dataset.ready = "1";
  const ctx = canvas.getContext("2d");
  const countEl = $("#js-count");
  const out = $("#js-out");
  let particles = [];
  let raf;

  function reset(n) {
    particles = Array.from({ length: n }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 1.6,
      vy: (Math.random() - 0.5) * 1.6,
    }));
    out.textContent = `${n} Partikel aktiv · gerendert mit der nativen Canvas-2D-API`;
  }

  function tick() {
    ctx.fillStyle = "rgba(10,12,24,0.35)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
    }
    // Verbindungslinien zwischen nahen Partikeln
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i], b = particles[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 90) {
          ctx.strokeStyle = `rgba(124,58,237,${1 - d / 90})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    for (const p of particles) {
      ctx.fillStyle = "#10b9b5";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    raf = requestAnimationFrame(tick);
  }

  countEl.addEventListener("input", () => reset(+countEl.value));
  reset(+countEl.value);
  cancelAnimationFrame(raf);
  tick();
}

/* ========================================================================
   2) WebAssembly – ein winziges, von Hand erzeugtes WASM-Modul
   Es exportiert add(a,b). Genau so sehen mit Rust/C kompilierte Module aus.
   ===================================================================== */
async function initWasm() {
  const out = $("#wasm-out");
  if (!out || out.dataset.ready) return;
  out.dataset.ready = "1";
  // Roh-Bytes eines gültigen WASM-Moduls mit Export "add(i32,i32)->i32"
  const bytes = new Uint8Array([
    0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00, // Magic + Version
    0x01, 0x07, 0x01, 0x60, 0x02, 0x7f, 0x7f, 0x01, 0x7f, // Typ: (i32,i32)->i32
    0x03, 0x02, 0x01, 0x00,                         // Funktion 0 nutzt Typ 0
    0x07, 0x07, 0x01, 0x03, 0x61, 0x64, 0x64, 0x00, 0x00, // Export "add"
    0x0a, 0x09, 0x01, 0x07, 0x00, 0x20, 0x00, 0x20, 0x01, 0x6a, 0x0b, // Code: local.get 0/1, i32.add
  ]);
  try {
    const { instance } = await WebAssembly.instantiate(bytes);
    const add = instance.exports.add;
    const a = $("#wasm-a"), b = $("#wasm-b");
    const run = () => {
      const r = add(+a.value | 0, +b.value | 0);
      out.textContent = `WASM-Funktion add(${a.value}, ${b.value}) = ${r}\n` +
        `→ ausgeführt als nativer WebAssembly-Bytecode (${bytes.length} Bytes).`;
    };
    a.addEventListener("input", run);
    b.addEventListener("input", run);
    run();
  } catch (e) {
    showError(out, e);
  }
}

/* ========================================================================
   3) Lua via Wasmoon (Lua-Laufzeit in WebAssembly)
   ===================================================================== */
let luaFactory = null;
async function initLua() {
  const out = $("#lua-out");
  if (!out || out.dataset.ready) return;
  out.dataset.ready = "1";
  const runBtn = $("#lua-run");
  const code = $("#lua-code");
  runBtn.addEventListener("click", async () => {
    out.innerHTML = '<span class="loader"><span class="spinner"></span>Lua-Laufzeit wird geladen…</span>';
    try {
      const mod = await loadESM("https://cdn.jsdelivr.net/npm/wasmoon@1.16.0/+esm");
      luaFactory = luaFactory || new mod.LuaFactory();
      const lua = await luaFactory.createEngine();
      let buffer = "";
      lua.global.set("print", (...a) => { buffer += a.join("\t") + "\n"; });
      const ret = await lua.doString(code.value);
      lua.global.close();
      out.textContent = (buffer || "") + (ret !== undefined ? "→ " + ret : "");
      if (!out.textContent.trim()) out.textContent = "(kein Output)";
    } catch (e) {
      showError(out, e);
    }
  });
}

/* ========================================================================
   4) Markdown -> HTML (marked.js) + Syntax-Highlighting (highlight.js)
   Lädt die Datei content/markdown-demo.md per fetch().
   ===================================================================== */
async function initMarkdown() {
  const target = $("#md-output");
  if (!target || target.dataset.ready) return;
  target.dataset.ready = "1";
  try {
    target.innerHTML = '<span class="loader"><span class="spinner"></span>Lade content/markdown-demo.md …</span>';
    await loadScript("https://cdn.jsdelivr.net/npm/marked@12.0.2/marked.min.js");
    loadCSS("https://cdn.jsdelivr.net/npm/highlight.js@11.9.0/styles/github-dark.min.css");
    await loadScript("https://cdn.jsdelivr.net/npm/highlight.js@11.9.0/lib/common.min.js");
    const res = await fetch("content/markdown-demo.md");
    if (!res.ok) throw new Error("markdown-demo.md nicht gefunden (HTTP " + res.status + ")");
    const text = await res.text();
    target.innerHTML = window.marked.parse(text);
    target.classList.add("md");
    if (window.hljs) target.querySelectorAll("pre code").forEach((b) => window.hljs.highlightElement(b));
  } catch (e) {
    showError(target, e);
  }
}

/* ========================================================================
   5) Mathematik – KaTeX rendert LaTeX-Formeln
   ===================================================================== */
async function initMath() {
  const out = $("#math-out");
  if (!out || out.dataset.ready) return;
  out.dataset.ready = "1";
  const input = $("#math-input");
  try {
    loadCSS("https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css");
    await loadScript("https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.js");
    const render = () => {
      try {
        window.katex.render(input.value, out, { throwOnError: false, displayMode: true });
      } catch (e) { out.textContent = e.message; }
    };
    input.addEventListener("input", render);
    render();
  } catch (e) {
    showError(out, e);
  }
}

/* ========================================================================
   6) Diagramme – Chart.js
   ===================================================================== */
async function initChart() {
  const canvas = $("#chart-canvas");
  if (!canvas || canvas.dataset.ready) return;
  canvas.dataset.ready = "1";
  const btn = $("#chart-refresh");
  try {
    await loadScript("https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js");
    const rnd = () => Array.from({ length: 7 }, () => Math.round(Math.random() * 100));
    const chart = new window.Chart(canvas, {
      type: "bar",
      data: {
        labels: ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"],
        datasets: [
          { label: "Besuche", data: rnd(), backgroundColor: "#7c3aed" },
          { label: "Conversions", data: rnd(), backgroundColor: "#10b9b5" },
        ],
      },
      options: { responsive: true, plugins: { legend: { labels: { color: "#e8ecff" } } },
        scales: { x: { ticks: { color: "#9aa3cf" } }, y: { ticks: { color: "#9aa3cf" } } } },
    });
    btn.addEventListener("click", () => {
      chart.data.datasets.forEach((d) => (d.data = rnd()));
      chart.update();
    });
  } catch (e) {
    showError($("#chart-out"), e);
  }
}

/* ========================================================================
   7) 3D – Three.js (WebGL) rotierender Würfel
   ===================================================================== */
async function initThree() {
  const mount = $("#three-mount");
  if (!mount || mount.dataset.ready) return;
  mount.dataset.ready = "1";
  try {
    const THREE = await loadESM("https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js");
    const w = mount.clientWidth, h = 280;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, w / h, 0.1, 100);
    camera.position.z = 3;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    mount.innerHTML = "";
    mount.appendChild(renderer.domElement);
    const geo = new THREE.IcosahedronGeometry(1, 0);
    const mat = new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.3, metalness: 0.4, flatShading: true });
    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);
    const wire = new THREE.LineSegments(new THREE.WireframeGeometry(geo), new THREE.LineBasicMaterial({ color: 0x10b9b5 }));
    mesh.add(wire);
    const l1 = new THREE.DirectionalLight(0xffffff, 2); l1.position.set(3, 3, 5); scene.add(l1);
    scene.add(new THREE.AmbientLight(0x404060, 2));
    (function animate() {
      requestAnimationFrame(animate);
      mesh.rotation.x += 0.006;
      mesh.rotation.y += 0.009;
      renderer.render(scene, camera);
    })();
  } catch (e) {
    showError($("#three-out"), e);
  }
}

/* ========================================================================
   8) Web Audio API – Synthesizer-Ton (nativ)
   ===================================================================== */
function initAudio() {
  const out = $("#audio-out");
  if (!out || out.dataset.ready) return;
  out.dataset.ready = "1";
  const freq = $("#audio-freq");
  const wave = $("#audio-wave");
  const play = $("#audio-play");
  let actx, osc, gain, playing = false;
  play.addEventListener("click", () => {
    if (!playing) {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      osc = actx.createOscillator();
      gain = actx.createGain();
      gain.gain.value = 0.12;
      osc.type = wave.value;
      osc.frequency.value = +freq.value;
      osc.connect(gain).connect(actx.destination);
      osc.start();
      playing = true;
      play.textContent = "⏹ Stop";
    } else {
      osc.stop();
      playing = false;
      play.textContent = "▶ Ton abspielen";
    }
    out.textContent = `${wave.value}-Welle bei ${freq.value} Hz`;
  });
  freq.addEventListener("input", () => { if (osc) osc.frequency.value = +freq.value; out.textContent = `${wave.value}-Welle bei ${freq.value} Hz`; });
  wave.addEventListener("change", () => { if (osc) osc.type = wave.value; });
  out.textContent = "Bereit – Lautstärke moderat halten 🔊";
}

/* ========================================================================
   9) Eingaben: Maus / Touch / Stift / Tastatur
   Pointer Events vereinheitlichen Maus, Finger und Stift in EINER API.
   ===================================================================== */
function initInput() {
  const pad = $("#input-pad");
  if (!pad || pad.dataset.ready) return;
  pad.dataset.ready = "1";
  const ctx = pad.getContext("2d");
  const info = $("#input-info");
  const keyInfo = $("#input-key");
  const pointers = new Map();

  function rel(e) {
    const r = pad.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (pad.width / r.width), y: (e.clientY - r.top) * (pad.height / r.height) };
  }
  function draw() {
    ctx.fillStyle = "#0a0c18";
    ctx.fillRect(0, 0, pad.width, pad.height);
    pointers.forEach((p) => {
      const radius = 12 + (p.pressure || 0.5) * 34;
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = p.type === "touch" ? "#10b9b5" : p.type === "pen" ? "#f59e0b" : "#7c3aed";
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    });
    if (pointers.size === 0) {
      ctx.fillStyle = "#9aa3cf";
      ctx.font = "14px system-ui";
      ctx.textAlign = "center";
      ctx.fillText("Mit Maus, Finger oder Stift bewegen/tippen · Mehrfinger-Touch wird unterstützt", pad.width / 2, pad.height / 2);
    }
  }
  function update(e) {
    const { x, y } = rel(e);
    pointers.set(e.pointerId, { x, y, type: e.pointerType, pressure: e.pressure });
    info.textContent =
      `Zeiger-Typ: ${e.pointerType}  ·  Position: ${x.toFixed(0)},${y.toFixed(0)}  ·  ` +
      `aktive Zeiger: ${pointers.size}  ·  Druck: ${e.pressure.toFixed(2)}  ·  Maustasten-Bitmaske: ${e.buttons}`;
    draw();
  }
  pad.addEventListener("pointerdown", (e) => { pad.setPointerCapture(e.pointerId); update(e); });
  pad.addEventListener("pointermove", update);
  pad.addEventListener("pointerup", (e) => { pointers.delete(e.pointerId); draw(); });
  pad.addEventListener("pointercancel", (e) => { pointers.delete(e.pointerId); draw(); });
  pad.addEventListener("pointerleave", (e) => { pointers.delete(e.pointerId); draw(); });
  pad.addEventListener("contextmenu", (e) => e.preventDefault());

  window.addEventListener("keydown", (e) => {
    const mods = [e.ctrlKey && "Ctrl", e.shiftKey && "Shift", e.altKey && "Alt", e.metaKey && "Meta"].filter(Boolean).join("+");
    keyInfo.textContent = `Letzte Taste: "${e.key}"  ·  code: ${e.code}` + (mods ? `  ·  Modifier: ${mods}` : "");
  });
  draw();
}

/* ========================================================================
   10) Sprachausgabe – Web Speech API (Text-to-Speech, nativ)
   ===================================================================== */
function initSpeech() {
  const out = $("#speech-out");
  if (!out || out.dataset.ready) return;
  out.dataset.ready = "1";
  const btn = $("#speech-btn");
  const text = $("#speech-text");
  const voiceSel = $("#speech-voice");
  if (!("speechSynthesis" in window)) {
    out.textContent = "Web Speech (Sprachausgabe) wird von diesem Browser nicht unterstützt.";
    btn.disabled = true;
    return;
  }
  function fill() {
    const voices = speechSynthesis.getVoices();
    voiceSel.innerHTML = "";
    voices.forEach((v, i) => {
      const o = document.createElement("option");
      o.value = i;
      o.textContent = `${v.name} (${v.lang})`;
      voiceSel.appendChild(o);
    });
    const de = voices.findIndex((v) => /^de/i.test(v.lang));
    if (de >= 0) voiceSel.value = de;
    out.textContent = voices.length ? `${voices.length} Stimmen verfügbar – Text eingeben und „Vorlesen“.` : "Lade Stimmen…";
  }
  fill();
  speechSynthesis.onvoiceschanged = fill;
  btn.addEventListener("click", () => {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.value);
    const v = speechSynthesis.getVoices()[+voiceSel.value];
    if (v) { u.voice = v; u.lang = v.lang; }
    u.onstart = () => (out.textContent = "🔊 spricht…");
    u.onend = () => (out.textContent = "fertig ✓");
    speechSynthesis.speak(u);
  });
}

/* ========================================================================
   11) Live-API – fetch() gegen die echte GitHub-REST-API
   Zeigt Live-Daten zu genau diesem Repository.
   ===================================================================== */
async function initApi() {
  const out = $("#api-out");
  if (!out || out.dataset.ready) return;
  out.dataset.ready = "1";
  const btn = $("#api-btn");
  const repoInput = $("#api-repo");
  async function query() {
    const repo = (repoInput.value || "torvalds/linux").trim().replace(/^https?:\/\/github\.com\//, "");
    out.innerHTML = '<span class="loader"><span class="spinner"></span>Frage die GitHub-API ab…</span>';
    try {
      const res = await fetch("https://api.github.com/repos/" + repo);
      if (res.status === 404) throw new Error('Repository "' + repo + '" nicht gefunden (oder privat).');
      if (!res.ok) throw new Error("HTTP " + res.status + " – evtl. API-Limit erreicht");
      const d = await res.json();
      out.textContent =
        `Repository : ${d.full_name}\n` +
        `Beschreibung: ${d.description || "—"}\n` +
        `⭐ Sterne: ${d.stargazers_count}   🍴 Forks: ${d.forks_count}   👁 Watcher: ${d.watchers_count}\n` +
        `Hauptsprache: ${d.language || "—"}   ·   Default-Branch: ${d.default_branch}\n` +
        `Zuletzt aktualisiert: ${new Date(d.updated_at).toLocaleString("de-DE")}\n\n` +
        `→ Diese Daten kamen gerade live per fetch() aus dem Netz.`;
    } catch (e) {
      showError(out, e);
    }
  }
  btn.addEventListener("click", query);
  repoInput.addEventListener("keydown", (e) => { if (e.key === "Enter") query(); });
}

/* ========================================================================
   12) Browser-Datenbank – localStorage (bleibt über Neuladen erhalten)
   ===================================================================== */
function initStorage() {
  const list = $("#store-list");
  if (!list || list.dataset.ready) return;
  list.dataset.ready = "1";
  const input = $("#store-input");
  const addBtn = $("#store-add");
  const clearBtn = $("#store-clear");
  const out = $("#store-out");
  const KEY = "showcase.notes";
  const esc = (s) => s.replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" }[c]));
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } };
  const write = (a) => localStorage.setItem(KEY, JSON.stringify(a));

  function render() {
    const items = read();
    list.innerHTML = items.length ? "" : '<li style="color:#9aa3cf;list-style:none">Noch nichts gespeichert.</li>';
    items.forEach((t, i) => {
      const li = document.createElement("li");
      li.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;margin:4px 0";
      li.innerHTML = `<span>${esc(t)}</span>`;
      const x = document.createElement("button");
      x.textContent = "✕";
      x.className = "btn ghost";
      x.style.cssText = "padding:2px 9px";
      x.onclick = () => { const a = read(); a.splice(i, 1); write(a); render(); };
      li.appendChild(x);
      list.appendChild(li);
    });
    out.textContent = `${items.length} Einträge dauerhaft gespeichert – lade die Seite neu, sie bleiben erhalten.`;
  }
  addBtn.onclick = () => { const v = input.value.trim(); if (!v) return; const a = read(); a.push(v); write(a); input.value = ""; render(); };
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") addBtn.click(); });
  clearBtn.onclick = () => { localStorage.removeItem(KEY); render(); };
  render();
}

/* ========================================================================
   13) Verlinkung & Teilen – Links, Clipboard-API, Web Share API
   ===================================================================== */
function initLinks() {
  const out = $("#links-out");
  if (!out || out.dataset.ready) return;
  out.dataset.ready = "1";
  const copyBtn = $("#links-copy");
  const shareBtn = $("#links-share");
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      out.textContent = "✓ Aktuelle URL in die Zwischenablage kopiert:\n" + location.href;
    } catch (e) {
      out.textContent = "Clipboard-API nicht verfügbar (braucht HTTPS): " + e.message;
    }
  });
  if (navigator.share) {
    shareBtn.addEventListener("click", async () => {
      try {
        await navigator.share({ title: "HTML-Showcase", text: "Schau dir diese Demo an:", url: location.href });
        out.textContent = "Teilen-Dialog wurde geöffnet.";
      } catch { out.textContent = "Teilen abgebrochen."; }
    });
  } else {
    shareBtn.disabled = true;
    shareBtn.title = "Web Share API v.a. auf Mobilgeräten verfügbar";
    out.textContent = "Tipp: „URL kopieren“ funktioniert überall, „Teilen“ vor allem auf Mobilgeräten.";
  }
}

/* ========================================================================
   14) Web Components – eigenes <rating-stars>-Element mit Shadow DOM
   ===================================================================== */
function initWebComponent() {
  const host = $("#wc-host");
  if (!host || host.dataset.ready) return;
  host.dataset.ready = "1";
  if (!customElements.get("rating-stars")) {
    customElements.define(
      "rating-stars",
      class extends HTMLElement {
        constructor() {
          super();
          this.attachShadow({ mode: "open" });
          this._v = +(this.getAttribute("value") || 0);
        }
        connectedCallback() { this.render(); }
        render() {
          const max = 5;
          this.shadowRoot.innerHTML =
            `<style>.s{font-size:30px;cursor:pointer;color:#3a3f63;transition:color .12s}.s.on{color:#f59e0b}</style>` +
            Array.from({ length: max }, (_, i) => `<span class="s ${i < this._v ? "on" : ""}" data-i="${i + 1}">★</span>`).join("");
          this.shadowRoot.querySelectorAll(".s").forEach((el) => {
            el.onclick = () => {
              this._v = +el.dataset.i;
              this.setAttribute("value", this._v);
              this.render();
              this.dispatchEvent(new CustomEvent("rate", { detail: this._v, bubbles: true }));
            };
          });
        }
      }
    );
  }
  const out = $("#wc-out");
  host.addEventListener("rate", (e) => {
    out.textContent = `Bewertung: ${e.detail} / 5  ·  ausgelöst von einem selbstdefinierten <rating-stars>-Element (Shadow DOM).`;
  });
  out.textContent = "Klicke die Sterne – sie stecken in einem eigenen HTML-Element.";
}

/* ========================================================================
   Lazy-Loader: Demos erst beim Scrollen initialisieren
   ===================================================================== */
const initializers = {
  "sec-input": initInput,
  "sec-speech": initSpeech,
  "sec-api": initApi,
  "sec-storage": initStorage,
  "sec-links": initLinks,
  "sec-webcomponent": initWebComponent,
  "sec-js": initJS,
  "sec-wasm": initWasm,
  "sec-lua": initLua,
  "sec-markdown": initMarkdown,
  "sec-math": initMath,
  "sec-chart": initChart,
  "sec-three": initThree,
  "sec-audio": initAudio,
};

const io = new IntersectionObserver(
  (entries, obs) => {
    entries.forEach((e) => {
      if (e.isIntersecting && initializers[e.target.id]) {
        initializers[e.target.id]();
        obs.unobserve(e.target);
      }
    });
  },
  { rootMargin: "120px" }
);

Object.keys(initializers).forEach((id) => {
  const el = document.getElementById(id);
  if (el) io.observe(el);
});

// Python (PyScript) meldet sich selbst, sobald die Laufzeit bereit ist –
// siehe das <script type="py"> in index.html.
