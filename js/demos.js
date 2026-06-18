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
   Lazy-Loader: Demos erst beim Scrollen initialisieren
   ===================================================================== */
const initializers = {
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
