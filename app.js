/* app.js — the file-explorer engine. You shouldn't need to edit this.
   All content lives in content.js. */
(function () {
  "use strict";

  // ---------- Icons (inline SVG) ----------
  const ICONS = {
    folder: `<svg viewBox="0 0 32 32"><path d="M2 7h11l3 3h14v17H2z" fill="#e8b93c" stroke="#7a5a10"/><path d="M2 12h28v15H2z" fill="#f7d36b" stroke="#7a5a10"/></svg>`,
    file: `<svg viewBox="0 0 32 32"><path d="M6 2h14l6 6v22H6z" fill="#fff" stroke="#555"/><path d="M20 2v6h6" fill="#ddd" stroke="#555"/><path d="M10 13h12M10 17h12M10 21h12M10 25h8" stroke="#6a8cc7" stroke-width="1.5"/></svg>`,
    link: `<svg viewBox="0 0 32 32"><circle cx="16" cy="15" r="12" fill="#5fa8e8" stroke="#1d4f86"/><path d="M4 15h24M16 3c-6 6-6 18 0 24M16 3c6 6 6 18 0 24" fill="none" stroke="#1d4f86"/><rect x="2" y="20" width="11" height="11" fill="#fff" stroke="#333"/><path d="M5 28l5-5M6.5 23H10v3.5" fill="none" stroke="#1d4f86" stroke-width="1.6"/></svg>`,
    image: `<svg viewBox="0 0 32 32"><rect x="3" y="5" width="26" height="22" fill="#fff" stroke="#555"/><rect x="6" y="8" width="20" height="16" fill="#9fd3f5"/><circle cx="21" cy="12" r="2.5" fill="#ffd84a"/><path d="M6 24l7-8 5 5 3-3 5 6z" fill="#4c9a4c"/></svg>`,
    computer: `<svg viewBox="0 0 32 32"><rect x="4" y="4" width="24" height="17" fill="#c0c0c0" stroke="#333"/><rect x="7" y="7" width="18" height="11" fill="#1e6aa8"/><path d="M10 21h12l2 5H8z" fill="#c0c0c0" stroke="#333"/></svg>`,
  };

  // ---------- Build file tree ----------
  const kindOf = (n) => (n.children ? "folder" : n.url ? "link" : n.src ? "image" : "file");
  const root = { name: SITE.name || "My Computer", children: SITE.files || [], path: [], kind: "root" };
  (function index(node) {
    (node.children || []).forEach((c) => {
      c.parent = node;
      c.path = node.path.concat(c.name);
      c.kind = kindOf(c);
      if (c.children) index(c);
    });
  })(root);

  const iconFor = (n, big) =>
    n.icon ? `<span class="emoji">${n.icon}</span>` : ICONS[n.kind === "root" ? "computer" : n.kind];

  const hrefFor = (n) => "#/" + n.path.map(encodeURIComponent).join("/");
  function find(path) {
    let node = root;
    for (const seg of path) {
      const next = (node.children || []).find((c) => c.name.toLowerCase() === seg.toLowerCase());
      if (!next) return null;
      node = next;
    }
    return node;
  }
  function parseHash() {
    const h = location.hash.replace(/^#\/?/, "");
    if (!h) return [];
    return h.split("/").filter(Boolean).map((s) => { try { return decodeURIComponent(s); } catch { return s; } });
  }

  // ---------- Tiny Markdown renderer ----------
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  function dedent(s) {
    const lines = String(s).replace(/\t/g, "  ").split("\n");
    while (lines.length && !lines[0].trim()) lines.shift();
    while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
    const ind = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
    return lines.map((l) => l.slice(ind)).join("\n");
  }
  function inline(s) {
    const stash = [];
    s = s.replace(/`([^`]+)`/g, (_, c) => { stash.push(`<code>${esc(c)}</code>`); return `\u0000${stash.length - 1}\u0000`; });
    s = esc(s);
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '<img alt="$1" src="$2">');
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, t, u) => {
      const ext = /^https?:|^mailto:/i.test(u);
      return `<a href="${u}"${ext ? ' target="_blank" rel="noopener"' : ""}>${t}</a>`;
    });
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/(^|[^*\w])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
    s = s.replace(/~~([^~]+)~~/g, "<del>$1</del>");
    return s.replace(/\u0000(\d+)\u0000/g, (_, i) => stash[i]);
  }
  function markdown(src) {
    const lines = dedent(src).split("\n");
    let out = "", para = [], i = 0;
    const flush = () => { if (para.length) { out += `<p>${inline(para.join(" "))}</p>`; para = []; } };
    while (i < lines.length) {
      const l = lines[i];
      let m;
      if (/^```/.test(l)) {
        flush(); const code = []; i++;
        while (i < lines.length && !/^```/.test(lines[i])) code.push(lines[i++]);
        out += `<pre><code>${esc(code.join("\n"))}</code></pre>`; i++; continue;
      }
      if ((m = l.match(/^(#{1,6})\s+(.*)$/))) { flush(); out += `<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`; i++; continue; }
      if (/^\s*(-{3,}|\*{3,})\s*$/.test(l)) { flush(); out += "<hr>"; i++; continue; }
      if (/^>\s?/.test(l)) {
        flush(); const q = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) q.push(lines[i++].replace(/^>\s?/, ""));
        out += `<blockquote>${markdown(q.join("\n"))}</blockquote>`; continue;
      }
      const ul = /^\s*[-*+]\s+/, ol = /^\s*\d+[.)]\s+/;
      if (ul.test(l) || ol.test(l)) {
        flush(); const re = ul.test(l) ? ul : ol, tag = re === ul ? "ul" : "ol", items = [];
        while (i < lines.length && re.test(lines[i])) {
          let item = lines[i++].replace(re, "");
          while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !ul.test(lines[i]) && !ol.test(lines[i])) item += " " + lines[i++].trim();
          const box = item.match(/^\[( |x)\]\s+/i);
          if (box) item = `<input type="checkbox" disabled${box[1] !== " " ? " checked" : ""}> ` + inline(item.slice(box[0].length));
          else item = inline(item);
          items.push(`<li>${item}</li>`);
        }
        out += `<${tag}>${items.join("")}</${tag}>`; continue;
      }
      if (!l.trim()) { flush(); i++; continue; }
      para.push(l.trim()); i++;
    }
    flush();
    return out;
  }

  // ---------- Helpers ----------
  const $ = (id) => document.getElementById(id);
  const isTouch = matchMedia("(hover: none)").matches;
  const isNarrow = () => innerWidth < 700;
  const typeName = (n) => ({ folder: "File Folder", file: "Text Document", link: "Internet Shortcut", image: "Image" }[n.kind]);
  const sizeOf = (n) => n.kind === "file" ? Math.max(1, Math.ceil(new Blob([n.content || ""]).size / 1024)) + " KB" : "";

  // ---------- Explorer state ----------
  let current = root;
  let view = localStorage.getItem("fx-view") || "icons";
  let selected = null;
  const expanded = new Set([""]);

  function renderTree() {
    const key = (n) => n.path.join("/");
    const build = (n, depth) => {
      const kids = (n.children || []).filter((c) => c.children);
      const open = expanded.has(key(n));
      const active = n === current ? " active" : "";
      let h = `<div class="tnode${active}" style="padding-left:${depth * 14 + 4}px" data-path="${esc(key(n))}">` +
        `<span class="twist">${kids.length ? (open ? "−" : "+") : ""}</span>` +
        `<span class="ticon">${iconFor(n)}</span><span class="tlabel">${esc(n.name)}</span></div>`;
      if (open) kids.forEach((k) => (h += build(k, depth + 1)));
      return h;
    };
    $("tree").innerHTML = build(root, 0);
  }

  function renderPane() {
    const items = current.children || [];
    const pane = $("pane");
    pane.className = "pane " + view;
    if (view === "details") {
      pane.innerHTML = `<div class="drow dhead"><span>Name</span><span>Size</span><span>Type</span><span>Modified</span></div>` +
        items.map((n, i) => `<div class="item drow" data-i="${i}" tabindex="-1"><span class="dname"><span class="sicon">${iconFor(n)}</span>${esc(n.name)}</span><span>${sizeOf(n)}</span><span>${typeName(n)}</span><span>${esc(n.date || "")}</span></div>`).join("");
    } else {
      pane.innerHTML = items.map((n, i) => `<div class="item icon" data-i="${i}" tabindex="-1"><span class="bicon">${iconFor(n)}</span><span class="label">${esc(n.name)}</span></div>`).join("");
    }
    if (!items.length) pane.innerHTML = `<p class="empty">This folder is empty.</p>`;
    $("status-left").textContent = `${items.length} object${items.length === 1 ? "" : "s"}`;
    $("status-right").textContent = current === root ? SITE.name : current.name;
    $("btn-view").textContent = view === "icons" ? "☷ Details" : "▦ Icons";
    selected = null;
  }

  function renderChrome() {
    $("ex-title").textContent = current === root ? SITE.name : current.name;
    $("ex-icon").innerHTML = iconFor(current);
    const crumbs = [root].concat(current.path.map((_, i) => find(current.path.slice(0, i + 1))));
    $("address").innerHTML = `<span class="aicon">${iconFor(current)}</span>` + crumbs
      .map((n) => `<a href="${n === root ? "#/" : hrefFor(n)}">${esc(n === root ? SITE.name : n.name)}</a>`)
      .join(`<span class="asep">›</span>`);
    $("btn-up").disabled = current === root;
    document.title = current === root ? SITE.name : `${current.name} — ${SITE.name}`;
  }

  function showFolder(node) {
    current = node;
    for (let n = node; n; n = n.parent) expanded.add(n.path.join("/"));
    renderTree(); renderPane(); renderChrome();
  }

  function select(el) {
    $("pane").querySelectorAll(".item.sel").forEach((e) => e.classList.remove("sel"));
    if (el) { el.classList.add("sel"); el.focus({ preventScroll: true }); el.scrollIntoView({ block: "nearest" }); }
    selected = el;
  }

  function open(n) {
    if (n.kind === "link") return window.open(n.url, "_blank", "noopener");
    location.hash = hrefFor(n).slice(1);
  }

  // ---------- Windows (opened files) ----------
  const wins = new Map(); // key -> {el, node}
  let z = 10, cascade = 0;

  function focusWin(el) {
    document.querySelectorAll(".window.focused").forEach((w) => w.classList.remove("focused"));
    el.classList.add("focused");
    el.style.zIndex = ++z;
    renderTasks();
  }

  function openWindow(n) {
    const key = n.path.join("/");
    if (wins.has(key)) return focusWin(wins.get(key).el);
    const el = document.createElement("section");
    el.className = "window doc";
    const body = n.kind === "image"
      ? `<div class="imgview"><img src="${esc(n.src)}" alt="${esc(n.name)}"></div>`
      : `<article class="md">${markdown(n.content || "")}</article>`;
    el.innerHTML = `<header class="titlebar"><span class="title"><span class="ticon">${iconFor(n)}</span>${esc(n.name)}${n.kind === "file" ? " - Notepad" : ""}</span>
      <span class="tbuttons"><button class="tb close" aria-label="Close">✕</button></span></header>
      <div class="menubar"><span>File</span><span>Edit</span><span>View</span><span>Help</span></div>
      <div class="docbody">${body}</div>`;
    if (!isNarrow()) {
      const off = (cascade++ % 6) * 28;
      el.style.left = Math.max(10, Math.min(innerWidth - 580, innerWidth / 2 - 180 + off)) + "px";
      el.style.top = 70 + off + "px";
    }
    $("windows").appendChild(el);
    wins.set(key, { el, node: n });
    el.addEventListener("pointerdown", () => focusWin(el));
    el.querySelector(".close").addEventListener("click", (e) => { e.stopPropagation(); closeWindow(key); });
    makeDraggable(el);
    focusWin(el);
  }

  function closeWindow(key) {
    const w = wins.get(key);
    if (!w) return;
    w.el.remove();
    wins.delete(key);
    if (parseHash().join("/").toLowerCase() === key.toLowerCase()) {
      history.replaceState(null, "", current === root ? "#/" : hrefFor(current));
      document.title = current === root ? SITE.name : `${current.name} — ${SITE.name}`;
    }
    const rest = [...wins.values()].sort((a, b) => b.el.style.zIndex - a.el.style.zIndex);
    focusWin(rest.length ? rest[0].el : $("explorer"));
  }

  function makeDraggable(el) {
    const bar = el.querySelector(".titlebar");
    bar.addEventListener("pointerdown", (e) => {
      if (isNarrow() || e.target.closest("button")) return;
      const r = el.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
      bar.setPointerCapture(e.pointerId);
      const move = (ev) => {
        el.style.left = Math.max(-r.width + 80, Math.min(innerWidth - 80, ev.clientX - dx)) + "px";
        el.style.top = Math.max(0, Math.min(innerHeight - 70, ev.clientY - dy)) + "px";
      };
      const up = () => { bar.removeEventListener("pointermove", move); bar.removeEventListener("pointerup", up); };
      bar.addEventListener("pointermove", move);
      bar.addEventListener("pointerup", up);
    });
  }

  function renderTasks() {
    const ex = $("explorer");
    const btn = (label, icon, el, key) =>
      `<button class="task${el.classList.contains("focused") ? " on" : ""}" data-key="${esc(key)}"><span class="ticon">${icon}</span><span>${esc(label)}</span></button>`;
    $("tasks").innerHTML = btn(current === root ? SITE.name : current.name, iconFor(current), ex, "") +
      [...wins.entries()].map(([k, w]) => btn(w.node.name, iconFor(w.node), w.el, k)).join("");
  }

  // ---------- Router ----------
  function route() {
    const path = parseHash();
    const node = find(path) || root;
    if (node.kind === "folder" || node === root) {
      showFolder(node);
      focusWin($("explorer"));
    } else {
      if (node.parent !== current) showFolder(node.parent);
      openWindow(node);
      document.title = `${node.name} — ${SITE.name}`;
    }
  }

  // ---------- Events ----------
  $("tree").addEventListener("click", (e) => {
    const t = e.target.closest(".tnode");
    if (!t) return;
    const node = t.dataset.path ? find(t.dataset.path.split("/")) : root;
    if (e.target.classList.contains("twist")) {
      const k = t.dataset.path;
      expanded.has(k) ? expanded.delete(k) : expanded.add(k);
      return renderTree();
    }
    location.hash = node === root ? "/" : hrefFor(node).slice(1);
  });

  const pane = $("pane");
  pane.addEventListener("click", (e) => {
    const it = e.target.closest(".item");
    if (!it) return select(null);
    if (isTouch) return open(current.children[it.dataset.i]);
    select(it);
  });
  pane.addEventListener("dblclick", (e) => {
    const it = e.target.closest(".item");
    if (it) open(current.children[it.dataset.i]);
  });
  pane.addEventListener("keydown", (e) => {
    const items = [...pane.querySelectorAll(".item")];
    if (!items.length) return;
    let idx = selected ? items.indexOf(selected) : -1;
    const cols = view === "icons" ? Math.max(1, Math.floor(pane.clientWidth / items[0].offsetWidth)) : 1;
    const moves = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols };
    if (e.key in moves) { e.preventDefault(); select(items[Math.max(0, Math.min(items.length - 1, idx + moves[e.key]))]); }
    else if (e.key === "Enter" && selected) open(current.children[selected.dataset.i]);
    else if (e.key === "Backspace" && current !== root) $("btn-up").click();
  });

  $("btn-back").onclick = () => history.back();
  $("btn-fwd").onclick = () => history.forward();
  $("btn-up").onclick = () => { if (current.parent) location.hash = current.parent === root ? "/" : hrefFor(current.parent).slice(1); };
  $("btn-home-tb").onclick = $("start").onclick = () => (location.hash = "/");
  $("btn-view").onclick = () => { view = view === "icons" ? "details" : "icons"; localStorage.setItem("fx-view", view); renderPane(); };
  $("explorer").addEventListener("pointerdown", () => focusWin($("explorer")));
  $("tasks").addEventListener("click", (e) => {
    const b = e.target.closest(".task");
    if (!b) return;
    const w = b.dataset.key ? wins.get(b.dataset.key) : null;
    focusWin(w ? w.el : $("explorer"));
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      const top = [...wins.entries()].sort((a, b) => b[1].el.style.zIndex - a[1].el.style.zIndex)[0];
      if (top) closeWindow(top[0]);
    }
  });

  // Clock
  const tick = () => ($("clock").textContent = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }));
  tick(); setInterval(tick, 10000);

  // ---------- Boot ----------
  $("start-name").textContent = SITE.name;
  window.addEventListener("hashchange", route);
  makeDraggable($("explorer"));
  if (!location.hash && SITE.startup && find(SITE.startup.split("/"))) {
    showFolder(root);
    history.replaceState(null, "", "#/");
    history.pushState(null, "", hrefFor(find(SITE.startup.split("/"))));
  }
  route();
})();
