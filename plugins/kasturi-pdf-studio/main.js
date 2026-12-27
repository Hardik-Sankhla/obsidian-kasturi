"use strict";

// src/main.js
(function() {
  const obsidian = require("obsidian");
  const { Setting, Notice, FuzzySuggestModal } = obsidian;
  const DEFAULT_QUICK_TAGS = ["definition", "question", "thesis", "results", "compute", "insight"];
  const DEFAULT_SETTINGS = {
    color: "#f5e0dc",
    opacity: 0.45,
    paperMode: "default",
    autoOpenDrawer: false,
    recentColors: ["#f5e0dc", "#ffe066", "#8ce99a"],
    enableSelectionPopover: true,
    autoResumeReading: true,
    syncCompanionNotes: true,
    libraryNotesFolder: "Library/Notes",
    quickTagChips: DEFAULT_QUICK_TAGS.slice()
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
  const POPOVER_SWATCHES = PALETTE.slice(0, 6);
  const LIBRARY_STATUSES = ["unread", "reading", "completed", "reference"];
  const ANNOTATING_MODES = ["highlight", "underline", "note"];
  const SAVE_DEBOUNCE_MS = 300;
  const SYNC_DEBOUNCE_MS = 600;
  const MAX_HISTORY = 200;
  const CACHE_TTL_MS = 6e4;
  const FENCE_START = "<!-- kasturi-annotations:start -->";
  const FENCE_END = "<!-- kasturi-annotations:end -->";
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
    book: [
      ["path", { d: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" }]
    ],
    link: [
      ["path", { d: "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" }],
      ["path", { d: "M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" }]
    ],
    search: [
      ["circle", { cx: "11", cy: "11", r: "8" }],
      ["path", { d: "m21 21-4.3-4.3" }]
    ],
    chevronLeft: [["path", { d: "m15 18-6-6 6-6" }]],
    chevronRight: [["path", { d: "m9 18 6-6-6-6" }]]
  };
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
  function parseTags(raw) {
    const out = [];
    const seen = /* @__PURE__ */ new Set();
    for (const part of String(raw || "").split(/[,\s]+/)) {
      const clean = part.trim().replace(/^#+/, "").replace(/[^\w/-]/g, "").toLowerCase();
      if (clean && !seen.has(clean)) {
        seen.add(clean);
        out.push(clean);
      }
    }
    return out;
  }
  function formatTagsCsv(tags) {
    return (tags || []).map((t) => `#${t}`).join(", ");
  }
  function basenameOf(path) {
    const name = String(path || "").split("/").pop() || "Document";
    return name.replace(/\.pdf$/i, "");
  }
  function sanitizeFilename(name) {
    return String(name || "Document").replace(/[\\/:*?"<>|]/g, "-").trim() || "Document";
  }
  function todayIso() {
    const d = /* @__PURE__ */ new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }
  function h(tag, opts = {}, children = []) {
    const el = activeDocument.createElement(tag);
    if (tag === "button") el.type = "button";
    if (opts.cls) el.className = opts.cls;
    if (opts.icon) el.appendChild(createIconEl(opts.icon[0], opts.icon[1]));
    if (opts.text != null) el.appendChild(activeDocument.createTextNode(String(opts.text)));
    if (opts.label) el.setAttribute("aria-label", opts.label);
    if (opts.title) el.title = opts.title;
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
  function defaultLibraryEntry(path, folder) {
    const title = basenameOf(path);
    const cleanFolder = normalizeSpace(folder || DEFAULT_SETTINGS.libraryNotesFolder).replace(/^\/+|\/+$/g, "") || "Library/Notes";
    return {
      title,
      author: "",
      status: "unread",
      currentPage: 1,
      totalPages: 0,
      rating: 0,
      coverColor: "#f5e0dc",
      readingTimeMinutes: 0,
      lastReadAt: 0,
      addedAt: Date.now(),
      notePath: `${cleanFolder}/${sanitizeFilename(title)} - Notes.md`
    };
  }
  function migrateStore(raw) {
    const settings = Object.assign({}, DEFAULT_SETTINGS, raw && raw.settings ? raw.settings : {});
    settings.autoOpenDrawer = Boolean(settings.autoOpenDrawer);
    settings.enableSelectionPopover = settings.enableSelectionPopover !== false;
    settings.autoResumeReading = settings.autoResumeReading !== false;
    settings.syncCompanionNotes = settings.syncCompanionNotes !== false;
    settings.libraryNotesFolder = normalizeSpace(settings.libraryNotesFolder || DEFAULT_SETTINGS.libraryNotesFolder).replace(/^\/+|\/+$/g, "") || "Library/Notes";
    if (!Array.isArray(settings.quickTagChips) || !settings.quickTagChips.length) {
      settings.quickTagChips = DEFAULT_QUICK_TAGS.slice();
    }
    if (raw && typeof raw.opacity === "number") settings.opacity = raw.opacity;
    if (raw && raw.paperMode) settings.paperMode = raw.paperMode === "white" ? "default" : raw.paperMode;
    if (!["default", "sepia", "dark"].includes(settings.paperMode)) settings.paperMode = "default";
    const annotations = raw && raw.version >= 2 && raw.annotations ? clone(raw.annotations) : {};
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
          tags: Array.isArray(x.tags) ? x.tags : [],
          createdAt: x.createdAt || Date.now(),
          updatedAt: Date.now()
        }));
        annotations[path] = (annotations[path] || []).concat(migrated);
      }
    }
    for (const list of Object.values(annotations)) {
      for (const a of list || []) {
        if (!Array.isArray(a.tags)) a.tags = [];
        if (a.note == null) a.note = "";
      }
    }
    const library = raw && raw.library && typeof raw.library === "object" ? clone(raw.library) : {};
    for (const p of Object.keys(annotations)) {
      if (!library[p]) library[p] = defaultLibraryEntry(p, settings.libraryNotesFolder);
    }
    for (const [p, entry] of Object.entries(library)) {
      library[p] = Object.assign(defaultLibraryEntry(p, settings.libraryNotesFolder), entry);
      if (!LIBRARY_STATUSES.includes(library[p].status)) library[p].status = "reading";
    }
    return { version: 3, settings, annotations, library };
  }
  class HighlightSearchModal extends FuzzySuggestModal {
    constructor(app, plugin) {
      super(app);
      this.plugin = plugin;
      this.setPlaceholder("Search highlights, notes, #tags, or book titles across your library...");
    }
    getItems() {
      const out = [];
      for (const [path, list] of Object.entries(this.plugin.store.annotations || {})) {
        const lib = this.plugin.store.library[path];
        const title = lib && lib.title || basenameOf(path);
        for (const a of list || []) {
          out.push({ path, title, annotation: a });
        }
      }
      out.sort((x, y) => (y.annotation.updatedAt || 0) - (x.annotation.updatedAt || 0));
      return out;
    }
    getItemText(item) {
      const a = item.annotation;
      const tags = (a.tags || []).map((t) => `#${t}`).join(" ");
      return `${item.title} p.${a.page} ${tags} ${a.selectedText} ${a.note}`.trim();
    }
    renderSuggestion(match, el) {
      const item = match.item;
      const a = item.annotation;
      const wrap = el.createDiv({ cls: "pdf-studio-search-item" });
      const head = wrap.createDiv({ cls: "pdf-studio-search-head" });
      head.createSpan({ cls: "pdf-studio-search-book", text: item.title });
      head.createSpan({ cls: "pdf-studio-search-page", text: `Page ${a.page}` });
      for (const tag of a.tags || []) {
        head.createSpan({ cls: "pdf-studio-tag-pill", text: `#${tag}` });
      }
      if (a.selectedText) {
        wrap.createDiv({ cls: "pdf-studio-search-quote", text: a.selectedText.slice(0, 140) });
      }
      if (a.note) {
        wrap.createDiv({ cls: "pdf-studio-search-note", text: a.note.slice(0, 120) });
      }
    }
    async onChooseItem(item) {
      await this.plugin.openPdfAtAnnotation(item.path, item.annotation);
    }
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
      this.syncTimers = /* @__PURE__ */ new Map();
      this.syncingNotePaths = /* @__PURE__ */ new Set();
      this.pulse = null;
      this.pulseTimer = null;
      this.lastCopied = "";
      this.lastActiveInteraction = Date.now();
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
      this.registerEvent(this.app.metadataCache.on("changed", (file) => this.onMetadataChanged(file)));
      this.hookDocument(activeDocument);
      this.registerCommands();
      this.addSettingTab(new PdfStudioSettingTab(this.app, this));
      this.registerInterval(window.setInterval(ensure, 1e3));
      this.registerInterval(window.setInterval(() => this.tickReadingTime(), 3e4));
      ws.onLayoutReady(ensure);
    }
    hookDocument(doc) {
      if (!doc || this.hookedDocs.has(doc)) return;
      this.hookedDocs.add(doc);
      const markActive = () => {
        this.lastActiveInteraction = Date.now();
      };
      this.registerDomEvent(doc, "keydown", (e) => {
        markActive();
        this.onKeyDown(e);
      }, true);
      this.registerDomEvent(doc, "pointerdown", markActive, true);
      this.registerDomEvent(doc, "wheel", markActive, { passive: true });
      this.registerDomEvent(doc, "pointerup", (e) => this.onDocumentSelectionUp(e), true);
      this.registerDomEvent(doc, "mouseup", (e) => this.onDocumentSelectionUp(e), true);
      this.registerDomEvent(doc, "keyup", () => this.cacheLiveSelections());
    }
    onunload() {
      if (this.pulseTimer) {
        window.clearTimeout(this.pulseTimer);
        this.pulseTimer = null;
      }
      for (const t of this.syncTimers.values()) window.clearTimeout(t);
      this.syncTimers.clear();
      for (const m of this.mounts.values()) this.teardown(m);
      this.mounts.clear();
      if (this.saveTimer) {
        window.clearTimeout(this.saveTimer);
        this.saveTimer = null;
        this.saveData(this.store);
      }
    }
    /* ---------------- persistence & library state ---------------- */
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
    ensureLibraryEntry(path, totalPages = 0) {
      if (!path) return null;
      if (!this.store.library[path]) {
        this.store.library[path] = defaultLibraryEntry(path, this.settings.libraryNotesFolder);
      }
      const entry = this.store.library[path];
      if (totalPages > 0 && entry.totalPages !== totalPages) entry.totalPages = totalPages;
      return entry;
    }
    setLibraryStatus(path, status) {
      if (!path || !LIBRARY_STATUSES.includes(status)) return null;
      const entry = this.ensureLibraryEntry(path);
      if (entry.status !== status) {
        entry.status = status;
        this.scheduleSave();
        this.scheduleNoteSync(path);
        this.refreshAll();
      }
      return entry;
    }
    tickReadingTime() {
      if (Date.now() - this.lastActiveInteraction > 12e4) return;
      const leaf = this.app.workspace.activeLeaf;
      const m = leaf && this.mounts.get(leaf);
      if (!m) return;
      const path = this.pathOf(m);
      if (!path) return;
      const entry = this.ensureLibraryEntry(path, m.viewer.pagesCount || 0);
      entry.readingTimeMinutes = Math.round(((entry.readingTimeMinutes || 0) + 0.5) * 10) / 10;
      entry.lastReadAt = Date.now();
      this.scheduleSave();
      this.refreshDrawerLibrary(m);
    }
    onRename(file, oldPath) {
      if (!oldPath) return;
      let changed = false;
      if (this.store.annotations[oldPath]) {
        this.store.annotations[file.path] = this.peek(file.path).concat(this.store.annotations[oldPath]);
        delete this.store.annotations[oldPath];
        for (const op of this.undoStack.concat(this.redoStack)) if (op.path === oldPath) op.path = file.path;
        changed = true;
      }
      if (this.store.library[oldPath]) {
        this.store.library[file.path] = this.store.library[oldPath];
        delete this.store.library[oldPath];
        changed = true;
      }
      for (const entry of Object.values(this.store.library)) {
        if (entry.notePath === oldPath) {
          entry.notePath = file.path;
          changed = true;
        }
      }
      if (changed) this.scheduleSave();
    }
    onDelete(file) {
      if (!file || !file.path) return;
      let changed = false;
      if (this.store.annotations[file.path]) {
        delete this.store.annotations[file.path];
        this.undoStack = this.undoStack.filter((op) => op.path !== file.path);
        this.redoStack = this.redoStack.filter((op) => op.path !== file.path);
        changed = true;
      }
      if (this.store.library[file.path]) {
        delete this.store.library[file.path];
        changed = true;
      }
      if (changed) this.scheduleSave();
    }
    onMetadataChanged(file) {
      if (!file || file.extension !== "md" || this.syncingNotePaths.has(file.path)) return;
      const cache = this.app.metadataCache.getFileCache(file);
      const fm = cache && cache.frontmatter;
      if (!fm) return;
      const targetRaw = fm["library-target"] || fm["annotation-target"];
      if (!targetRaw) return;
      const linkMatch = String(targetRaw).match(/\[\[([^\]|#]+)/);
      const linkTarget = linkMatch ? linkMatch[1] : String(targetRaw).trim();
      const resolved = this.app.metadataCache.getFirstLinkpathDest(linkTarget, file.path) || this.app.vault.getAbstractFileByPath(linkTarget);
      if (!resolved || resolved.extension !== "pdf") return;
      const entry = this.ensureLibraryEntry(resolved.path);
      let dirty = false;
      if (entry.notePath !== file.path) {
        entry.notePath = file.path;
        dirty = true;
      }
      if (fm.status && LIBRARY_STATUSES.includes(String(fm.status)) && entry.status !== String(fm.status)) {
        entry.status = String(fm.status);
        dirty = true;
      }
      if (typeof fm.author === "string" && fm.author !== entry.author) {
        entry.author = fm.author;
        dirty = true;
      }
      if (typeof fm.title === "string" && fm.title.trim() && fm.title.trim() !== entry.title) {
        entry.title = fm.title.trim();
        dirty = true;
      }
      if (typeof fm.rating === "number" && fm.rating !== entry.rating) {
        entry.rating = fm.rating;
        dirty = true;
      }
      if (dirty) {
        this.scheduleSave();
        this.refreshAll();
      }
    }
    pruneOrphans() {
      let removed = 0;
      for (const p of Object.keys(this.store.annotations)) {
        if (!this.app.vault.getAbstractFileByPath(p)) {
          delete this.store.annotations[p];
          removed++;
        }
      }
      for (const p of Object.keys(this.store.library)) {
        if (!this.app.vault.getAbstractFileByPath(p)) {
          delete this.store.library[p];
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
        checkCallback: withPdf((m) => this.openSelectionPopoverForCurrent(m, { focusNote: true }))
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
        id: "open-companion-note",
        name: "Kasturi Library: Open companion Markdown note",
        checkCallback: withPdf((m) => this.openCompanionNote(this.pathOf(m)))
      });
      this.addCommand({
        id: "search-all-highlights",
        name: "Kasturi Library: Search all highlights & notes",
        callback: () => new HighlightSearchModal(this.app, this).open()
      });
      this.addCommand({
        id: "scan-vault-pdfs",
        name: "Kasturi Library: Index all vault PDFs",
        callback: async () => {
          const n = await this.scanVaultPdfs();
          new Notice(n > 0 ? `Indexed ${n} new PDF(s) into Kasturi Library` : "All vault PDFs are already indexed");
        }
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
    /* ---------------- vault library helpers (for Library Dashboard) ---------------- */
    async scanVaultPdfs() {
      const pdfs = this.app.vault.getFiles().filter((f) => f.extension === "pdf");
      let added = 0;
      for (const f of pdfs) {
        if (!this.store.library[f.path]) {
          this.ensureLibraryEntry(f.path);
          added++;
        }
        if (this.settings.syncCompanionNotes) {
          await this.syncCompanionNote(f.path);
        }
      }
      if (added > 0) this.scheduleSave();
      return added;
    }
    getLibrarySummary() {
      const items = [];
      for (const [path, entry] of Object.entries(this.store.library || {})) {
        const anns = this.peek(path);
        const total = entry.totalPages || 0;
        const cur = entry.currentPage || 1;
        const pct = total > 0 ? Math.min(100, Math.round(cur / total * 100)) : 0;
        items.push({
          ...entry,
          path,
          percentComplete: entry.status === "completed" ? 100 : pct,
          annotationsCount: anns.length,
          notesCount: anns.filter((a) => a.note).length,
          tags: Array.from(new Set(anns.flatMap((a) => a.tags || [])))
        });
      }
      return items;
    }
    async openPdfAtPage(path, pageNumber) {
      const file = this.app.vault.getAbstractFileByPath(path);
      if (!file) {
        new Notice(`File not found: ${path}`);
        return null;
      }
      await this.app.workspace.openLinkText(pageNumber > 1 ? `${path}#page=${pageNumber}` : path, "", false);
      this.ensureMounts();
      for (const m of this.mounts.values()) {
        if (this.pathOf(m) === path && pageNumber > 1 && m.viewer) {
          m.viewer.currentPageNumber = pageNumber;
        }
      }
      return file;
    }
    async openPdfAtAnnotation(path, annotation) {
      await this.openPdfAtPage(path, annotation.page);
      window.setTimeout(() => {
        this.ensureMounts();
        for (const m of this.mounts.values()) {
          if (this.pathOf(m) === path) {
            this.jumpTo(m, annotation.id);
          }
        }
      }, 150);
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
      container.querySelectorAll(
        ".pdf-studio-pull, .pdf-studio-drawer, .pdf-studio-note-editor, .pdf-studio-popover, .pdf-drawer-pull, .pdf-drawer-panel"
      ).forEach((n) => n.remove());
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
        notesFilter: { query: "", color: "", tag: "" },
        selectionCache: null,
        editingId: null,
        pendingJump: null,
        resumedForPath: null,
        downX: 0,
        downY: 0
      };
      const initialPath = this.pathOf(m);
      if (initialPath) this.ensureLibraryEntry(initialPath, viewer.pagesCount || 0);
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
      onBus("pagechanging", (e) => this.onPageChanging(m, e && e.pageNumber));
      onBus("pagesinit", () => {
        m.pendingJump = null;
        this.clearOverlays(m);
        this.closeNoteEditor(m);
        this.closeSelectionPopover(m);
        this.onPagesInit(m);
        this.renderAll(m);
        this.renderNotes(m);
        this.refreshDrawerLibrary(m);
      });
      onDom(
        m.viewerContainer,
        "pointerdown",
        (e) => {
          m.downX = e.clientX;
          m.downY = e.clientY;
          if (m.ui.popover && !m.ui.popover.contains(e.target)) {
            this.closeSelectionPopover(m);
          }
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
    onPagesInit(m) {
      const path = this.pathOf(m);
      if (!path) return;
      const total = m.viewer && m.viewer.pagesCount || 0;
      const entry = this.ensureLibraryEntry(path, total);
      entry.lastReadAt = Date.now();
      const state = m.leaf.getViewState ? m.leaf.getViewState().state : null;
      const explicitPage = state && typeof state.page === "number" && state.page > 1 ? state.page : 0;
      if (this.settings.autoResumeReading && !explicitPage && m.resumedForPath !== path && entry.currentPage > 1 && (!total || entry.currentPage <= total) && m.viewer.currentPageNumber === 1) {
        m.resumedForPath = path;
        const target = total ? Math.min(entry.currentPage, total) : entry.currentPage;
        m.viewer.currentPageNumber = target;
        new Notice(`Resumed on page ${target}${total ? ` of ${total}` : ""}`);
      } else {
        m.resumedForPath = path;
      }
      this.scheduleSave();
    }
    onPageChanging(m, pageNumber) {
      const path = this.pathOf(m);
      const page = Number(pageNumber || m.viewer && m.viewer.currentPageNumber || 0);
      if (!path || !page) return;
      const total = m.viewer && m.viewer.pagesCount || 0;
      const entry = this.ensureLibraryEntry(path, total);
      entry.currentPage = page;
      entry.lastReadAt = Date.now();
      if (entry.status === "unread" && page > 1) entry.status = "reading";
      if (total > 0 && page >= total && entry.status === "reading" && total > 1) {
      }
      this.scheduleSave();
      this.scheduleNoteSync(path);
      this.refreshDrawerLibrary(m);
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
      this.closeSelectionPopover(m);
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
          const last = a.rects.reduce(
            (best, r) => r.top > best.top + 2e-3 || Math.abs(r.top - best.top) <= 2e-3 && r.left > best.left ? r : best,
            a.rects[0]
          );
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
      var _a;
      const fullText = normalizeSpace(range.toString());
      if (!fullText || !m.pdfViewerEl) return null;
      const doc = m.container.ownerDocument;
      let root = range.commonAncestorContainer;
      if (root.nodeType !== 1) root = root.parentNode;
      if (!root || !m.pdfViewerEl.contains(root)) return null;
      const rangeRect = range.getBoundingClientRect ? range.getBoundingClientRect() : null;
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
      let anchorRect = null;
      const firstBoxes = ((_a = pages.get(out[0].page)) == null ? void 0 : _a.boxes) || [];
      const allBoxes = Array.from(pages.values()).flatMap((p) => p.boxes);
      if (allBoxes.length) {
        anchorRect = {
          left: Math.min(...allBoxes.map((b) => b.l)),
          top: Math.min(...allBoxes.map((b) => b.t)),
          right: Math.max(...allBoxes.map((b) => b.r)),
          bottom: Math.max(...allBoxes.map((b) => b.b))
        };
      } else if (rangeRect && rangeRect.width > 0) {
        anchorRect = {
          left: rangeRect.left,
          top: rangeRect.top,
          right: rangeRect.right,
          bottom: rangeRect.bottom
        };
      } else if (firstBoxes.length) {
        anchorRect = { left: firstBoxes[0].l, top: firstBoxes[0].t, right: firstBoxes[0].r, bottom: firstBoxes[0].b };
      }
      return { text: fullText, pages: out, anchorRect, at: Date.now() };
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
      if (target && target.closest && target.closest(".pdf-studio-popover, .pdf-studio-note-editor, .pdf-studio-drawer")) {
        return;
      }
      window.setTimeout(() => {
        for (const m of this.mounts.values()) {
          const snap = this.readSelection(m);
          if (!snap) continue;
          m.selectionCache = snap;
          if (ANNOTATING_MODES.includes(this.toolMode) && m.viewerContainer && m.viewerContainer.contains(target)) {
            this.applySnapshot(m, snap, this.toolMode);
          } else if (this.toolMode === "select" && this.settings.enableSelectionPopover && m.viewerContainer && m.viewerContainer.contains(target)) {
            this.openSelectionPopover(m, snap);
          }
        }
      }, 0);
    }
    onViewerClick(m, e) {
      if (e.target.closest && e.target.closest(".pdf-studio-popover")) return;
      const pin = e.target.closest && e.target.closest(".pdf-studio-pin");
      if (pin) {
        e.preventDefault();
        e.stopPropagation();
        this.closeSelectionPopover(m);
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
      if (moved < 4 && collapsed && m.ui.popover) {
        this.closeSelectionPopover(m);
      }
      if (m.drawerOpen && this.toolMode === "select" && moved < 4 && collapsed && !m.editingId) {
        this.toggleDrawer(m, false);
      }
    }
    /* ---------------- floating selection popover ---------------- */
    openSelectionPopoverForCurrent(m, opts = {}) {
      const snap = this.readSelection(m) || this.freshCache(m);
      if (!snap) {
        new Notice("Select text in the PDF first");
        return null;
      }
      return this.openSelectionPopover(m, snap, opts);
    }
    openSelectionPopover(m, snap, opts = {}) {
      if (!snap || !m.viewerContainer) return null;
      this.closeSelectionPopover(m);
      let markType = opts.type === "underline" || this.toolMode === "underline" ? "underline" : "highlight";
      let activeColor = opts.color || this.settings.color;
      const noteInput = h("textarea", { cls: "pdf-studio-popover-note" });
      noteInput.placeholder = "Write a note...";
      noteInput.rows = 2;
      const tagInput = h("input", { cls: "pdf-studio-popover-tags" });
      tagInput.type = "text";
      tagInput.placeholder = "# Tags, separated by commas";
      const swatchBtns = [];
      const updateSwatches = () => {
        for (const b of swatchBtns) {
          b.classList.toggle("is-active", b.dataset.color.toLowerCase() === activeColor.toLowerCase());
        }
      };
      const updateChips = () => {
        const current = new Set(parseTags(tagInput.value));
        for (const chip of chipBtns) {
          chip.classList.toggle("is-active", current.has(chip.dataset.tag));
        }
      };
      const modeBtn = h("button", {
        cls: "pdf-studio-popover-mode",
        title: "Toggle Highlight / Underline",
        onClick: () => {
          markType = markType === "highlight" ? "underline" : "highlight";
          modeBtn.replaceChildren(
            createIconEl(markType === "underline" ? "underline" : "highlighter", 14),
            h("span", { text: markType === "underline" ? "Underline" : "Highlight" })
          );
          modeBtn.classList.toggle("is-underline", markType === "underline");
        }
      }, [createIconEl(markType === "underline" ? "underline" : "highlighter", 14), h("span", { text: markType === "underline" ? "Underline" : "Highlight" })]);
      const swatchStrip = h("div", { cls: "pdf-studio-popover-swatches" });
      for (const sw of POPOVER_SWATCHES) {
        const btn = h("button", {
          cls: "pdf-studio-popover-swatch",
          label: sw.name,
          title: sw.name,
          data: { color: sw.hex },
          style: { "--pdf-studio-color": sw.hex },
          onClick: () => {
            activeColor = sw.hex;
            this.setColor(sw.hex);
            updateSwatches();
          }
        });
        swatchBtns.push(btn);
        swatchStrip.appendChild(btn);
      }
      updateSwatches();
      const chipBtns = [];
      const chipRow = h("div", { cls: "pdf-studio-chips" });
      for (const rawTag of this.settings.quickTagChips || DEFAULT_QUICK_TAGS) {
        const clean = String(rawTag).replace(/^#+/, "").toLowerCase();
        if (!clean) continue;
        const chip = h("button", {
          cls: "pdf-studio-chip",
          text: `+${clean}`,
          data: { tag: clean },
          onClick: () => {
            const list = parseTags(tagInput.value);
            const idx = list.indexOf(clean);
            if (idx >= 0) list.splice(idx, 1);
            else list.push(clean);
            tagInput.value = formatTagsCsv(list);
            updateChips();
          }
        });
        chipBtns.push(chip);
        chipRow.appendChild(chip);
      }
      tagInput.addEventListener("input", updateChips);
      const commit = async (copyAfter) => {
        const noteText = normalizeSpace(noteInput.value) ? noteInput.value.trim() : "";
        const tags = parseTags(tagInput.value);
        const items = this.applySnapshot(m, snap, markType, {
          color: activeColor,
          note: noteText,
          tags,
          openNote: false
        });
        this.closeSelectionPopover(m);
        if (copyAfter && items && items.length) {
          const path = this.pathOf(m);
          const page = items[0].page;
          const link = `[[${path}#page=${page}|p. ${page}]]`;
          const payload = noteText ? `> ${snap.text}
>
> **Note:** ${noteText}
> \u2014 ${link}` : `> ${snap.text}
> \u2014 ${link}`;
          await this.copyText(payload);
          new Notice("Saved highlight & copied link");
        }
        return items;
      };
      const popover = h("div", { cls: "pdf-studio-popover" }, [
        h("div", { cls: "pdf-studio-popover-head" }, [
          modeBtn,
          swatchStrip,
          h("button", {
            cls: "pdf-studio-icon-btn is-small",
            icon: ["close", 13],
            label: "Close",
            onClick: () => this.closeSelectionPopover(m)
          })
        ]),
        noteInput,
        tagInput,
        chipRow,
        h("div", { cls: "pdf-studio-popover-foot" }, [
          h("button", {
            cls: "pdf-studio-btn",
            text: "Cancel",
            onClick: () => this.closeSelectionPopover(m)
          }),
          h("span", { cls: "pdf-studio-spacer" }),
          h("button", {
            cls: "pdf-studio-icon-btn",
            icon: ["link", 14],
            label: "Save & Copy Link",
            title: "Save & Copy Link",
            onClick: () => void commit(true)
          }),
          h("button", {
            cls: "pdf-studio-btn is-primary pdf-studio-popover-save",
            text: "Save",
            onClick: () => void commit(false)
          })
        ])
      ]);
      popover.addEventListener("mousedown", (e) => {
        if (!(e.target.closest && e.target.closest("input, textarea, select"))) e.preventDefault();
        e.stopPropagation();
      });
      const onInputKey = (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          this.closeSelectionPopover(m);
        } else if (e.key === "Enter" && (e.ctrlKey || e.metaKey || e.target === tagInput)) {
          e.preventDefault();
          void commit(false);
        }
        e.stopPropagation();
      };
      noteInput.addEventListener("keydown", onInputKey);
      tagInput.addEventListener("keydown", onInputKey);
      const mountRoot = m.viewerContainer;
      mountRoot.appendChild(popover);
      m.ui.popover = popover;
      this.positionPopover(m, popover, snap.anchorRect);
      if (opts.focusNote) noteInput.focus();
      return popover;
    }
    positionPopover(m, popover, anchorRect) {
      const vc = m.viewerContainer;
      if (!vc || !popover) return;
      const vcRect = vc.getBoundingClientRect();
      const popRect = popover.getBoundingClientRect();
      const popW = popRect.width || 300;
      const popH = popRect.height || 210;
      const pad = 10;
      let left = Math.max(pad, (vcRect.width - popW) / 2);
      let top = 16;
      if (anchorRect) {
        const relLeft = anchorRect.left - vcRect.left;
        const relRight = anchorRect.right - vcRect.left;
        const relTop = anchorRect.top - vcRect.top;
        const relBottom = anchorRect.bottom - vcRect.top;
        const centerX = (relLeft + relRight) / 2;
        left = Math.min(Math.max(pad, centerX - popW / 2), Math.max(pad, vcRect.width - popW - pad));
        if (relBottom + popH + pad <= vcRect.height) {
          top = relBottom + 8;
        } else if (relTop - popH - pad >= 0) {
          top = relTop - popH - 8;
        } else {
          top = Math.max(pad, vcRect.height - popH - pad);
        }
      }
      popover.style.left = `${Math.round(left)}px`;
      popover.style.top = `${Math.round(top)}px`;
    }
    closeSelectionPopover(m) {
      if (m.ui.popover) m.ui.popover.remove();
      m.ui.popover = null;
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
      const note = opts.note ? String(opts.note).trim() : "";
      const tags = Array.isArray(opts.tags) ? opts.tags.slice() : [];
      const items = snap.pages.map((p, idx) => ({
        id: uid(),
        page: p.page,
        type: type === "underline" ? "underline" : "highlight",
        color,
        opacity: this.settings.opacity,
        rects: p.rects,
        selectedText: p.text,
        note: idx === snap.pages.length - 1 ? note : "",
        tags: idx === snap.pages.length - 1 ? tags.slice() : [],
        createdAt: now,
        updatedAt: now
      }));
      this.list(path).push(...items);
      this.ensureLibraryEntry(path, m.viewer && m.viewer.pagesCount || 0);
      if (this.store.library[path].status === "unread") {
        this.store.library[path].status = "reading";
      }
      this.store.library[path].lastReadAt = now;
      this.pushUndo({ kind: "add", path, items: clone(items) });
      this.touchRecent(color);
      this.clearSelection(m);
      m.selectionCache = null;
      this.scheduleSave();
      this.scheduleNoteSync(path);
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
      this.scheduleNoteSync(path);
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
    saveNote(m, id, text, tags) {
      const path = this.pathOf(m);
      const a = this.find(path, id);
      if (!a) return;
      const nextNote = String(text || "").trim();
      const nextTags = tags !== void 0 ? parseTags(tags) : a.tags || [];
      const tagsChanged = JSON.stringify(nextTags) !== JSON.stringify(a.tags || []);
      if (nextNote !== a.note || tagsChanged) {
        this.pushUndo({
          kind: "update",
          path,
          id,
          before: { note: a.note, tags: clone(a.tags || []) },
          after: { note: nextNote, tags: clone(nextTags) }
        });
        a.note = nextNote;
        a.tags = nextTags;
        a.updatedAt = Date.now();
        this.scheduleSave();
        this.scheduleNoteSync(path);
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
      this.scheduleNoteSync(op.path);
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
        for (const m2 of this.mounts.values()) {
          if (m2.ui.popover) this.closeSelectionPopover(m2);
          if (m2.editingId) this.closeNoteEditor(m2);
        }
        return;
      }
      const t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || ""))) return;
      const leaf = this.app.workspace.activeLeaf;
      const m = leaf && this.mounts.get(leaf);
      if (!m) return;
      const k = String(e.key).toLowerCase();
      if (e.ctrlKey || e.metaKey) {
        if (e.altKey) return;
        let handled = false;
        if (k === "z" && !e.shiftKey) handled = this.undo();
        else if (k === "y" || k === "z" && e.shiftKey) handled = this.redo();
        if (handled) {
          e.preventDefault();
          e.stopPropagation();
        }
        return;
      }
      if (e.altKey) return;
      const snap = this.readSelection(m);
      if (!snap) return;
      if (k === "h") {
        e.preventDefault();
        e.stopPropagation();
        this.closeSelectionPopover(m);
        this.applySnapshot(m, snap, "highlight");
        if (e.shiftKey) this.copySelection(m, "quote");
      } else if (k === "a") {
        e.preventDefault();
        e.stopPropagation();
        this.openSelectionPopover(m, snap, { focusNote: true });
      } else if (k === "s") {
        e.preventDefault();
        e.stopPropagation();
        this.setMode(this.toolMode === "underline" ? "highlight" : "underline");
      } else if (/^[1-6]$/.test(k)) {
        const sw = POPOVER_SWATCHES[Number(k) - 1];
        if (sw) {
          e.preventDefault();
          e.stopPropagation();
          this.setColor(sw.hex);
          this.closeSelectionPopover(m);
          this.applySnapshot(m, snap, this.toolMode === "underline" ? "underline" : "highlight", { color: sw.hex });
        }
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
    /* ---------------- clipboard + companion note sync ---------------- */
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
    buildFencedAnnotations(path) {
      const items = this.sortedAnnotations(path);
      const lines = [FENCE_START, ""];
      if (!items.length) {
        lines.push("_No highlights or notes yet._", "");
      } else {
        let page = null;
        for (const a of items) {
          if (a.page !== page) {
            page = a.page;
            lines.push(`## Page ${a.page}`, "");
          }
          const kind = a.type === "underline" ? "Underline" : "Highlight";
          const tagText = (a.tags || []).length ? ` \xB7 ${a.tags.map((t) => `#${t}`).join(" ")}` : "";
          lines.push(`> [!quote] ${kind} \xB7 ${colorName(a.color)} \xB7 [[${path}#page=${a.page}|p. ${a.page}]]${tagText}`);
          if (a.selectedText) lines.push(`> ${a.selectedText}`);
          if (a.note) {
            lines.push(">");
            lines.push(`> **Note:** ${a.note.replace(/\n/g, "\n> ")}`);
          }
          lines.push("");
        }
      }
      lines.push(FENCE_END);
      return { block: lines.join("\n"), count: items.length };
    }
    async ensureParentFolder(filePath) {
      const parts = String(filePath).split("/").slice(0, -1);
      let cur = "";
      for (const part of parts) {
        if (!part) continue;
        cur = cur ? `${cur}/${part}` : part;
        if (!this.app.vault.getAbstractFileByPath(cur)) {
          try {
            await this.app.vault.createFolder(cur);
          } catch (_e) {
          }
        }
      }
    }
    upsertFrontmatterAndFence(existingContent, path, entry, items, fencedBlock) {
      const total = entry.totalPages || 0;
      const cur = entry.currentPage || 1;
      const pct = entry.status === "completed" ? 100 : total > 0 ? Math.min(100, Math.round(cur / total * 100)) : 0;
      const allTags = Array.from(new Set(["library"].concat(items.flatMap((a) => a.tags || []))));
      const props = {
        "library-target": `"[[${path}]]"`,
        title: JSON.stringify(entry.title || basenameOf(path)),
        author: JSON.stringify(entry.author || ""),
        status: entry.status || "reading",
        "current-page": String(cur),
        "total-pages": String(total),
        progress: `${pct}%`,
        rating: String(entry.rating || 0),
        "highlights-count": String(items.length),
        "reading-minutes": String(Math.round(entry.readingTimeMinutes || 0)),
        "last-read": todayIso(),
        cssclasses: "[kasturi-book-note]",
        tags: `[${allTags.join(", ")}]`
      };
      let body = String(existingContent || "");
      const fmMatch = body.match(/^---\n([\s\S]*?)\n---\n?/);
      const fmLines = [];
      const seenKeys = /* @__PURE__ */ new Set();
      if (fmMatch) {
        for (const line of fmMatch[1].split("\n")) {
          const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
          if (kv && Object.prototype.hasOwnProperty.call(props, kv[1])) {
            fmLines.push(`${kv[1]}: ${props[kv[1]]}`);
            seenKeys.add(kv[1]);
          } else if (line.trim()) {
            fmLines.push(line);
          }
        }
        body = body.slice(fmMatch[0].length);
      }
      for (const [k, v] of Object.entries(props)) {
        if (!seenKeys.has(k)) fmLines.push(`${k}: ${v}`);
      }
      if (!body.trim()) {
        body = `
# ${entry.title || basenameOf(path)}

Source: [[${path}]]

## Reading Notes


## Highlights & Annotations

${fencedBlock}
`;
      } else {
        const sIdx = body.indexOf(FENCE_START);
        const eIdx = body.indexOf(FENCE_END);
        if (sIdx !== -1 && eIdx !== -1 && eIdx > sIdx) {
          body = body.slice(0, sIdx) + fencedBlock + body.slice(eIdx + FENCE_END.length);
        } else {
          body = body.trimEnd() + `

## Highlights & Annotations

${fencedBlock}
`;
        }
      }
      return `---
${fmLines.join("\n")}
---
${body.startsWith("\n") ? "" : "\n"}${body}`;
    }
    scheduleNoteSync(path) {
      if (!this.settings.syncCompanionNotes || !path) return;
      if (this.syncTimers.has(path)) window.clearTimeout(this.syncTimers.get(path));
      this.syncTimers.set(
        path,
        window.setTimeout(() => {
          this.syncTimers.delete(path);
          void this.syncCompanionNote(path);
        }, SYNC_DEBOUNCE_MS)
      );
    }
    async syncCompanionNote(path) {
      if (!path) return null;
      const entry = this.ensureLibraryEntry(path);
      const items = this.sortedAnnotations(path);
      const { block } = this.buildFencedAnnotations(path);
      const target = entry.notePath || defaultLibraryEntry(path, this.settings.libraryNotesFolder).notePath;
      entry.notePath = target;
      await this.ensureParentFolder(target);
      this.syncingNotePaths.add(target);
      try {
        const existing = this.app.vault.getAbstractFileByPath(target);
        if (existing) {
          await this.app.vault.process(existing, (data) => this.upsertFrontmatterAndFence(data, path, entry, items, block));
        } else {
          const content = this.upsertFrontmatterAndFence("", path, entry, items, block);
          await this.app.vault.create(target, content);
        }
        return target;
      } finally {
        window.setTimeout(() => this.syncingNotePaths.delete(target), 200);
      }
    }
    async openCompanionNote(path) {
      if (!path) return null;
      const target = await this.syncCompanionNote(path);
      if (target) await this.app.workspace.openLinkText(target, "", "split");
      return target;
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
        const tagText = (a.tags || []).length ? ` \xB7 ${a.tags.map((t) => `#${t}`).join(" ")}` : "";
        lines.push(`> [!quote] ${kind} \xB7 ${colorName(a.color)} \xB7 [[${file.path}#page=${a.page}|p. ${a.page}]]${tagText}`);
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
      const target = await this.syncCompanionNote(file.path);
      await this.copyText(markdown);
      new Notice(`Synced ${count} annotation(s) to ${target}`);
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
      const tagInput = h("input", { cls: "pdf-studio-popover-tags" });
      tagInput.type = "text";
      tagInput.placeholder = "# Tags, separated by commas";
      tagInput.value = formatTagsCsv(a.tags || []);
      const chipRow = h("div", { cls: "pdf-studio-chips" });
      const chipBtns = [];
      const syncChips = () => {
        const active = new Set(parseTags(tagInput.value));
        for (const c of chipBtns) c.classList.toggle("is-active", active.has(c.dataset.tag));
      };
      for (const rawTag of this.settings.quickTagChips || DEFAULT_QUICK_TAGS) {
        const clean = String(rawTag).replace(/^#+/, "").toLowerCase();
        if (!clean) continue;
        const chip = h("button", {
          cls: "pdf-studio-chip",
          text: `+${clean}`,
          data: { tag: clean },
          onClick: () => {
            const list = parseTags(tagInput.value);
            const i = list.indexOf(clean);
            if (i >= 0) list.splice(i, 1);
            else list.push(clean);
            tagInput.value = formatTagsCsv(list);
            syncChips();
          }
        });
        chipBtns.push(chip);
        chipRow.appendChild(chip);
      }
      syncChips();
      tagInput.addEventListener("input", syncChips);
      const editor = h("div", { cls: "pdf-studio-note-editor", data: { id } }, [
        h("div", { cls: "pdf-studio-note-editor-head" }, [
          h("span", { cls: "pdf-studio-note-editor-title" }, [createIconEl("note", 14), h("span", { text: `Note \xB7 Page ${a.page}` })]),
          h("button", { cls: "pdf-studio-icon-btn", icon: ["close", 14], label: "Close", onClick: () => this.closeNoteEditor(m) })
        ]),
        h("div", { cls: "pdf-studio-note-editor-quote", text: a.selectedText, style: { "--pdf-studio-color": a.color } }),
        textarea,
        tagInput,
        chipRow,
        h("div", { cls: "pdf-studio-note-editor-foot" }, [
          a.note ? h("button", { cls: "pdf-studio-btn is-danger", text: "Delete note", onClick: () => this.saveNote(m, id, "", a.tags) }) : null,
          h("span", { cls: "pdf-studio-spacer" }),
          h("button", { cls: "pdf-studio-btn", text: "Cancel", onClick: () => this.closeNoteEditor(m) }),
          h("button", {
            cls: "pdf-studio-btn is-primary pdf-studio-note-save",
            text: "Save",
            onClick: () => this.saveNote(m, id, textarea.value, tagInput.value)
          })
        ])
      ]);
      editor.addEventListener("mousedown", (e) => {
        if (!(e.target.closest && e.target.closest("input, textarea, select"))) e.preventDefault();
        e.stopPropagation();
      });
      const onEdKey = (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          this.closeNoteEditor(m);
        } else if (e.key === "Enter" && (e.ctrlKey || e.metaKey || e.target === tagInput)) {
          e.preventDefault();
          this.saveNote(m, id, textarea.value, tagInput.value);
        }
        e.stopPropagation();
      };
      textarea.addEventListener("keydown", onEdKey);
      tagInput.addEventListener("keydown", onEdKey);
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
      ui.libStatus = h("select", { cls: "pdf-studio-lib-select" });
      for (const st of LIBRARY_STATUSES) {
        const opt = activeDocument.createElement("option");
        opt.value = st;
        opt.textContent = st.charAt(0).toUpperCase() + st.slice(1);
        ui.libStatus.appendChild(opt);
      }
      ui.libStatus.addEventListener("change", () => this.setLibraryStatus(this.pathOf(m), ui.libStatus.value));
      ui.libPageLabel = h("span", { cls: "pdf-studio-value", text: "Page 1" });
      ui.libProgressFill = h("div", { cls: "pdf-studio-lib-fill" });
      ui.libTimeLabel = h("span", { cls: "pdf-studio-label", text: "0m read" });
      const libOpenNoteBtn = h("button", {
        cls: "pdf-studio-btn is-small",
        icon: ["book", 12],
        text: "Note",
        title: "Open Companion Markdown Note",
        onClick: () => void this.openCompanionNote(this.pathOf(m))
      });
      const libCard = h("div", { cls: "pdf-studio-lib-card" }, [
        h("div", { cls: "pdf-studio-lib-row" }, [ui.libStatus, ui.libPageLabel]),
        h("div", { cls: "pdf-studio-lib-track" }, [ui.libProgressFill]),
        h("div", { cls: "pdf-studio-lib-row" }, [ui.libTimeLabel, libOpenNoteBtn])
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
        ["select", "cursor", "Select text (shows floating popover)"],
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
        actionBtn("note", "Add note", () => this.openSelectionPopoverForCurrent(m, { focusNote: true }), "pdf-studio-act-note"),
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
      ui.notesSearch = h("input", { cls: "pdf-studio-notes-search" });
      ui.notesSearch.type = "text";
      ui.notesSearch.placeholder = "Filter quotes, notes, #tags...";
      ui.notesSearch.addEventListener("input", () => {
        m.notesFilter.query = ui.notesSearch.value.trim().toLowerCase();
        this.renderNotes(m);
      });
      ui.notesSearch.addEventListener("keydown", (e) => e.stopPropagation());
      ui.notesFilterBar = h("div", { cls: "pdf-studio-filter-row" });
      ui.notesList = h("div", { cls: "pdf-studio-notes" });
      const notesPane = h("div", { cls: "pdf-studio-pane", data: { pane: "notes" } }, [
        h("div", { cls: "pdf-studio-row" }, [
          actionBtn("exportFile", "Sync Note", () => void this.exportMarkdown(m), "is-wide pdf-studio-act-export"),
          actionBtn("search", "All Vault", () => new HighlightSearchModal(this.app, this).open(), "pdf-studio-act-search")
        ]),
        ui.notesSearch,
        ui.notesFilterBar,
        ui.notesList
      ]);
      ui.panes = { tools: toolsPane, notes: notesPane };
      ui.drawer = h("div", { cls: "pdf-studio-drawer" }, [header, libCard, quick, tabs, toolsPane, notesPane]);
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
          if (mode === "note") {
            this.openSelectionPopover(m, snap, { focusNote: true });
            return;
          }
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
    refreshDrawerLibrary(m) {
      const ui = m.ui;
      if (!ui.libStatus) return;
      const path = this.pathOf(m);
      if (!path) return;
      const entry = this.ensureLibraryEntry(path, m.viewer && m.viewer.pagesCount || 0);
      if (ui.libStatus.value !== entry.status) ui.libStatus.value = entry.status;
      const cur = entry.currentPage || 1;
      const total = entry.totalPages || 0;
      const pct = entry.status === "completed" ? 100 : total > 0 ? Math.min(100, Math.round(cur / total * 100)) : 0;
      ui.libPageLabel.textContent = total > 0 ? `Page ${cur} / ${total} (${pct}%)` : `Page ${cur}`;
      ui.libProgressFill.style.width = `${pct}%`;
      ui.libTimeLabel.textContent = `${Math.round(entry.readingTimeMinutes || 0)}m read`;
    }
    refreshDrawer(m) {
      const ui = m.ui;
      if (!ui.drawer) return;
      this.refreshDrawerLibrary(m);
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
      const allItems = this.sortedAnnotations(path);
      const allAnnotated = allItems.filter((a) => a.note || a.tags && a.tags.length > 0);
      ui.tabs.notes.textContent = `Notes (${allAnnotated.length})`;
      if (ui.notesFilterBar) {
        ui.notesFilterBar.replaceChildren();
        const colors = Array.from(new Set(allItems.map((a) => a.color).filter(Boolean)));
        for (const hex of colors.slice(0, 6)) {
          ui.notesFilterBar.appendChild(
            h("button", {
              cls: `pdf-studio-filter-dot${m.notesFilter.color === hex ? " is-active" : ""}`,
              label: `Filter ${colorName(hex)}`,
              style: { "--pdf-studio-color": hex },
              onClick: () => {
                m.notesFilter.color = m.notesFilter.color === hex ? "" : hex;
                this.renderNotes(m);
              }
            })
          );
        }
        const tags = Array.from(new Set(allItems.flatMap((a) => a.tags || [])));
        for (const tg of tags.slice(0, 8)) {
          ui.notesFilterBar.appendChild(
            h("button", {
              cls: `pdf-studio-tag-pill is-clickable${m.notesFilter.tag === tg ? " is-active" : ""}`,
              text: `#${tg}`,
              onClick: () => {
                m.notesFilter.tag = m.notesFilter.tag === tg ? "" : tg;
                this.renderNotes(m);
              }
            })
          );
        }
      }
      const q = m.notesFilter.query;
      const items = allItems.filter((a) => {
        if (!q && !m.notesFilter.color && !m.notesFilter.tag && !a.note && !(a.tags && a.tags.length)) {
          return false;
        }
        if (m.notesFilter.color && a.color !== m.notesFilter.color) return false;
        if (m.notesFilter.tag && !(a.tags || []).includes(m.notesFilter.tag)) return false;
        if (q) {
          const hay = `${a.selectedText} ${a.note} ${(a.tags || []).map((t) => `#${t}`).join(" ")}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
      ui.notesList.replaceChildren();
      if (!items.length) {
        ui.notesList.appendChild(
          h("div", {
            cls: "pdf-studio-empty",
            text: allAnnotated.length ? "No annotations match the active filter." : "No notes or tagged highlights yet. Select text in the PDF to open the popover."
          })
        );
        return;
      }
      for (const a of items) {
        const tagsWrap = a.tags && a.tags.length ? h(
          "div",
          { cls: "pdf-studio-card-tags" },
          a.tags.map((t) => h("span", { cls: "pdf-studio-tag-pill", text: `#${t}` }))
        ) : null;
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
              h("button", { cls: "pdf-studio-icon-btn is-small", icon: ["trash", 13], label: "Delete note", onClick: () => this.removeAnnotations(m, [a.id]) })
            ]),
            tagsWrap,
            a.selectedText ? h("div", { cls: "pdf-studio-note-quote", text: a.selectedText }) : null,
            a.note ? h("div", { cls: "pdf-studio-note-body", text: a.note }) : null
          ]
        );
        card.addEventListener("click", () => this.jumpTo(m, a.id));
        ui.notesList.appendChild(card);
      }
    }
  }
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
      new Setting(containerEl).setName("Floating selection popover").setDesc("Show the context-aware Rosewater popover when selecting PDF text in Select mode.").addToggle(
        (tg) => tg.setValue(Boolean(this.plugin.settings.enableSelectionPopover)).onChange((val) => {
          this.plugin.settings.enableSelectionPopover = val;
          this.plugin.scheduleSave();
        })
      );
      new Setting(containerEl).setName("Quick-tag chips").setDesc("Comma-separated 1-click tag chips shown in the selection popover and note editor.").addText(
        (tx) => tx.setValue((this.plugin.settings.quickTagChips || DEFAULT_QUICK_TAGS).join(", ")).onChange((val) => {
          const parsed = parseTags(val);
          this.plugin.settings.quickTagChips = parsed.length ? parsed : DEFAULT_QUICK_TAGS.slice();
          this.plugin.scheduleSave();
        })
      );
      new Setting(containerEl).setName("Auto-open drawer on PDF load").setDesc("Automatically slide open the PDF drawer whenever opening a PDF.").addToggle(
        (tg) => tg.setValue(Boolean(this.plugin.settings.autoOpenDrawer)).onChange((val) => {
          this.plugin.settings.autoOpenDrawer = val;
          this.plugin.scheduleSave();
        })
      );
      new Setting(containerEl).setName("Offline Library & Markdown Sync").setHeading();
      new Setting(containerEl).setName("Auto-resume at last read page").setDesc("Restore saved reading page automatically when reopening a PDF offline.").addToggle(
        (tg) => tg.setValue(Boolean(this.plugin.settings.autoResumeReading)).onChange((val) => {
          this.plugin.settings.autoResumeReading = val;
          this.plugin.scheduleSave();
        })
      );
      new Setting(containerEl).setName("Live companion Markdown note sync").setDesc("Sync highlights, tags, and progress into fenced blocks inside vault Markdown notes without reloading PDFs.").addToggle(
        (tg) => tg.setValue(Boolean(this.plugin.settings.syncCompanionNotes)).onChange((val) => {
          this.plugin.settings.syncCompanionNotes = val;
          this.plugin.scheduleSave();
        })
      );
      new Setting(containerEl).setName("Companion notes folder").setDesc("Vault folder where synced book/paper Markdown notes are stored.").addText(
        (tx) => tx.setValue(this.plugin.settings.libraryNotesFolder || "Library/Notes").onChange((val) => {
          this.plugin.settings.libraryNotesFolder = normalizeSpace(val).replace(/^\/+|\/+$/g, "") || "Library/Notes";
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
      new Setting(containerEl).setName("Reset defaults").setDesc("Restore default settings without deleting saved annotations or library progress.").addButton(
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
