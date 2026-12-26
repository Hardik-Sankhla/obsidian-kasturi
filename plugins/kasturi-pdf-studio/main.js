"use strict";

// src/main.js
(function() {
  const obsidian = require("obsidian");
  const { Setting, Notice } = obsidian;
  const DEFAULT_SETTINGS = {
    color: "#f5e0dc",
    opacity: 0.45,
    paperMode: "default",
    autoOpenDrawer: false,
    recentColors: ["#f5e0dc", "#ffe066", "#8ce99a"]
  };
  const PALETTE = [
    // Row 1: Calibrated Kasturi & study primaries
    { name: "Kasturi Rosewater", hex: "#f5e0dc" },
    { name: "Warm Canary", hex: "#ffe066" },
    { name: "Mint Sage", hex: "#8ce99a" },
    { name: "Sky Mist", hex: "#74c0fc" },
    { name: "Soft Lavender", hex: "#b197fc" },
    // Row 2: Classic rich & warm accents
    { name: "Sunset Peach", hex: "#ffa94d" },
    { name: "Coral Blush", hex: "#ff8787" },
    { name: "Emerald", hex: "#0bb57d" },
    { name: "Electric Blue", hex: "#2f7cf6" },
    { name: "Royal Purple", hex: "#8e44ec" },
    // Row 3: Soft warm & botanical pastels
    { name: "Buttercream", hex: "#fef08a" },
    { name: "Soft Peach", hex: "#fed7aa" },
    { name: "Rose Quartz", hex: "#fbcfe8" },
    { name: "Mint Frost", hex: "#bbf7d0" },
    { name: "Sage Leaf", hex: "#a7f3d0" },
    // Row 4: Cool & luminous pastels
    { name: "Seafoam", hex: "#99f6e4" },
    { name: "Ice Sky", hex: "#bae6fd" },
    { name: "Periwinkle", hex: "#c7d2fe" },
    { name: "Lilac Mist", hex: "#f5d0fe" },
    { name: "Classic Gold", hex: "#ffd000" }
  ];
  const SVG_NS = "http://www.w3.org/2000/svg";
  const ICON_SHAPES = {
    cursor: [["path", { d: "M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z" }]],
    highlighter: [
      ["path", { d: "m9 11-6 6v3h9l3-3" }],
      ["path", { d: "m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4" }]
    ],
    underline: [
      ["path", { d: "M6 4v6a6 6 0 0 0 12 0V4" }],
      ["line", { x1: "4", x2: "20", y1: "20", y2: "20" }]
    ],
    note: [
      ["path", { d: "M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8Z" }],
      ["path", { d: "M15 3v4a2 2 0 0 0 2 2h4" }]
    ],
    eraser: [
      ["path", { d: "m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21" }],
      ["path", { d: "M22 21H7" }],
      ["path", { d: "m5 11 9 9" }]
    ],
    undo: [
      ["path", { d: "M9 14 4 9l5-5" }],
      ["path", { d: "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11" }]
    ],
    redo: [
      ["path", { d: "m15 14 5-5-5-5" }],
      ["path", { d: "M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13" }]
    ],
    quote: [
      ["path", { d: "M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z" }],
      ["path", { d: "M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z" }]
    ],
    callout: [
      ["path", { d: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" }],
      ["path", { d: "M8 12a2 2 0 0 0 2-2V8H8" }],
      ["path", { d: "M14 12a2 2 0 0 0 2-2V8h-2" }]
    ],
    trash: [
      ["path", { d: "M3 6h18" }],
      ["path", { d: "M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" }],
      ["path", { d: "M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" }]
    ],
    exportFile: [
      ["path", { d: "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" }],
      ["path", { d: "M14 2v4a2 2 0 0 0 2 2h4" }],
      ["path", { d: "M12 18v-6" }],
      ["path", { d: "m9 15 3 3 3-3" }]
    ],
    pencil: [
      ["path", { d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" }],
      ["path", { d: "m15 5 4 4" }]
    ],
    close: [
      ["path", { d: "M18 6 6 18" }],
      ["path", { d: "m6 6 12 12" }]
    ],
    chevronLeft: [["path", { d: "m15 18-6-6 6-6" }]],
    chevronRight: [["path", { d: "m9 18 6-6-6-6" }]]
  };
  const ANNOTATING_MODES = ["highlight", "underline", "note"];
  const SAVE_DEBOUNCE_MS = 300;
  const MAX_HISTORY = 200;
  const CACHE_TTL_MS = 6e4;
  function createIconEl(name, size = 16) {
    const svg = activeDocument.createElementNS(SVG_NS, "svg");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    for (const [shape, attrs] of ICON_SHAPES[name] || []) {
      const node = activeDocument.createElementNS(SVG_NS, shape);
      for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
      svg.appendChild(node);
    }
    return svg;
  }
  function uid() {
    if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
    return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
  }
  function clone(v) {
    return JSON.parse(JSON.stringify(v));
  }
  function round5(v) {
    return Math.round(Math.min(1, Math.max(0, v)) * 1e5) / 1e5;
  }
  function colorName(hex) {
    const c = PALETTE.find((p) => p.hex.toLowerCase() === String(hex).toLowerCase());
    return c ? c.name : String(hex);
  }
  function normalizeSpace(s) {
    return String(s || "").replace(/\s+/g, " ").trim();
  }
  function h(tag, opts = {}, children = []) {
    const el = activeDocument.createElement(tag);
    if (tag === "button") el.type = "button";
    if (opts.cls) el.className = opts.cls;
    if (opts.icon) el.appendChild(createIconEl(opts.icon[0], opts.icon[1]));
    if (opts.text != null) el.appendChild(activeDocument.createTextNode(String(opts.text)));
    if (opts.label) el.setAttribute("aria-label", opts.label);
    if (opts.data) for (const [k, v] of Object.entries(opts.data)) el.dataset[k] = v;
    if (opts.style) for (const [k, v] of Object.entries(opts.style)) el.style.setProperty(k, v);
    if (opts.onClick) {
      el.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        opts.onClick(ev);
      });
    }
    for (const c of children) if (c) el.appendChild(c);
    return el;
  }
  function mergeLineBoxes(boxes) {
    const sorted = boxes.slice().sort((a, b) => (a.t + a.b) / 2 - (b.t + b.b) / 2 || a.l - b.l);
    const lines = [];
    for (const bx of sorted) {
      const height = bx.b - bx.t;
      const cy = (bx.t + bx.b) / 2;
      let line = null;
      for (const L of lines) {
        if (Math.abs(L.cy - cy) < Math.max(2, Math.min(L.h, height) * 0.5)) {
          line = L;
          break;
        }
      }
      if (!line) {
        line = { cy, h: height, items: [] };
        lines.push(line);
      }
      line.items.push(bx);
    }
    const out = [];
    for (const L of lines) {
      L.items.sort((a, b) => a.l - b.l);
      let cur = null;
      for (const bx of L.items) {
        if (cur && bx.l <= cur.r + Math.max(3, (cur.b - cur.t) * 0.8)) {
          cur.l = Math.min(cur.l, bx.l);
          cur.r = Math.max(cur.r, bx.r);
          cur.t = Math.min(cur.t, bx.t);
          cur.b = Math.max(cur.b, bx.b);
        } else {
          if (cur) out.push(cur);
          cur = { l: bx.l, t: bx.t, r: bx.r, b: bx.b };
        }
      }
      if (cur) out.push(cur);
    }
    return out;
  }
  function migrateStore(raw) {
    const settings = Object.assign({}, DEFAULT_SETTINGS, raw && raw.settings ? raw.settings : {});
    settings.autoOpenDrawer = Boolean(settings.autoOpenDrawer);
    if (raw && typeof raw.opacity === "number") settings.opacity = raw.opacity;
    if (raw && raw.paperMode) settings.paperMode = raw.paperMode === "white" ? "default" : raw.paperMode;
    if (!["default", "sepia", "dark"].includes(settings.paperMode)) settings.paperMode = "default";
    const annotations = raw && raw.version === 2 && raw.annotations ? raw.annotations : {};
    if (raw && raw.highlights) {
      for (const [path, list] of Object.entries(raw.highlights)) {
        const migrated = (list || []).map((x) => ({
          id: x.id || uid(),
          page: x.page,
          type: x.style === "underline" ? "underline" : "highlight",
          color: x.color || "#ffd000",
          opacity: typeof x.opacity === "number" ? x.opacity : 0.4,
          rects: (x.rects || []).map((r) => ({
            left: r.left != null ? r.left : r.x,
            top: r.top != null ? r.top : r.y,
            width: r.width != null ? r.width : r.w,
            height: r.height != null ? r.height : r.h
          })),
          selectedText: x.selectedText || "",
          note: x.note || "",
          createdAt: x.createdAt || Date.now(),
          updatedAt: Date.now()
        }));
        annotations[path] = (annotations[path] || []).concat(migrated);
      }
    }
    return { version: 2, settings, annotations };
  }
  class PdfStudioPlugin extends obsidian.Plugin {
    async onload() {
      this.store = migrateStore(await this.loadData() || {});
      this.settings = this.store.settings;
      this.toolMode = "select";
      this.undoStack = [];
      this.redoStack = [];
      this.mounts = /* @__PURE__ */ new Map();
      this.hookedDocs = /* @__PURE__ */ new WeakSet();
      this.saveTimer = null;
      this.pulse = null;
      this.pulseTimer = null;
      this.lastCopied = "";
      this._lastUpAt = 0;
      this._lastUpTarget = null;
      this._lastUpType = "";
      const ensure = () => this.ensureMounts();
      const ws = this.app.workspace;
      this.registerEvent(ws.on("layout-change", ensure));
      this.registerEvent(ws.on("active-leaf-change", ensure));
      this.registerEvent(ws.on("file-open", ensure));
      this.registerEvent(this.app.vault.on("rename", (file, oldPath) => this.onRename(file, oldPath)));
      this.registerEvent(this.app.vault.on("delete", (file) => this.onDelete(file)));
      this.hookDocument(activeDocument);
      this.registerCommands();
      this.addSettingTab(new PdfStudioSettingTab(this.app, this));
      this.registerInterval(window.setInterval(ensure, 1e3));
      ws.onLayoutReady(ensure);
    }
    hookDocument(doc) {
      if (!doc || this.hookedDocs.has(doc)) return;
      this.hookedDocs.add(doc);
      this.registerDomEvent(doc, "keydown", (e) => this.onKeyDown(e), true);
      this.registerDomEvent(doc, "pointerup", (e) => this.onDocumentSelectionUp(e), true);
      this.registerDomEvent(doc, "mouseup", (e) => this.onDocumentSelectionUp(e), true);
      this.registerDomEvent(doc, "keyup", () => this.cacheLiveSelections());
    }
    onunload() {
      if (this.pulseTimer) {
        window.clearTimeout(this.pulseTimer);
        this.pulseTimer = null;
      }
      for (const m of this.mounts.values()) this.teardown(m);
      this.mounts.clear();
      if (this.saveTimer) {
        window.clearTimeout(this.saveTimer);
        this.saveTimer = null;
        this.saveData(this.store);
      }
    }
    /* ---------------- persistence ---------------- */
    scheduleSave() {
      if (this.saveTimer) window.clearTimeout(this.saveTimer);
      this.saveTimer = window.setTimeout(() => {
        this.saveTimer = null;
        this.saveData(this.store);
      }, SAVE_DEBOUNCE_MS);
    }
    list(path) {
      if (!this.store.annotations[path]) this.store.annotations[path] = [];
      return this.store.annotations[path];
    }
    peek(path) {
      return path && this.store.annotations[path] || [];
    }
    find(path, id) {
      return this.peek(path).find((a) => a.id === id) || null;
    }
    onRename(file, oldPath) {
      if (!oldPath || !this.store.annotations[oldPath]) return;
      this.store.annotations[file.path] = this.peek(file.path).concat(this.store.annotations[oldPath]);
      delete this.store.annotations[oldPath];
      for (const op of this.undoStack.concat(this.redoStack)) if (op.path === oldPath) op.path = file.path;
      this.scheduleSave();
    }
    onDelete(file) {
      if (!file || !file.path || !this.store.annotations[file.path]) return;
      delete this.store.annotations[file.path];
      this.undoStack = this.undoStack.filter((op) => op.path !== file.path);
      this.redoStack = this.redoStack.filter((op) => op.path !== file.path);
      this.scheduleSave();
    }
    pruneOrphans() {
      let removed = 0;
      for (const p of Object.keys(this.store.annotations)) {
        if (!this.app.vault.getAbstractFileByPath(p)) {
          delete this.store.annotations[p];
          removed++;
        }
      }
      if (removed > 0) this.scheduleSave();
      return removed;
    }
    activeMount() {
      this.ensureMounts();
      const leaf = this.app.workspace.activeLeaf;
      if (leaf && this.mounts.has(leaf)) return this.mounts.get(leaf);
      const pdfLeaf = this.app.workspace.getLeavesOfType("pdf")[0];
      return pdfLeaf && this.mounts.get(pdfLeaf) || null;
    }
    registerCommands() {
      const withPdf = (fn) => (checking) => {
        const m = this.activeMount();
        if (!m) return false;
        if (!checking) fn(m);
        return true;
      };
      this.addCommand({
        id: "toggle-drawer",
        name: "Toggle PDF Studio drawer",
        checkCallback: withPdf((m) => this.toggleDrawer(m))
      });
      this.addCommand({
        id: "highlight-selection",
        name: "Highlight selected PDF text",
        checkCallback: withPdf((m) => this.applyAction(m, "highlight"))
      });
      this.addCommand({
        id: "underline-selection",
        name: "Underline selected PDF text",
        checkCallback: withPdf((m) => this.applyAction(m, "underline"))
      });
      this.addCommand({
        id: "add-note-selection",
        name: "Add note to selected PDF text",
        checkCallback: withPdf((m) => this.applyAction(m, "note"))
      });
      this.addCommand({
        id: "cycle-paper-mode",
        name: "Cycle PDF paper mode (Default / Sepia / Dark)",
        callback: () => {
          const order = ["default", "sepia", "dark"];
          const next = order[(order.indexOf(this.settings.paperMode) + 1) % order.length];
          this.setPaper(next);
          new Notice(`PDF paper mode: ${next}`);
        }
      });
      this.addCommand({
        id: "export-annotations-markdown",
        name: "Export PDF annotations to Markdown",
        checkCallback: withPdf((m) => this.exportMarkdown(m))
      });
      this.addCommand({
        id: "undo-annotation",
        name: "Undo PDF annotation",
        checkCallback: withPdf(() => this.undo())
      });
      this.addCommand({
        id: "redo-annotation",
        name: "Redo PDF annotation",
        checkCallback: withPdf(() => this.redo())
      });
    }
    /* ---------------- mounting ---------------- */
    pathOf(m) {
      return m.leaf.view && m.leaf.view.file && m.leaf.view.file.path || null;
    }
    ensureMounts() {
      const leaves = this.app.workspace.getLeavesOfType("pdf");
      const alive = new Set(leaves);
      for (const [leaf, m] of this.mounts) {
        if (!alive.has(leaf)) {
          this.teardown(m);
          this.mounts.delete(leaf);
        }
      }
      for (const leaf of leaves) {
        const child = leaf.view && leaf.view.viewer && leaf.view.viewer.child;
        const app = child && child.pdfViewer;
        const viewer = app && app.pdfViewer;
        const eventBus = app && app.eventBus;
        const container = child && child.containerEl && child.containerEl.querySelector(":scope > .pdf-container");
        if (!viewer || !eventBus || !container) continue;
        const existing = this.mounts.get(leaf);
        if (existing && existing.container === container && existing.eventBus === eventBus && existing.ui.drawer.isConnected && container.contains(existing.ui.drawer)) {
          continue;
        }
        if (existing) this.teardown(existing);
        this.mounts.set(leaf, this.mount(leaf, child, app, viewer, eventBus, container));
      }
    }
    mount(leaf, child, app, viewer, eventBus, container) {
      container.querySelectorAll(".pdf-studio-pull, .pdf-studio-drawer, .pdf-studio-note-editor, .pdf-drawer-pull, .pdf-drawer-panel").forEach((n) => n.remove());
      const m = {
        leaf,
        child,
        app,
        viewer,
        eventBus,
        container,
        viewerContainer: container.querySelector(".pdf-viewer-container") || app.dom && app.dom.viewerContainerEl,
        pdfViewerEl: container.querySelector(".pdfViewer") || app.dom && app.dom.viewerEl,
        ui: {},
        cleanups: [],
        drawerOpen: Boolean(this.settings.autoOpenDrawer),
        tab: "tools",
        selectionCache: null,
        editingId: null,
        pendingJump: null,
        downX: 0,
        downY: 0
      };
      this.buildDrawer(m);
      if (m.drawerOpen) this.toggleDrawer(m, true);
      const onBus = (name, fn) => {
        eventBus.on(name, fn);
        m.cleanups.push(() => eventBus.off(name, fn));
      };
      const onDom = (target, type, fn, opts) => {
        target.addEventListener(type, fn, opts);
        m.cleanups.push(() => target.removeEventListener(type, fn, opts));
      };
      onBus("pagerendered", (e) => {
        const div = e.source && e.source.div;
        this.renderPage(m, e.pageNumber, div);
        if (m.pendingJump && m.pendingJump.page === e.pageNumber && m.pendingJump.until > Date.now()) {
          const pj = m.pendingJump;
          m.pendingJump = null;
          this.triggerPulse(m, pj.id, pj.page);
          const pageEl = div || this.pageDiv(m, pj.page);
          const mark = pageEl && pageEl.querySelector(`.pdf-studio-mark[data-id="${pj.id}"]`);
          if (mark && mark.scrollIntoView) mark.scrollIntoView({ block: "center", behavior: "smooth" });
        }
      });
      onBus("textlayerrendered", (e) => this.renderPage(m, e.pageNumber, e.source && e.source.div));
      onBus("pagesinit", () => {
        m.pendingJump = null;
        this.clearOverlays(m);
        this.closeNoteEditor(m);
        this.renderAll(m);
        this.renderNotes(m);
      });
      onDom(
        m.viewerContainer,
        "pointerdown",
        (e) => {
          m.downX = e.clientX;
          m.downY = e.clientY;
        },
        true
      );
      onDom(m.viewerContainer, "click", (e) => this.onViewerClick(m, e), true);
      this.hookDocument(container.ownerDocument);
      this.applyPaperClass(m);
      this.applyModeClass(m);
      this.renderAll(m);
      this.renderNotes(m);
      this.refreshDrawer(m);
      return m;
    }
    teardown(m) {
      for (const fn of m.cleanups) {
        try {
          fn();
        } catch (_e) {
        }
      }
      m.cleanups = [];
      m.pendingJump = null;
      this.clearOverlays(m);
      this.closeNoteEditor(m);
      if (m.ui.pull) m.ui.pull.remove();
      if (m.ui.drawer) m.ui.drawer.remove();
      m.container.classList.remove(
        "pdf-studio-open",
        "pdf-studio-paper-sepia",
        "pdf-studio-paper-dark",
        "pdf-studio-mode-select",
        "pdf-studio-mode-highlight",
        "pdf-studio-mode-underline",
        "pdf-studio-mode-note",
        "pdf-studio-mode-eraser"
      );
    }
    /* ---------------- overlay rendering ---------------- */
    pageDiv(m, pageNumber) {
      return m.pdfViewerEl ? m.pdfViewerEl.querySelector(`.page[data-page-number="${pageNumber}"]`) : null;
    }
    renderAll(m) {
      const pages = new Set(this.peek(this.pathOf(m)).map((a) => a.page));
      if (m.pdfViewerEl) {
        m.pdfViewerEl.querySelectorAll(".pdf-studio-layer").forEach((layer) => {
          const p = layer.parentElement && Number(layer.parentElement.dataset.pageNumber);
          if (p) pages.add(p);
        });
      }
      for (const p of pages) this.renderPage(m, p);
    }
    clearOverlays(m) {
      if (m.pdfViewerEl) m.pdfViewerEl.querySelectorAll(".pdf-studio-layer").forEach((n) => n.remove());
    }
    renderPage(m, pageNumber, div) {
      const pageEl = div || this.pageDiv(m, pageNumber);
      if (!pageEl) return;
      const items = this.peek(this.pathOf(m)).filter((a) => a.page === pageNumber);
      let layer = pageEl.querySelector(":scope > .pdf-studio-layer");
      if (!items.length) {
        if (layer) layer.remove();
        return;
      }
      if (!layer) {
        layer = h("div", { cls: "pdf-studio-layer" });
      }
      if (layer !== pageEl.lastElementChild) pageEl.appendChild(layer);
      layer.replaceChildren();
      const pulsing = this.pulse && this.pulse.until > Date.now() ? this.pulse.id : null;
      for (const a of items) {
        const type = a.type === "underline" ? "underline" : "highlight";
        const opacity = type === "underline" ? Math.min(1, (a.opacity || 0.4) + 0.45) : a.opacity || 0.4;
        for (const r of a.rects) {
          const mark = h("div", {
            cls: `pdf-studio-mark is-${type}${a.note ? " has-note" : ""}${pulsing === a.id ? " is-pulsing" : ""}`,
            data: { id: a.id },
            style: {
              left: `${(r.left * 100).toFixed(4)}%`,
              top: `${(r.top * 100).toFixed(4)}%`,
              width: `${(r.width * 100).toFixed(4)}%`,
              height: `${(r.height * 100).toFixed(4)}%`,
              "--pdf-studio-color": a.color,
              "--pdf-studio-opacity": String(opacity)
            }
          });
          layer.appendChild(mark);
        }
        if (a.note && a.rects.length) {
          const last = a.rects.reduce((best, r) => r.top > best.top + 2e-3 || Math.abs(r.top - best.top) <= 2e-3 && r.left > best.left ? r : best, a.rects[0]);
          const pin = h("button", {
            cls: `pdf-studio-pin${pulsing === a.id ? " is-pulsing" : ""}`,
            icon: ["note", 12],
            label: `Note: ${normalizeSpace(a.note).slice(0, 80)}`,
            data: { id: a.id },
            style: {
              left: `${(Math.min(0.97, last.left + last.width) * 100).toFixed(4)}%`,
              top: `${(last.top * 100).toFixed(4)}%`,
              "--pdf-studio-color": a.color
            }
          });
          layer.appendChild(pin);
        }
      }
    }
    refreshPages(path, pages) {
      const unique = Array.from(new Set(pages));
      for (const m of this.mounts.values()) {
        if (this.pathOf(m) !== path) continue;
        for (const p of unique) this.renderPage(m, p);
      }
    }
    /* ---------------- selection capture ---------------- */
    readSelection(m) {
      const sel = m.container.ownerDocument.getSelection();
      if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return null;
      return this.snapshotRange(m, sel.getRangeAt(0));
    }
    snapshotRange(m, range) {
      const fullText = normalizeSpace(range.toString());
      if (!fullText || !m.pdfViewerEl) return null;
      const doc = m.container.ownerDocument;
      let root = range.commonAncestorContainer;
      if (root.nodeType !== 1) root = root.parentNode;
      if (!root || !m.pdfViewerEl.contains(root)) return null;
      const pages = /* @__PURE__ */ new Map();
      const sub = doc.createRange();
      const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!range.intersectsNode(node)) continue;
        const span = node.parentElement;
        if (!span || !span.closest(".textLayer")) continue;
        const pageEl = span.closest(".page");
        const pageNumber = pageEl ? Number(pageEl.dataset.pageNumber) : 0;
        if (!pageNumber) continue;
        const start = node === range.startContainer ? range.startOffset : 0;
        const end = node === range.endContainer ? range.endOffset : node.length;
        if (end <= start) continue;
        sub.setStart(node, start);
        sub.setEnd(node, end);
        let entry = pages.get(pageNumber);
        if (!entry) {
          const pr = pageEl.getBoundingClientRect();
          entry = {
            page: pageNumber,
            ox: pr.left + pageEl.clientLeft,
            oy: pr.top + pageEl.clientTop,
            w: pageEl.clientWidth,
            h: pageEl.clientHeight,
            boxes: [],
            text: []
          };
          pages.set(pageNumber, entry);
        }
        entry.text.push(node.data.slice(start, end));
        for (const r of sub.getClientRects()) {
          if (r.width >= 0.5 && r.height >= 0.5) entry.boxes.push({ l: r.left, t: r.top, r: r.right, b: r.bottom });
        }
      }
      if (sub.detach) sub.detach();
      const out = [];
      for (const e of pages.values()) {
        if (!e.boxes.length || e.w <= 0 || e.h <= 0) continue;
        const rects = mergeLineBoxes(e.boxes).map((b) => ({
          left: round5((b.l - e.ox) / e.w),
          top: round5((b.t - e.oy) / e.h),
          width: round5((b.r - b.l) / e.w),
          height: round5((b.b - b.t) / e.h)
        }));
        out.push({ page: e.page, rects, text: pages.size === 1 ? fullText : normalizeSpace(e.text.join(" ")) });
      }
      if (!out.length) return null;
      out.sort((a, b) => a.page - b.page);
      return { text: fullText, pages: out, at: Date.now() };
    }
    cacheLiveSelections() {
      for (const m of this.mounts.values()) {
        const snap = this.readSelection(m);
        if (snap) m.selectionCache = snap;
      }
    }
    freshCache(m) {
      const c = m.selectionCache;
      return c && Date.now() - c.at < CACHE_TTL_MS ? c : null;
    }
    clearSelection(m) {
      const sel = m.container.ownerDocument.getSelection();
      if (sel) sel.removeAllRanges();
    }
    onDocumentSelectionUp(e) {
      const now = Date.now();
      if (e && e.target === this._lastUpTarget && now - this._lastUpAt < 50 && e.type !== this._lastUpType) return;
      this._lastUpAt = now;
      this._lastUpTarget = e ? e.target : null;
      this._lastUpType = e ? e.type : "";
      const target = e && e.target;
      window.setTimeout(() => {
        for (const m of this.mounts.values()) {
          const snap = this.readSelection(m);
          if (!snap) continue;
          m.selectionCache = snap;
          if (ANNOTATING_MODES.includes(this.toolMode) && m.viewerContainer && m.viewerContainer.contains(target)) {
            this.applySnapshot(m, snap, this.toolMode);
          }
        }
      }, 0);
    }
    onViewerClick(m, e) {
      const pin = e.target.closest && e.target.closest(".pdf-studio-pin");
      if (pin) {
        e.preventDefault();
        e.stopPropagation();
        this.openNoteEditor(m, pin.dataset.id);
        return;
      }
      const mark = e.target.closest && e.target.closest(".pdf-studio-mark");
      if (mark && this.toolMode === "eraser") {
        e.preventDefault();
        e.stopPropagation();
        this.removeAnnotations(m, [mark.dataset.id]);
        return;
      }
      const moved = Math.hypot(e.clientX - m.downX, e.clientY - m.downY);
      const sel = m.container.ownerDocument.getSelection();
      const collapsed = !sel || sel.isCollapsed;
      if (m.drawerOpen && this.toolMode === "select" && moved < 4 && collapsed && !m.editingId) {
        this.toggleDrawer(m, false);
      }
    }
    /* ---------------- annotation operations ---------------- */
    applyAction(m, type, opts = {}) {
      const snap = this.readSelection(m) || this.freshCache(m);
      if (!snap) {
        new Notice("Select text in the PDF first");
        return null;
      }
      return this.applySnapshot(m, snap, type, opts);
    }
    applySnapshot(m, snap, type, opts = {}) {
      const path = this.pathOf(m);
      if (!path) return null;
      const now = Date.now();
      const color = opts.color || this.settings.color;
      const items = snap.pages.map((p) => ({
        id: uid(),
        page: p.page,
        type: type === "underline" ? "underline" : "highlight",
        color,
        opacity: this.settings.opacity,
        rects: p.rects,
        selectedText: p.text,
        note: "",
        createdAt: now,
        updatedAt: now
      }));
      this.list(path).push(...items);
      this.pushUndo({ kind: "add", path, items: clone(items) });
      this.touchRecent(color);
      this.clearSelection(m);
      m.selectionCache = null;
      this.scheduleSave();
      this.refreshPages(path, items.map((i) => i.page));
      this.refreshAll();
      if (type === "note" || opts.openNote) this.openNoteEditor(m, items[items.length - 1].id);
      return items;
    }
    removeAnnotations(m, ids) {
      const path = this.pathOf(m);
      if (!path) return 0;
      const idSet = new Set(ids);
      const removed = this.peek(path).filter((a) => idSet.has(a.id));
      if (!removed.length) return 0;
      this.store.annotations[path] = this.peek(path).filter((a) => !idSet.has(a.id));
      this.pushUndo({ kind: "remove", path, items: clone(removed) });
      if (m.editingId && idSet.has(m.editingId)) this.closeNoteEditor(m);
      this.scheduleSave();
      this.refreshPages(path, removed.map((a) => a.page));
      this.refreshAll();
      return removed.length;
    }
    clearCurrentPage(m) {
      const page = m.viewer.currentPageNumber;
      const ids = this.peek(this.pathOf(m)).filter((a) => a.page === page).map((a) => a.id);
      if (!ids.length) {
        new Notice(`No annotations on page ${page}`);
        return 0;
      }
      const n = this.removeAnnotations(m, ids);
      new Notice(`Cleared ${n} annotation(s) on page ${page}`);
      return n;
    }
    saveNote(m, id, text) {
      const path = this.pathOf(m);
      const a = this.find(path, id);
      if (!a) return;
      const next = String(text || "").trim();
      if (next !== a.note) {
        this.pushUndo({ kind: "update", path, id, before: { note: a.note }, after: { note: next } });
        a.note = next;
        a.updatedAt = Date.now();
        this.scheduleSave();
        this.refreshPages(path, [a.page]);
        this.refreshAll();
      }
      this.closeNoteEditor(m);
    }
    pushUndo(op) {
      this.undoStack.push(op);
      if (this.undoStack.length > MAX_HISTORY) this.undoStack.shift();
      this.redoStack = [];
    }
    applyOp(op, inverse) {
      const pages = [];
      const addItems = (items) => {
        const list = this.list(op.path);
        for (const it of items) {
          if (!list.some((a) => a.id === it.id)) list.push(clone(it));
          pages.push(it.page);
        }
      };
      const delItems = (items) => {
        const ids = new Set(items.map((i) => i.id));
        this.store.annotations[op.path] = this.peek(op.path).filter((a) => !ids.has(a.id));
        items.forEach((i) => pages.push(i.page));
      };
      if (op.kind === "add") inverse ? delItems(op.items) : addItems(op.items);
      else if (op.kind === "remove") inverse ? addItems(op.items) : delItems(op.items);
      else if (op.kind === "update") {
        const a = this.find(op.path, op.id);
        if (a) {
          Object.assign(a, clone(inverse ? op.before : op.after), { updatedAt: Date.now() });
          pages.push(a.page);
        }
      }
      this.scheduleSave();
      this.refreshPages(op.path, pages);
      this.refreshAll();
    }
    undo() {
      const op = this.undoStack.pop();
      if (!op) return false;
      this.applyOp(op, true);
      this.redoStack.push(op);
      return true;
    }
    redo() {
      const op = this.redoStack.pop();
      if (!op) return false;
      this.applyOp(op, false);
      this.undoStack.push(op);
      return true;
    }
    onKeyDown(e) {
      if (e.key === "Escape") {
        for (const m of this.mounts.values()) if (m.editingId) this.closeNoteEditor(m);
        return;
      }
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || ""))) return;
      const leaf = this.app.workspace.activeLeaf;
      if (!leaf || !this.mounts.has(leaf)) return;
      const k = String(e.key).toLowerCase();
      let handled = false;
      if (k === "z" && !e.shiftKey) handled = this.undo();
      else if (k === "y" || k === "z" && e.shiftKey) handled = this.redo();
      if (handled) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
    /* ---------------- settings ---------------- */
    touchRecent(color) {
      this.settings.recentColors = [color].concat((this.settings.recentColors || []).filter((c) => c !== color)).slice(0, 3);
    }
    setMode(mode) {
      this.toolMode = mode;
      for (const m of this.mounts.values()) this.applyModeClass(m);
      this.refreshAll();
    }
    applyModeClass(m) {
      for (const mode of ["select", "highlight", "underline", "note", "eraser"]) {
        m.container.classList.toggle(`pdf-studio-mode-${mode}`, this.toolMode === mode);
      }
    }
    setColor(hex) {
      this.settings.color = hex;
      this.scheduleSave();
      this.refreshAll();
    }
    setOpacity(value) {
      this.settings.opacity = Math.min(0.75, Math.max(0.2, value));
      this.scheduleSave();
      this.refreshAll();
    }
    setPaper(mode) {
      this.settings.paperMode = mode;
      for (const m of this.mounts.values()) this.applyPaperClass(m);
      this.scheduleSave();
      this.refreshAll();
    }
    applyPaperClass(m) {
      m.container.classList.toggle("pdf-studio-paper-sepia", this.settings.paperMode === "sepia");
      m.container.classList.toggle("pdf-studio-paper-dark", this.settings.paperMode === "dark");
    }
    /* ---------------- clipboard + export ---------------- */
    async copyText(text) {
      this.lastCopied = text;
      try {
        await navigator.clipboard.writeText(text);
      } catch (_e) {
      }
    }
    copySelection(m, style) {
      const snap = this.readSelection(m) || this.freshCache(m);
      const path = this.pathOf(m);
      if (!snap || !path) {
        new Notice("Select text in the PDF first");
        return null;
      }
      const page = snap.pages[0].page;
      const link = `[[${path}#page=${page}|p. ${page}]]`;
      const text = style === "callout" ? `> [!quote] ${link}
> ${snap.text}` : `> ${snap.text}
>
> \u2014 ${link}`;
      this.copyText(text);
      new Notice(style === "callout" ? "Copied as callout" : "Copied as quote");
      return text;
    }
    sortedAnnotations(path) {
      return this.peek(path).slice().sort((a, b) => a.page - b.page || (a.rects[0] ? a.rects[0].top : 0) - (b.rects[0] ? b.rects[0].top : 0));
    }
    buildMarkdown(file) {
      const items = this.sortedAnnotations(file.path);
      const lines = [`# ${file.basename} \u2014 Annotations`, "", `Source: [[${file.path}]]`, ""];
      let page = null;
      for (const a of items) {
        if (a.page !== page) {
          page = a.page;
          lines.push(`## Page ${a.page}`, "");
        }
        const kind = a.type === "underline" ? "Underline" : "Highlight";
        lines.push(`> [!quote] ${kind} \xB7 ${colorName(a.color)} \xB7 [[${file.path}#page=${a.page}|p. ${a.page}]]`);
        lines.push(`> ${a.selectedText}`);
        if (a.note) {
          lines.push(">");
          lines.push(`> **Note:** ${a.note.replace(/\n/g, "\n> ")}`);
        }
        lines.push("");
      }
      return { markdown: lines.join("\n"), count: items.length };
    }
    async exportMarkdown(m) {
      const file = m.leaf.view && m.leaf.view.file;
      if (!file) return null;
      const { markdown, count } = this.buildMarkdown(file);
      if (!count) {
        new Notice("No annotations to export yet");
        return null;
      }
      const dir = file.parent && file.parent.path && file.parent.path !== "/" ? `${file.parent.path}/` : "";
      const target = `${dir}${file.basename} - Annotations.md`;
      const existing = this.app.vault.getAbstractFileByPath(target);
      if (existing) await this.app.vault.modify(existing, markdown);
      else await this.app.vault.create(target, markdown);
      await this.copyText(markdown);
      new Notice(`Exported ${count} annotation(s) to ${target}`);
      return target;
    }
    /* ---------------- navigation ---------------- */
    triggerPulse(m, id, pageNumber) {
      if (this.pulseTimer) window.clearTimeout(this.pulseTimer);
      this.pulse = { id, until: Date.now() + 2e3 };
      this.renderPage(m, pageNumber);
      this.pulseTimer = window.setTimeout(() => {
        this.pulseTimer = null;
        if (this.pulse && this.pulse.id === id) this.pulse = null;
        this.renderPage(m, pageNumber);
      }, 2100);
    }
    jumpTo(m, id) {
      const a = this.find(this.pathOf(m), id);
      if (!a) return;
      m.pendingJump = { id, page: a.page, until: Date.now() + 6e3 };
      const pageView = m.viewer.getPageView(a.page - 1);
      const r = a.rects[0] || { left: 0, top: 0 };
      if (pageView && pageView.viewport) {
        const vp = pageView.viewport;
        const [x, y] = vp.convertToPdfPoint(r.left * vp.width, Math.max(0, r.top * vp.height - 80));
        m.viewer.scrollPageIntoView({
          pageNumber: a.page,
          destArray: [null, { name: "XYZ" }, x, y, null],
          allowNegativeOffset: true
        });
      } else if (m.viewer.scrollPageIntoView) {
        m.viewer.scrollPageIntoView({ pageNumber: a.page });
      } else {
        m.viewer.currentPageNumber = a.page;
      }
      const renderedPage = this.pageDiv(m, a.page);
      if (renderedPage && renderedPage.querySelector(".textLayer")) {
        m.pendingJump = null;
        this.triggerPulse(m, id, a.page);
      } else {
        this.pulse = { id, until: Date.now() + 6e3 };
        this.renderPage(m, a.page);
      }
    }
    /* ---------------- note editor ---------------- */
    openNoteEditor(m, id) {
      const a = this.find(this.pathOf(m), id);
      if (!a) return;
      this.closeNoteEditor(m);
      const textarea = h("textarea", { cls: "pdf-studio-note-input" });
      textarea.placeholder = "Write a note about this passage\u2026";
      textarea.value = a.note || "";
      const editor = h("div", { cls: "pdf-studio-note-editor", data: { id } }, [
        h("div", { cls: "pdf-studio-note-editor-head" }, [
          h("span", { cls: "pdf-studio-note-editor-title" }, [createIconEl("note", 14), h("span", { text: `Note \xB7 Page ${a.page}` })]),
          h("button", { cls: "pdf-studio-icon-btn", icon: ["close", 14], label: "Close", onClick: () => this.closeNoteEditor(m) })
        ]),
        h("div", { cls: "pdf-studio-note-editor-quote", text: a.selectedText, style: { "--pdf-studio-color": a.color } }),
        textarea,
        h("div", { cls: "pdf-studio-note-editor-foot" }, [
          a.note ? h("button", { cls: "pdf-studio-btn is-danger", text: "Delete note", onClick: () => this.saveNote(m, id, "") }) : null,
          h("span", { cls: "pdf-studio-spacer" }),
          h("button", { cls: "pdf-studio-btn", text: "Cancel", onClick: () => this.closeNoteEditor(m) }),
          h("button", { cls: "pdf-studio-btn is-primary pdf-studio-note-save", text: "Save", onClick: () => this.saveNote(m, id, textarea.value) })
        ])
      ]);
      editor.addEventListener("mousedown", (e) => e.stopPropagation());
      textarea.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          this.closeNoteEditor(m);
        } else if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
          e.preventDefault();
          this.saveNote(m, id, textarea.value);
        }
        e.stopPropagation();
      });
      m.container.appendChild(editor);
      m.ui.noteEditor = editor;
      m.editingId = id;
      this.toggleDrawer(m, true, "notes");
      this.renderNotes(m);
      textarea.focus();
    }
    closeNoteEditor(m) {
      if (m.ui.noteEditor) m.ui.noteEditor.remove();
      m.ui.noteEditor = null;
      if (m.editingId) {
        m.editingId = null;
        if (m.ui.notesList) this.renderNotes(m);
      }
    }
    /* ---------------- drawer UI ---------------- */
    toggleDrawer(m, open, tab) {
      m.drawerOpen = open == null ? !m.drawerOpen : open;
      m.container.classList.toggle("pdf-studio-open", m.drawerOpen);
      m.ui.pull.replaceChildren(createIconEl(m.drawerOpen ? "chevronRight" : "chevronLeft", 14));
      m.ui.pull.setAttribute("aria-label", m.drawerOpen ? "Close PDF Studio" : "Open PDF Studio");
      if (tab) this.setTab(m, tab);
    }
    setTab(m, tab) {
      m.tab = tab;
      for (const [name, btn] of Object.entries(m.ui.tabs)) btn.classList.toggle("is-active", name === tab);
      for (const [name, pane] of Object.entries(m.ui.panes)) pane.classList.toggle("is-active", name === tab);
    }
    section(label, content) {
      return h("div", { cls: "pdf-studio-section" }, [h("div", { cls: "pdf-studio-label", text: label }), content]);
    }
    buildDrawer(m) {
      const ui = m.ui;
      ui.pull = h("button", {
        cls: "pdf-studio-pull",
        icon: ["chevronLeft", 14],
        label: "Open PDF Studio",
        onClick: () => this.toggleDrawer(m)
      });
      ui.pull.addEventListener("mousedown", (e) => e.preventDefault());
      ui.undoBtn = h("button", { cls: "pdf-studio-icon-btn", icon: ["undo"], label: "Undo (Ctrl+Z)", onClick: () => this.undo() });
      ui.redoBtn = h("button", { cls: "pdf-studio-icon-btn", icon: ["redo"], label: "Redo (Ctrl+Y)", onClick: () => this.redo() });
      const header = h("div", { cls: "pdf-studio-header" }, [
        h("div", { cls: "pdf-studio-title" }, [createIconEl("highlighter", 15), h("span", { text: "Kasturi PDF Studio" })]),
        h("div", { cls: "pdf-studio-row" }, [ui.undoBtn, ui.redoBtn])
      ]);
      ui.recent = h("div", { cls: "pdf-studio-recent" });
      const quick = h("div", { cls: "pdf-studio-quick" }, [h("span", { cls: "pdf-studio-label", text: "Recent" }), ui.recent]);
      ui.tabs = {
        tools: h("button", { cls: "pdf-studio-tab", text: "Tools", data: { tab: "tools" }, onClick: () => this.setTab(m, "tools") }),
        notes: h("button", { cls: "pdf-studio-tab", text: "Notes (0)", data: { tab: "notes" }, onClick: () => this.setTab(m, "notes") })
      };
      const tabs = h("div", { cls: "pdf-studio-tabs" }, [ui.tabs.tools, ui.tabs.notes]);
      ui.modeBtns = {};
      const modes = [
        ["select", "cursor", "Select text"],
        ["highlight", "highlighter", "Highlighter \u2014 drag across text"],
        ["underline", "underline", "Underline \u2014 drag across text"],
        ["note", "note", "Note \u2014 drag across text to attach a note"],
        ["eraser", "eraser", "Eraser \u2014 click an annotation to delete it"]
      ];
      const modeBar = h("div", { cls: "pdf-studio-modes" });
      for (const [mode, ic, label] of modes) {
        const btn = h("button", { cls: "pdf-studio-mode", icon: [ic, 17], label, data: { mode }, onClick: () => this.onModeClick(m, mode) });
        ui.modeBtns[mode] = btn;
        modeBar.appendChild(btn);
      }
      ui.swatches = [];
      const palette = h("div", { cls: "pdf-studio-palette" });
      for (const c of PALETTE) {
        const sw = h("button", {
          cls: "pdf-studio-swatch",
          label: c.name,
          data: { color: c.hex },
          style: { "--pdf-studio-color": c.hex },
          onClick: () => this.onSwatchClick(m, c.hex)
        });
        ui.swatches.push(sw);
        palette.appendChild(sw);
      }
      ui.opacityValue = h("span", { cls: "pdf-studio-value" });
      ui.opacity = h("input", { cls: "pdf-studio-slider" });
      ui.opacity.type = "range";
      ui.opacity.min = "20";
      ui.opacity.max = "75";
      ui.opacity.step = "1";
      ui.opacity.addEventListener("input", () => this.setOpacity(Number(ui.opacity.value) / 100));
      const opacityRow = h("div", { cls: "pdf-studio-section" }, [
        h("div", { cls: "pdf-studio-label pdf-studio-label-row" }, [h("span", { text: "Opacity" }), ui.opacityValue]),
        ui.opacity
      ]);
      const actionBtn = (ic, text, onClick, extra = "") => h("button", { cls: `pdf-studio-btn ${extra}`, onClick }, [createIconEl(ic, 15), h("span", { text })]);
      const actions = h("div", { cls: "pdf-studio-actions" }, [
        actionBtn("highlighter", "Highlight selection", () => this.applyAction(m, "highlight"), "is-primary is-wide pdf-studio-act-highlight"),
        actionBtn("underline", "Underline", () => this.applyAction(m, "underline"), "pdf-studio-act-underline"),
        actionBtn("note", "Add note", () => this.applyAction(m, "note"), "pdf-studio-act-note"),
        actionBtn("quote", "Copy quote", () => this.copySelection(m, "quote"), "pdf-studio-act-quote"),
        actionBtn("callout", "Copy callout", () => this.copySelection(m, "callout"), "pdf-studio-act-callout"),
        actionBtn("trash", "Clear this page", () => this.clearCurrentPage(m), "is-danger is-wide pdf-studio-act-clear")
      ]);
      const zoomRow = h("div", { cls: "pdf-studio-segment" });
      for (const [label, value] of [["80%", 0.8], ["100%", 1], ["125%", 1.25], ["Fit", "page-width"]]) {
        zoomRow.appendChild(
          h("button", {
            cls: "pdf-studio-seg-btn",
            text: label,
            data: { zoom: String(value) },
            onClick: () => {
              if (typeof value === "number") m.viewer.currentScale = value;
              else m.viewer.currentScaleValue = value;
            }
          })
        );
      }
      ui.paperBtns = {};
      const paperRow = h("div", { cls: "pdf-studio-segment" });
      for (const [mode, label] of [["default", "Default"], ["sepia", "Sepia"], ["dark", "Dark"]]) {
        const btn = h("button", { cls: "pdf-studio-seg-btn", text: label, data: { paper: mode }, onClick: () => this.setPaper(mode) });
        ui.paperBtns[mode] = btn;
        paperRow.appendChild(btn);
      }
      const toolsPane = h("div", { cls: "pdf-studio-pane", data: { pane: "tools" } }, [
        this.section("Mode", modeBar),
        this.section("Color", palette),
        opacityRow,
        this.section("Actions", actions),
        this.section("Zoom", zoomRow),
        this.section("Paper", paperRow)
      ]);
      ui.notesList = h("div", { cls: "pdf-studio-notes" });
      const notesPane = h("div", { cls: "pdf-studio-pane", data: { pane: "notes" } }, [
        actionBtn("exportFile", "Export notes to Markdown", () => this.exportMarkdown(m), "is-wide pdf-studio-act-export"),
        ui.notesList
      ]);
      ui.panes = { tools: toolsPane, notes: notesPane };
      ui.drawer = h("div", { cls: "pdf-studio-drawer" }, [header, quick, tabs, toolsPane, notesPane]);
      ui.drawer.addEventListener("mousedown", (e) => {
        if (!(e.target.closest && e.target.closest("input, textarea, select"))) e.preventDefault();
        e.stopPropagation();
      });
      m.container.appendChild(ui.pull);
      m.container.appendChild(ui.drawer);
      this.setTab(m, "tools");
    }
    onModeClick(m, mode) {
      if (ANNOTATING_MODES.includes(mode)) {
        const snap = this.readSelection(m);
        if (snap) {
          this.applySnapshot(m, snap, mode);
          this.setMode(mode);
          return;
        }
      }
      this.setMode(this.toolMode === mode && mode !== "select" ? "select" : mode);
    }
    onSwatchClick(m, hex) {
      this.setColor(hex);
      const snap = this.readSelection(m);
      if (snap) this.applySnapshot(m, snap, this.toolMode === "underline" ? "underline" : "highlight", { color: hex });
    }
    refreshAll() {
      for (const m of this.mounts.values()) this.refreshDrawer(m);
    }
    refreshDrawer(m) {
      const ui = m.ui;
      if (!ui.drawer) return;
      for (const [mode, btn] of Object.entries(ui.modeBtns)) btn.classList.toggle("is-active", mode === this.toolMode);
      for (const sw of ui.swatches) sw.classList.toggle("is-active", sw.dataset.color === this.settings.color);
      for (const [mode, btn] of Object.entries(ui.paperBtns)) btn.classList.toggle("is-active", mode === this.settings.paperMode);
      const pct = Math.round(this.settings.opacity * 100);
      ui.opacity.value = String(pct);
      ui.opacityValue.textContent = `${pct}%`;
      ui.undoBtn.disabled = this.undoStack.length === 0;
      ui.redoBtn.disabled = this.redoStack.length === 0;
      ui.recent.replaceChildren();
      for (const hex of this.settings.recentColors || []) {
        ui.recent.appendChild(
          h("button", {
            cls: `pdf-studio-swatch is-small${hex === this.settings.color ? " is-active" : ""}`,
            label: colorName(hex),
            data: { color: hex },
            style: { "--pdf-studio-color": hex },
            onClick: () => this.onSwatchClick(m, hex)
          })
        );
      }
      this.renderNotes(m);
    }
    renderNotes(m) {
      const ui = m.ui;
      if (!ui.notesList) return;
      const path = this.pathOf(m);
      const items = this.sortedAnnotations(path).filter((a) => a.note);
      ui.tabs.notes.textContent = `Notes (${items.length})`;
      ui.notesList.replaceChildren();
      if (!items.length) {
        ui.notesList.appendChild(
          h("div", { cls: "pdf-studio-empty", text: "No notes yet. Select text in the PDF, then choose Add note." })
        );
        return;
      }
      for (const a of items) {
        const card = h(
          "div",
          {
            cls: `pdf-studio-note-card${m.editingId === a.id ? " is-active" : ""}`,
            data: { id: a.id },
            style: { "--pdf-studio-color": a.color }
          },
          [
            h("div", { cls: "pdf-studio-note-card-head" }, [
              h("span", { cls: "pdf-studio-note-page", text: `Page ${a.page}` }),
              h("span", { cls: "pdf-studio-spacer" }),
              h("button", { cls: "pdf-studio-icon-btn is-small", icon: ["pencil", 13], label: "Edit note", onClick: () => this.openNoteEditor(m, a.id) }),
              h("button", { cls: "pdf-studio-icon-btn is-small", icon: ["trash", 13], label: "Delete note", onClick: () => this.saveNote(m, a.id, "") })
            ]),
            h("div", { cls: "pdf-studio-note-quote", text: a.selectedText }),
            h("div", { cls: "pdf-studio-note-body", text: a.note })
          ]
        );
        card.addEventListener("click", () => this.jumpTo(m, a.id));
        ui.notesList.appendChild(card);
      }
    }
  }
  ;
  class PdfStudioSettingTab extends obsidian.PluginSettingTab {
    constructor(app, plugin) {
      super(app, plugin);
      this.plugin = plugin;
    }
    display() {
      const { containerEl } = this;
      containerEl.empty();
      new Setting(containerEl).setName("Annotations and defaults").setDesc("Zero-reload PDF highlights, underlines, paper modes, and text-anchored notes stored in sidecar data.").setHeading();
      new Setting(containerEl).setName("Default highlight color").setDesc("Color selected for new highlights, underlines, and note anchors.").addDropdown((dd) => {
        for (const p of PALETTE) dd.addOption(p.hex, `${p.name} (${p.hex})`);
        dd.setValue(this.plugin.settings.color).onChange((val) => this.plugin.setColor(val));
      });
      new Setting(containerEl).setName("Default opacity").setDesc("Highlight overlay opacity (20%\u201375%).").addSlider(
        (sl) => sl.setLimits(20, 75, 1).setValue(Math.round(this.plugin.settings.opacity * 100)).setDynamicTooltip().onChange((val) => this.plugin.setOpacity(val / 100))
      );
      new Setting(containerEl).setName("Default PDF paper mode").setDesc("Apply CSS filtering strictly to the PDF page canvas without altering annotations.").addDropdown(
        (dd) => dd.addOption("default", "Default").addOption("sepia", "Warm sepia").addOption("dark", "Dark inverted").setValue(this.plugin.settings.paperMode).onChange((val) => this.plugin.setPaper(val))
      );
      new Setting(containerEl).setName("Auto-open drawer on PDF load").setDesc("Automatically slide open the PDF drawer whenever opening a PDF.").addToggle(
        (tg) => tg.setValue(Boolean(this.plugin.settings.autoOpenDrawer)).onChange((val) => {
          this.plugin.settings.autoOpenDrawer = val;
          this.plugin.scheduleSave();
        })
      );
      const orphanCount = Object.keys(this.plugin.store.annotations).filter(
        (p) => !this.app.vault.getAbstractFileByPath(p)
      ).length;
      new Setting(containerEl).setName("Sidecar annotation maintenance").setDesc(
        orphanCount > 0 ? `Found ${orphanCount} orphaned PDF entry(s) whose files no longer exist in the vault.` : "All stored sidecar annotation paths match files currently in your vault."
      ).addButton(
        (btn) => btn.setButtonText(`Prune orphans (${orphanCount})`).onClick(() => {
          const n = this.plugin.pruneOrphans();
          new Notice(n > 0 ? `Removed ${n} orphaned PDF annotation entry(s)` : "No orphaned entries found");
          this.display();
        })
      );
      new Setting(containerEl).setName("Reset defaults").setDesc("Restore default color, opacity, paper mode, and drawer state without deleting saved annotations.").addButton(
        (btn) => btn.setWarning().setButtonText("Reset settings").onClick(() => {
          Object.assign(this.plugin.settings, clone(DEFAULT_SETTINGS));
          this.plugin.setPaper(this.plugin.settings.paperMode);
          this.plugin.refreshAll();
          new Notice("Reset settings to defaults");
          this.display();
        })
      );
    }
  }
  module.exports = PdfStudioPlugin;
})();
