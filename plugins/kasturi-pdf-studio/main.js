"use strict";

// src/main.js
var import_obsidian6 = require("obsidian");

// src/constants.js
var VIEW_TYPE_KASTURI_SIDEBAR = "kasturi-studio-sidebar";
var VIEW_TYPE_KASTURI_LIBRARY = "kasturi-library-sidebar";
var DEFAULT_QUICK_TAGS = ["definition", "question", "thesis", "results", "compute", "insight"];
var OBSERVATION_TYPES = [
  { id: "note", label: "Note", short: "Note", color: "#a69b9f" },
  { id: "claim", label: "Claim", short: "Claim", color: "#f5e0dc" },
  { id: "evidence", label: "Evidence", short: "Evid", color: "#8ce99a" },
  { id: "method", label: "Method", short: "Method", color: "#74c0fc" },
  { id: "question", label: "Question", short: "Q", color: "#ffe066" },
  { id: "limitation", label: "Limitation", short: "Limit", color: "#ff8787" }
];
function normalizeObservationType(raw) {
  const s = String(raw || "").trim().toLowerCase();
  const match = OBSERVATION_TYPES.find((o) => o.id === s || o.label.toLowerCase() === s || o.short.toLowerCase() === s);
  return match ? match.id : "note";
}
function observationMeta(id) {
  const norm = normalizeObservationType(id);
  return OBSERVATION_TYPES.find((o) => o.id === norm) || OBSERVATION_TYPES[0];
}
var DEFAULT_SETTINGS = {
  color: "#f5e0dc",
  opacity: 0.45,
  paperMode: "default",
  autoOpenDrawer: true,
  recentColors: ["#f5e0dc", "#ffe066", "#8ce99a"],
  enableSelectionPopover: true,
  autoResumeReading: true,
  syncCompanionNotes: true,
  libraryNotesFolder: "Library/Notes",
  deliverablesFolder: "Library/Deliverables",
  shareablesFolder: "Attachments/Shareables",
  quickTagChips: DEFAULT_QUICK_TAGS.slice()
};
var PALETTE = [
  { name: "Kasturi Rosewater", hex: "#f5e0dc" },
  { name: "Warm Canary", hex: "#ffe066" },
  { name: "Mint Sage", hex: "#8ce99a" },
  { name: "Sky Mist", hex: "#74c0fc" },
  { name: "Soft Lavender", hex: "#b197fc" },
  { name: "Sunset Peach", hex: "#ffa94d" },
  { name: "Coral Blush", hex: "#ff8787" },
  { name: "Emerald", hex: "#0bb57d" },
  { name: "Electric Blue", hex: "#2f7cf6" },
  { name: "Royal Purple", hex: "#8e44ec" },
  { name: "Buttercream", hex: "#fef08a" },
  { name: "Soft Peach", hex: "#fed7aa" },
  { name: "Rose Quartz", hex: "#fbcfe8" },
  { name: "Mint Frost", hex: "#bbf7d0" },
  { name: "Sage Leaf", hex: "#a7f3d0" },
  { name: "Seafoam", hex: "#99f6e4" },
  { name: "Ice Sky", hex: "#bae6fd" },
  { name: "Periwinkle", hex: "#c7d2fe" },
  { name: "Lilac Mist", hex: "#f5d0fe" },
  { name: "Classic Gold", hex: "#ffd000" }
];
var POPOVER_SWATCHES = PALETTE.slice(0, 5);
var INK_BAR_SWATCHES = PALETTE.slice(0, 6);
var LIBRARY_STATUSES = ["unread", "reading", "completed", "reference"];
var ANNOTATING_MODES = ["highlight", "underline", "note"];
var SAVE_DEBOUNCE_MS = 300;
var SYNC_DEBOUNCE_MS = 600;
var MAX_HISTORY = 200;
var CACHE_TTL_MS = 6e4;
var FENCE_START = "<!-- kasturi-annotations:start -->";
var FENCE_END = "<!-- kasturi-annotations:end -->";
var SVG_NS = "http://www.w3.org/2000/svg";
var ICON_SHAPES = {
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
  layoutDashboard: [
    ["rect", { width: "7", height: "9", x: "3", y: "3", rx: "1" }],
    ["rect", { width: "7", height: "5", x: "14", y: "3", rx: "1" }],
    ["rect", { width: "7", height: "9", x: "14", y: "12", rx: "1" }],
    ["rect", { width: "7", height: "5", x: "3", y: "16", rx: "1" }]
  ],
  home: [
    ["path", { d: "M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" }],
    ["path", { d: "M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }]
  ],
  link: [
    ["path", { d: "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" }],
    ["path", { d: "M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" }]
  ],
  search: [
    ["circle", { cx: "11", cy: "11", r: "8" }],
    ["path", { d: "m21 21-4.3-4.3" }]
  ],
  sparkles: [
    ["path", { d: "M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" }]
  ],
  share: [
    ["circle", { cx: "18", cy: "5", r: "3" }],
    ["circle", { cx: "6", cy: "12", r: "3" }],
    ["circle", { cx: "18", cy: "19", r: "3" }],
    ["line", { x1: "8.59", x2: "15.42", y1: "13.51", y2: "17.49" }],
    ["line", { x1: "15.41", x2: "8.59", y1: "6.51", y2: "10.49" }]
  ],
  sidebar: [
    ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2" }],
    ["path", { d: "M15 3v18" }]
  ],
  expand: [
    ["path", { d: "M15 3h6v6" }],
    ["path", { d: "M9 21H3v-6" }],
    ["path", { d: "m21 3-7 7" }],
    ["path", { d: "m3 21 7-7" }]
  ],
  matrix: [
    ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2" }],
    ["path", { d: "M3 9h18" }],
    ["path", { d: "M9 21V9" }]
  ],
  cards: [
    ["rect", { width: "16", height: "12", x: "4", y: "6", rx: "2" }],
    ["path", { d: "M8 6V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2" }]
  ],
  chevronLeft: [["path", { d: "m15 18-6-6 6-6" }]],
  chevronRight: [["path", { d: "m9 18 6-6-6-6" }]],
  plus: [
    ["path", { d: "M5 12h14" }],
    ["path", { d: "M12 5v14" }]
  ],
  copy: [
    ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2" }],
    ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" }]
  ],
  refresh: [
    ["path", { d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" }],
    ["path", { d: "M21 3v5h-5" }]
  ],
  menu: [
    ["line", { x1: "4", x2: "20", y1: "6", y2: "6" }],
    ["line", { x1: "4", x2: "20", y1: "12", y2: "12" }],
    ["line", { x1: "4", x2: "20", y1: "18", y2: "18" }]
  ],
  sliders: [
    ["line", { x1: "4", x2: "14", y1: "6", y2: "6" }],
    ["line", { x1: "18", x2: "20", y1: "6", y2: "6" }],
    ["line", { x1: "4", x2: "8", y1: "12", y2: "12" }],
    ["line", { x1: "12", x2: "20", y1: "12", y2: "12" }],
    ["line", { x1: "4", x2: "16", y1: "18", y2: "18" }],
    ["circle", { cx: "16", cy: "6", r: "2" }],
    ["circle", { cx: "10", cy: "12", r: "2" }],
    ["circle", { cx: "18", cy: "18", r: "2" }]
  ],
  layers: [
    ["path", { d: "m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z" }],
    ["path", { d: "m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65" }],
    ["path", { d: "m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65" }]
  ]
};
function createIconEl(name, size = 16) {
  const doc = typeof activeDocument !== "undefined" ? activeDocument : document;
  const svg = doc.createElementNS(SVG_NS, "svg");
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
    const node = doc.createElementNS(SVG_NS, shape);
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
function hexToRgba(hex, alpha = 0.45) {
  const raw = String(hex || "#f5e0dc").trim().replace(/^#/, "");
  const norm = raw.length === 3 ? raw.split("").map((ch) => ch + ch).join("") : raw;
  const parsed = /^[0-9a-fA-F]{6}$/.test(norm) ? parseInt(norm, 16) : 16113884;
  const r = parsed >> 16 & 255;
  const g = parsed >> 8 & 255;
  const b = parsed & 255;
  const a = Math.round(Math.min(1, Math.max(0, Number(alpha) || 0)) * 1e3) / 1e3;
  return `rgba(${r}, ${g}, ${b}, ${a})`;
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
  const doc = typeof activeDocument !== "undefined" ? activeDocument : document;
  const el = doc.createElement(tag);
  if (tag === "button") el.type = "button";
  if (opts.cls) el.className = opts.cls;
  if (opts.icon) el.appendChild(createIconEl(opts.icon[0], opts.icon[1]));
  if (opts.text != null) el.appendChild(doc.createTextNode(String(opts.text)));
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

// src/popover.js
var import_obsidian = require("obsidian");
function buildQuickTagRow(quickTags, tagInput) {
  const chipBtns = [];
  const chipRow = h("div", { cls: "pdf-studio-chips" });
  const syncChips = () => {
    const active = new Set(parseTags(tagInput.value));
    for (const c of chipBtns) c.classList.toggle("is-active", active.has(c.dataset.tag));
  };
  for (const rawTag of quickTags || DEFAULT_QUICK_TAGS) {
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
        syncChips();
      }
    });
    chipBtns.push(chip);
    chipRow.appendChild(chip);
  }
  tagInput.addEventListener("input", syncChips);
  syncChips();
  return { chipRow, syncChips };
}
function buildObservationRow(initialType, onChange) {
  let current = normalizeObservationType(initialType);
  const obsRow = h("div", { cls: "pdf-studio-obs-row" });
  const btns = [];
  const sync = () => {
    for (const b of btns) b.classList.toggle("is-active", b.dataset.obs === current);
  };
  for (const obs of OBSERVATION_TYPES) {
    const btn = h("button", {
      cls: "pdf-studio-obs-pill",
      text: obs.label,
      data: { obs: obs.id },
      title: `Classify as ${obs.label}`,
      style: { "--pdf-studio-obs-color": obs.color },
      onClick: () => {
        current = obs.id;
        sync();
        if (onChange) onChange(current);
      }
    });
    btns.push(btn);
    obsRow.appendChild(btn);
  }
  sync();
  return { obsRow, getValue: () => current };
}
function computeSafeBounds(m) {
  const outerRect = m && m.container ? m.container.getBoundingClientRect() : null;
  const vcRect = m && m.viewerContainer ? m.viewerContainer.getBoundingClientRect() : null;
  const base = outerRect && vcRect ? {
    left: Math.max(outerRect.left, vcRect.left),
    top: Math.max(outerRect.top, vcRect.top),
    right: Math.min(outerRect.right, vcRect.right),
    bottom: Math.min(outerRect.bottom, vcRect.bottom)
  } : outerRect || vcRect || { left: 0, top: 0, right: 800, bottom: 600 };
  let top = base.top;
  const tb = m && m.container && m.container.querySelector(".pdf-toolbar");
  if (tb) {
    const tbRect = tb.getBoundingClientRect();
    if (tbRect && tbRect.height > 0) top = Math.max(top, tbRect.bottom + 6);
  }
  return {
    left: base.left,
    top,
    right: Math.max(base.left, base.right),
    bottom: Math.max(top, base.bottom),
    width: Math.max(0, base.right - base.left),
    height: Math.max(0, base.bottom - top)
  };
}
function applyClampedBox(m, el, desiredViewportLeft, desiredViewportTop, fallbackW, fallbackH) {
  if (!el) return;
  const bounds = computeSafeBounds(m);
  const pad = 8;
  const rect = el.getBoundingClientRect();
  const elW = rect.width || fallbackW;
  const elH = rect.height || fallbackH;
  const minLeft = bounds.left + pad;
  const maxLeft = Math.max(minLeft, bounds.right - elW - pad);
  const minTop = bounds.top;
  const maxTop = Math.max(minTop, bounds.bottom - elH - pad);
  const vLeft = Math.min(Math.max(minLeft, desiredViewportLeft), maxLeft);
  const vTop = Math.min(Math.max(minTop, desiredViewportTop), maxTop);
  const op = el.offsetParent || el.parentElement;
  const opRect = op ? op.getBoundingClientRect() : { left: 0, top: 0 };
  const opLeft = vLeft - opRect.left - (op ? op.clientLeft || 0 : 0) + (op ? op.scrollLeft || 0 : 0);
  const opTop = vTop - opRect.top - (op ? op.clientTop || 0 : 0) + (op ? op.scrollTop || 0 : 0);
  el.style.left = `${Math.round(opLeft)}px`;
  el.style.top = `${Math.round(opTop)}px`;
  el.style.right = "auto";
}
function getLiveAnchorRect(anchorOrSnap) {
  if (!anchorOrSnap) return null;
  if (anchorOrSnap.anchorRange && typeof anchorOrSnap.anchorRange.getBoundingClientRect === "function") {
    try {
      const live = anchorOrSnap.anchorRange.getBoundingClientRect();
      if (live && (live.width > 0 || live.height > 0)) return live;
    } catch (_e) {
    }
  }
  return anchorOrSnap.anchorRect || anchorOrSnap;
}
function attachFloatingObservers(m, cleanupKey, repositionFn) {
  if (!m || !m.ui) return;
  if (typeof m.ui[cleanupKey] === "function") {
    m.ui[cleanupKey]();
    m.ui[cleanupKey] = null;
  }
  const cleanups = [];
  if (typeof ResizeObserver === "function") {
    const ro = new ResizeObserver(() => repositionFn());
    if (m.container) ro.observe(m.container);
    if (m.viewerContainer && m.viewerContainer !== m.container) ro.observe(m.viewerContainer);
    cleanups.push(() => ro.disconnect());
  }
  if (m.viewerContainer) {
    const onScroll = () => repositionFn();
    m.viewerContainer.addEventListener("scroll", onScroll, { passive: true });
    cleanups.push(() => m.viewerContainer.removeEventListener("scroll", onScroll));
  }
  m.ui[cleanupKey] = () => {
    for (const fn of cleanups) {
      try {
        fn();
      } catch (_e) {
      }
    }
  };
}
function positionPopover(m, popover, anchorOrSnap) {
  const host = m && (m.viewerContainer || m.container) || null;
  if (!host || !popover) return;
  const bounds = computeSafeBounds(m);
  const popRect = popover.getBoundingClientRect();
  const expanded = popover.classList.contains("is-expanded");
  const popW = popRect.width || (expanded ? 276 : 228);
  const popH = popRect.height || (expanded ? 196 : 36);
  const pad = 8;
  let vLeft = bounds.left + Math.max(pad, (bounds.width - popW) / 2);
  let vTop = bounds.top + 4;
  const anchorRect = getLiveAnchorRect(anchorOrSnap);
  if (anchorRect) {
    const centerX = (anchorRect.left + anchorRect.right) / 2;
    vLeft = centerX - popW / 2;
    if (anchorRect.top - popH - 6 >= bounds.top) {
      vTop = anchorRect.top - popH - 6;
    } else if (anchorRect.bottom + 6 + popH <= bounds.bottom - pad) {
      vTop = anchorRect.bottom + 6;
    } else {
      vTop = bounds.bottom - popH - pad;
    }
  }
  applyClampedBox(m, popover, vLeft, vTop, popW, popH);
}
function positionNoteEditor(m, editor, id) {
  if (!m || !editor) return;
  const bounds = computeSafeBounds(m);
  const edRect = editor.getBoundingClientRect();
  const edW = edRect.width || 280;
  const edH = edRect.height || 240;
  let desiredLeft = bounds.right - edW - 10;
  let desiredTop = bounds.top + 4;
  const pin = id && m.pdfViewerEl ? m.pdfViewerEl.querySelector(`.pdf-studio-pin[data-id="${id}"]`) : null;
  if (pin) {
    const pr = pin.getBoundingClientRect();
    if (pr && pr.height > 0) desiredTop = pr.top - 12;
  }
  applyClampedBox(m, editor, desiredLeft, desiredTop, edW, edH);
}
function closeSelectionPopover(m) {
  if (m && m.ui && typeof m.ui.popoverCleanup === "function") {
    m.ui.popoverCleanup();
    m.ui.popoverCleanup = null;
  }
  if (m && m.ui && m.ui.popover) m.ui.popover.remove();
  if (m && m.ui) m.ui.popover = null;
}
function openSelectionPopover(plugin, m, snap, opts = {}) {
  if (!snap || !m.viewerContainer) return null;
  closeSelectionPopover(m);
  let markType = opts.type === "underline" || plugin.toolMode === "underline" ? "underline" : "highlight";
  let activeColor = opts.color || plugin.settings.color;
  let expanded = Boolean(opts.expanded || opts.focusNote);
  const noteInput = h("textarea", { cls: "pdf-studio-popover-note" });
  noteInput.placeholder = "Observation or note...";
  noteInput.rows = 2;
  const tagInput = h("input", { cls: "pdf-studio-popover-tags" });
  tagInput.type = "text";
  tagInput.placeholder = "#tags (comma separated)";
  const { obsRow, getValue: getObservationType } = buildObservationRow(opts.observationType || "note");
  const { chipRow } = buildQuickTagRow(plugin.settings.quickTagChips, tagInput);
  const swatchBtns = [];
  const updateSwatches = () => {
    for (const b of swatchBtns) {
      b.classList.toggle("is-active", b.dataset.color.toLowerCase() === activeColor.toLowerCase());
    }
  };
  const commitHighlight = async (colorOverride, typeOverride, copyAfter = false, includeFields = false) => {
    const color = colorOverride || activeColor;
    const type = typeOverride || markType;
    const noteText = includeFields && normalizeSpace(noteInput.value) ? noteInput.value.trim() : "";
    const tags = includeFields ? parseTags(tagInput.value) : [];
    const observationType = includeFields ? getObservationType() : "note";
    const items = plugin.applySnapshot(m, snap, type, {
      color,
      note: noteText,
      tags,
      observationType,
      openNote: false
    });
    closeSelectionPopover(m);
    if (copyAfter && items && items.length) {
      const path = plugin.pathOf(m);
      const page = items[0].page;
      const obsLabel = observationMeta(observationType).label;
      const link = `[[${path}#page=${page}|p. ${page}]]`;
      const payload = noteText ? `> [!quote] ${obsLabel} \xB7 ${link}
> ${snap.text}
>
> **Note:** ${noteText}` : `> ${snap.text}
> \u2014 ${link}`;
      await plugin.copyText(payload);
      new import_obsidian.Notice("Highlighted & copied link");
    }
    return items;
  };
  const modeBtn = h(
    "button",
    {
      cls: `pdf-studio-popover-mode${markType === "underline" ? " is-underline" : ""}`,
      title: "Toggle Highlight / Underline",
      label: "Toggle Highlight or Underline",
      onClick: () => {
        if (!expanded) {
          void commitHighlight(activeColor, "underline", false, false);
          return;
        }
        markType = markType === "highlight" ? "underline" : "highlight";
        modeBtn.replaceChildren(createIconEl(markType === "underline" ? "underline" : "highlighter", 13));
        modeBtn.classList.toggle("is-underline", markType === "underline");
      }
    },
    [createIconEl(markType === "underline" ? "underline" : "highlighter", 13)]
  );
  const swatchStrip = h("div", { cls: "pdf-studio-popover-swatches" });
  for (const sw of POPOVER_SWATCHES) {
    const btn = h("button", {
      cls: "pdf-studio-popover-swatch",
      label: sw.name,
      title: expanded ? sw.name : `Highlight (${sw.name})`,
      data: { color: sw.hex },
      style: { "--pdf-studio-color": sw.hex },
      onClick: () => {
        activeColor = sw.hex;
        plugin.setColor(sw.hex);
        updateSwatches();
        if (!expanded) {
          void commitHighlight(sw.hex, markType, false, false);
        }
      }
    });
    swatchBtns.push(btn);
    swatchStrip.appendChild(btn);
  }
  updateSwatches();
  const bodyWrap = h("div", { cls: "pdf-studio-popover-body" }, [
    obsRow,
    noteInput,
    tagInput,
    chipRow,
    h("div", { cls: "pdf-studio-popover-foot" }, [
      h("button", {
        cls: "pdf-studio-btn is-small",
        text: "Cancel",
        onClick: () => closeSelectionPopover(m)
      }),
      h("span", { cls: "pdf-studio-spacer" }),
      h("button", {
        cls: "pdf-studio-icon-btn is-small",
        icon: ["link", 13],
        label: "Save & Copy Link",
        title: "Save & Copy Obsidian Link",
        onClick: () => void commitHighlight(activeColor, markType, true, true)
      }),
      h("button", {
        cls: "pdf-studio-btn is-small is-primary pdf-studio-popover-save",
        text: "Save",
        onClick: () => void commitHighlight(activeColor, markType, false, true)
      })
    ])
  ]);
  let popover = null;
  let expandBtn = null;
  const syncExpanded = () => {
    if (popover) popover.classList.toggle("is-expanded", expanded);
    if (expandBtn) expandBtn.classList.toggle("is-active", expanded);
    bodyWrap.style.display = expanded ? "flex" : "none";
    for (const b of swatchBtns) {
      b.title = expanded ? b.getAttribute("aria-label") : `Highlight (${b.getAttribute("aria-label")})`;
    }
    if (popover) positionPopover(m, popover, snap);
  };
  expandBtn = h(
    "button",
    {
      cls: "pdf-studio-popover-expand",
      title: "Add Observation, Note & Tags",
      label: "Expand observation and note editor",
      onClick: () => {
        expanded = !expanded;
        syncExpanded();
      }
    },
    [createIconEl("note", 13), h("span", { text: "Obs" })]
  );
  const quickCopyBtn = h("button", {
    cls: "pdf-studio-icon-btn is-small",
    icon: ["quote", 12],
    label: "Highlight & Copy Quote",
    title: "Highlight & Copy Quote",
    onClick: () => void commitHighlight(activeColor, markType, true, expanded)
  });
  const sidebarFocusBtn = h("button", {
    cls: "pdf-studio-icon-btn is-small",
    icon: ["sidebar", 12],
    label: "Open Kasturi Right Sidebar",
    title: "Open Right Sidebar Studio",
    onClick: () => {
      if (plugin && typeof plugin.openSidebarTab === "function") void plugin.openSidebarTab("notes");
    }
  });
  popover = h("div", { cls: `pdf-studio-popover${expanded ? " is-expanded" : ""}` }, [
    h("div", { cls: "pdf-studio-popover-head" }, [
      swatchStrip,
      modeBtn,
      expandBtn,
      quickCopyBtn,
      sidebarFocusBtn
    ]),
    bodyWrap
  ]);
  popover.addEventListener("mousedown", (e) => {
    if (!(e.target.closest && e.target.closest("input, textarea, select"))) e.preventDefault();
    e.stopPropagation();
  });
  const onInputKey = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      closeSelectionPopover(m);
    } else if (e.key === "Enter" && (e.ctrlKey || e.metaKey || e.target === tagInput)) {
      e.preventDefault();
      void commitHighlight(activeColor, markType, false, true);
    }
    e.stopPropagation();
  };
  noteInput.addEventListener("keydown", onInputKey);
  tagInput.addEventListener("keydown", onInputKey);
  m.viewerContainer.appendChild(popover);
  m.ui.popover = popover;
  syncExpanded();
  attachFloatingObservers(m, "popoverCleanup", () => {
    if (m.ui.popover) positionPopover(m, m.ui.popover, snap);
  });
  if (opts.focusNote) noteInput.focus();
  return popover;
}
function closeNoteEditor(m) {
  if (m && m.ui && typeof m.ui.noteEditorCleanup === "function") {
    m.ui.noteEditorCleanup();
    m.ui.noteEditorCleanup = null;
  }
  if (m && m.ui && m.ui.noteEditor) m.ui.noteEditor.remove();
  if (m && m.ui) m.ui.noteEditor = null;
}
function openNoteEditor(plugin, m, id) {
  const a = plugin.find(plugin.pathOf(m), id);
  if (!a) return;
  if (plugin && typeof plugin.editInSidebar === "function" && plugin.editInSidebar(plugin.pathOf(m), id)) {
    return;
  }
  plugin.closeNoteEditor(m);
  const textarea = h("textarea", { cls: "pdf-studio-note-input" });
  textarea.placeholder = "Write an observation or note about this passage\u2026";
  textarea.value = a.note || "";
  const tagInput = h("input", { cls: "pdf-studio-popover-tags" });
  tagInput.type = "text";
  tagInput.placeholder = "#tags (comma separated)";
  tagInput.value = formatTagsCsv(a.tags || []);
  const { obsRow, getValue: getObservationType } = buildObservationRow(a.observationType || "note");
  const { chipRow } = buildQuickTagRow(plugin.settings.quickTagChips, tagInput);
  const editor = h("div", { cls: "pdf-studio-note-editor", data: { id } }, [
    h("div", { cls: "pdf-studio-note-editor-head" }, [
      h("span", { cls: "pdf-studio-note-editor-title" }, [
        createIconEl("note", 13),
        h("span", { text: `${observationMeta(a.observationType).label} \xB7 p.${a.page}` })
      ]),
      h("button", { cls: "pdf-studio-icon-btn is-small", icon: ["close", 13], label: "Close", onClick: () => plugin.closeNoteEditor(m) })
    ]),
    h("div", { cls: "pdf-studio-note-editor-quote", text: a.selectedText, style: { "--pdf-studio-color": a.color } }),
    obsRow,
    textarea,
    tagInput,
    chipRow,
    h("div", { cls: "pdf-studio-note-editor-foot" }, [
      a.note ? h("button", {
        cls: "pdf-studio-btn is-small is-danger",
        text: "Delete",
        onClick: () => plugin.saveNote(m, id, "", a.tags, getObservationType())
      }) : null,
      h("span", { cls: "pdf-studio-spacer" }),
      h("button", { cls: "pdf-studio-btn is-small", text: "Cancel", onClick: () => plugin.closeNoteEditor(m) }),
      h("button", {
        cls: "pdf-studio-btn is-small is-primary pdf-studio-note-save",
        text: "Save",
        onClick: () => plugin.saveNote(m, id, textarea.value, tagInput.value, getObservationType())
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
      plugin.closeNoteEditor(m);
    } else if (e.key === "Enter" && (e.ctrlKey || e.metaKey || e.target === tagInput)) {
      e.preventDefault();
      plugin.saveNote(m, id, textarea.value, tagInput.value, getObservationType());
    }
    e.stopPropagation();
  };
  textarea.addEventListener("keydown", onEdKey);
  tagInput.addEventListener("keydown", onEdKey);
  m.container.appendChild(editor);
  m.ui.noteEditor = editor;
  m.editingId = id;
  positionNoteEditor(m, editor, id);
  attachFloatingObservers(m, "noteEditorCleanup", () => {
    if (m.ui.noteEditor) positionNoteEditor(m, m.ui.noteEditor, id);
  });
  textarea.focus();
}

// src/library-sync.js
var import_obsidian2 = require("obsidian");
function defaultLibraryEntry(path, folder) {
  const title = basenameOf(path);
  const cleanFolder = normalizeSpace(folder || DEFAULT_SETTINGS.libraryNotesFolder).replace(/^\/+|\/+$/g, "") || "Library/Notes";
  return {
    title,
    author: "",
    year: "",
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
  settings.deliverablesFolder = normalizeSpace(settings.deliverablesFolder || DEFAULT_SETTINGS.deliverablesFolder).replace(/^\/+|\/+$/g, "") || "Library/Deliverables";
  settings.shareablesFolder = normalizeSpace(settings.shareablesFolder || DEFAULT_SETTINGS.shareablesFolder).replace(/^\/+|\/+$/g, "") || "Attachments/Shareables";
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
        observationType: normalizeObservationType(x.observationType),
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
      a.observationType = normalizeObservationType(a.observationType);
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
function ensureLibraryEntry(plugin, path, totalPages = 0) {
  if (!path) return null;
  if (!plugin.store.library[path]) {
    plugin.store.library[path] = defaultLibraryEntry(path, plugin.settings.libraryNotesFolder);
  }
  const entry = plugin.store.library[path];
  if (totalPages > 0 && entry.totalPages !== totalPages) {
    entry.totalPages = totalPages;
  }
  return entry;
}
function setLibraryStatus(plugin, path, status) {
  if (!path || !LIBRARY_STATUSES.includes(status)) return;
  const entry = ensureLibraryEntry(plugin, path);
  entry.status = status;
  entry.lastReadAt = Date.now();
  plugin.scheduleSave();
  scheduleNoteSync(plugin, path);
  plugin.refreshAll();
}
function tickReadingTime(plugin) {
  if (Date.now() - plugin.lastActiveInteraction > 6e4) return;
  const m = plugin.activeMount();
  if (!m) return;
  const path = plugin.pathOf(m);
  if (!path) return;
  const entry = ensureLibraryEntry(plugin, path, m.viewer && m.viewer.pagesCount || 0);
  entry.readingTimeMinutes = Math.round(((entry.readingTimeMinutes || 0) + 0.5) * 10) / 10;
  entry.lastReadAt = Date.now();
  plugin.scheduleSave(2e3);
  if (typeof plugin.updateActivePdfProgress === "function") {
    plugin.updateActivePdfProgress(path);
  }
}
function handlePagesInit(plugin, m) {
  const path = plugin.pathOf(m);
  if (!path) return;
  const total = m.viewer && m.viewer.pagesCount || 0;
  const entry = ensureLibraryEntry(plugin, path, total);
  entry.lastReadAt = Date.now();
  const pendingJump = plugin.pendingPageJumps && plugin.pendingPageJumps.get(path);
  if (pendingJump && pendingJump > 1) {
    plugin.pendingPageJumps.delete(path);
    m.resumedForPath = path;
    const target = total > 0 ? Math.min(pendingJump, total) : pendingJump;
    if (!total || target <= total) {
      m.viewer.currentPageNumber = target;
    }
    plugin.scheduleSave(1500);
    return;
  }
  const state = m.leaf.getViewState ? m.leaf.getViewState().state : null;
  const explicitPage = state && typeof state.page === "number" && state.page > 1 ? state.page : 0;
  if (plugin.settings.autoResumeReading && !explicitPage && m.resumedForPath !== path && entry.currentPage > 1 && (!total || entry.currentPage <= total) && m.viewer.currentPageNumber === 1) {
    m.resumedForPath = path;
    const target = total ? Math.min(entry.currentPage, total) : entry.currentPage;
    m.viewer.currentPageNumber = target;
    new import_obsidian2.Notice(`Resumed on page ${target}${total ? ` of ${total}` : ""}`);
  } else {
    m.resumedForPath = path;
  }
  plugin.scheduleSave(1500);
}
function handlePageChanging(plugin, m, pageNumber) {
  const path = plugin.pathOf(m);
  const page = Number(pageNumber || m.viewer && m.viewer.currentPageNumber || 0);
  if (!path || !page) return;
  const total = m.viewer && m.viewer.pagesCount || 0;
  const entry = ensureLibraryEntry(plugin, path, total);
  entry.currentPage = page;
  entry.lastReadAt = Date.now();
  if (entry.status === "unread" && page > 1) entry.status = "reading";
  plugin.scheduleSave(2e3);
  if (typeof plugin.updateActivePdfProgress === "function") {
    plugin.updateActivePdfProgress(path);
  }
}
function buildFencedAnnotations(plugin, path) {
  const items = plugin.sortedAnnotations(path);
  const lines = [FENCE_START, ""];
  if (!items.length) {
    lines.push("_No highlights or observations yet._", "");
  } else {
    let page = null;
    for (const a of items) {
      if (a.page !== page) {
        page = a.page;
        lines.push(`## Page ${a.page}`, "");
      }
      const kind = a.type === "underline" ? "Underline" : "Highlight";
      const obsLabel = observationMeta(a.observationType).label;
      const tagText = (a.tags || []).length ? ` \xB7 ${a.tags.map((t) => `#${t}`).join(" ")}` : "";
      lines.push(
        `> [!quote] ${obsLabel} (${kind}) \xB7 ${colorName(a.color)} \xB7 [[${path}#page=${a.page}|p. ${a.page}]]${tagText}`
      );
      if (a.selectedText) lines.push(`> ${a.selectedText}`);
      if (a.note) {
        lines.push(">");
        lines.push(`> **${obsLabel}:** ${a.note.replace(/\n/g, "\n> ")}`);
      }
      lines.push("");
    }
  }
  lines.push(FENCE_END);
  return { block: lines.join("\n"), count: items.length };
}
async function ensureParentFolder(app, filePath) {
  const parts = String(filePath).split("/").slice(0, -1);
  let cur = "";
  for (const part of parts) {
    if (!part) continue;
    cur = cur ? `${cur}/${part}` : part;
    if (!app.vault.getAbstractFileByPath(cur)) {
      try {
        await app.vault.createFolder(cur);
      } catch (_e) {
      }
    }
  }
}
function upsertFrontmatterAndFence(existingContent, path, entry, items, fencedBlock) {
  const total = entry.totalPages || 0;
  const cur = entry.currentPage || 1;
  const pct = entry.status === "completed" ? 100 : total > 0 ? Math.min(100, Math.round(cur / total * 100)) : 0;
  const allTags = Array.from(new Set(["library"].concat(items.flatMap((a) => a.tags || []))));
  const obsCounts = countObservations(items);
  const props = {
    "library-target": `"[[${path}]]"`,
    title: JSON.stringify(entry.title || basenameOf(path)),
    author: JSON.stringify(entry.author || ""),
    year: entry.year ? String(entry.year) : '""',
    status: entry.status || "reading",
    "current-page": String(cur),
    "total-pages": String(total),
    progress: `${pct}%`,
    rating: String(entry.rating || 0),
    "highlights-count": String(items.length),
    "claims-count": String(obsCounts.claim),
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

## Core Synthesis


## Highlights & Research Observations

${fencedBlock}
`;
  } else {
    const sIdx = body.indexOf(FENCE_START);
    const eIdx = body.indexOf(FENCE_END);
    if (sIdx !== -1 && eIdx !== -1 && eIdx > sIdx) {
      body = body.slice(0, sIdx) + fencedBlock + body.slice(eIdx + FENCE_END.length);
    } else {
      body = body.trimEnd() + `

## Highlights & Research Observations

${fencedBlock}
`;
    }
  }
  return `---
${fmLines.join("\n")}
---
${body.startsWith("\n") ? "" : "\n"}${body}`;
}
function scheduleNoteSync(plugin, path) {
  if (!plugin.settings.syncCompanionNotes || !path) return;
  if (plugin.syncTimers.has(path)) window.clearTimeout(plugin.syncTimers.get(path));
  plugin.syncTimers.set(
    path,
    window.setTimeout(() => {
      plugin.syncTimers.delete(path);
      void syncCompanionNote(plugin, path);
    }, SYNC_DEBOUNCE_MS)
  );
}
async function syncCompanionNote(plugin, path) {
  if (!path) return null;
  const entry = ensureLibraryEntry(plugin, path);
  const items = plugin.sortedAnnotations(path);
  const { block } = buildFencedAnnotations(plugin, path);
  const target = entry.notePath || defaultLibraryEntry(path, plugin.settings.libraryNotesFolder).notePath;
  entry.notePath = target;
  await ensureParentFolder(plugin.app, target);
  plugin.syncingNotePaths.add(target);
  try {
    const existing = plugin.app.vault.getAbstractFileByPath(target);
    if (existing) {
      await plugin.app.vault.process(existing, (data) => upsertFrontmatterAndFence(data, path, entry, items, block));
    } else {
      const content = upsertFrontmatterAndFence("", path, entry, items, block);
      await plugin.app.vault.create(target, content);
    }
    return target;
  } finally {
    window.setTimeout(() => plugin.syncingNotePaths.delete(target), 200);
  }
}
function handleMetadataChanged(plugin, file) {
  if (!file || file.extension !== "md" || plugin.syncingNotePaths.has(file.path)) return;
  const cache = plugin.app.metadataCache.getFileCache(file);
  const fm = cache && cache.frontmatter;
  if (!fm) return;
  const targetRaw = fm["library-target"] || fm["annotation-target"];
  if (!targetRaw) return;
  const linkMatch = String(targetRaw).match(/\[\[([^\]|#]+)/);
  const linkTarget = linkMatch ? linkMatch[1] : String(targetRaw).trim();
  const resolved = plugin.app.metadataCache.getFirstLinkpathDest(linkTarget, file.path) || plugin.app.vault.getAbstractFileByPath(linkTarget);
  if (!resolved || resolved.extension !== "pdf") return;
  const entry = ensureLibraryEntry(plugin, resolved.path);
  let dirty = false;
  if (entry.notePath !== file.path) {
    entry.notePath = file.path;
    dirty = true;
  }
  if (fm.status && LIBRARY_STATUSES.includes(String(fm.status)) && entry.status !== String(fm.status)) {
    entry.status = String(fm.status);
    dirty = true;
  }
  const authorVal = typeof fm.author === "string" ? fm.author : Array.isArray(fm.authors) ? fm.authors.join(", ") : null;
  if (authorVal !== null && authorVal !== entry.author) {
    entry.author = authorVal;
    dirty = true;
  }
  if (fm.year != null && String(fm.year) !== String(entry.year || "")) {
    entry.year = String(fm.year);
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
    plugin.scheduleSave();
    plugin.refreshAll();
  }
}
async function scanVaultPdfs(plugin) {
  const pdfs = plugin.app.vault.getFiles().filter((f) => String(f.extension || "").toLowerCase() === "pdf");
  let added = 0;
  for (const f of pdfs) {
    if (!plugin.store.library[f.path]) {
      ensureLibraryEntry(plugin, f.path);
      added++;
    }
    if (plugin.settings.syncCompanionNotes) {
      await syncCompanionNote(plugin, f.path);
    }
  }
  if (added > 0) plugin.scheduleSave();
  return added;
}
function countObservations(items) {
  const counts = {};
  for (const t of OBSERVATION_TYPES) counts[t.id] = 0;
  for (const a of items || []) {
    const k = normalizeObservationType(a.observationType);
    counts[k] = (counts[k] || 0) + 1;
  }
  return counts;
}
function getLibrarySummary(plugin) {
  const items = [];
  for (const [path, entry] of Object.entries(plugin.store.library || {})) {
    const anns = plugin.peek(path);
    const total = entry.totalPages || 0;
    const cur = entry.currentPage || 1;
    const pct = total > 0 ? Math.min(100, Math.round(cur / total * 100)) : 0;
    items.push({
      ...entry,
      path,
      percentComplete: entry.status === "completed" ? 100 : pct,
      annotationsCount: anns.length,
      notesCount: anns.filter((a) => a.note).length,
      observationsBreakdown: countObservations(anns),
      tags: Array.from(new Set(anns.flatMap((a) => a.tags || [])))
    });
  }
  return items;
}

// src/deliverables.js
var import_obsidian3 = require("obsidian");
var HighlightSearchModal = class extends import_obsidian3.FuzzySuggestModal {
  constructor(app, plugin) {
    super(app);
    this.plugin = plugin;
    this.setPlaceholder("Search highlights, @claim/@evidence, notes, #tags, or titles...");
  }
  getItems() {
    const out = [];
    for (const [path, list] of Object.entries(this.plugin.store.annotations || {})) {
      const entry = this.plugin.store.library && this.plugin.store.library[path] || {};
      const title = entry.title || basenameOf(path);
      for (const a of list || []) {
        out.push({ path, title, annotation: a });
      }
    }
    return out.sort((a, b) => (b.annotation.updatedAt || 0) - (a.annotation.updatedAt || 0));
  }
  getItemText(item) {
    const a = item.annotation;
    const obs = `@${normalizeObservationType(a.observationType)}`;
    const tagStr = (a.tags || []).map((t) => `#${t}`).join(" ");
    return `${item.title} p.${a.page} ${obs} ${a.selectedText || ""} ${a.note || ""} ${tagStr}`;
  }
  renderSuggestion(match, el) {
    const { item } = match;
    const a = item.annotation;
    const obs = observationMeta(a.observationType);
    const wrap = el.createDiv({ cls: "pdf-studio-search-item" });
    const head = wrap.createDiv({ cls: "pdf-studio-search-head" });
    head.createSpan({ cls: "pdf-studio-search-title", text: `${item.title} \xB7 p. ${a.page}` });
    head.createSpan({ cls: "pdf-studio-search-obs", text: obs.label });
    if (a.tags && a.tags.length) {
      head.createSpan({ cls: "pdf-studio-search-tags", text: a.tags.map((t) => `#${t}`).join(" ") });
    }
    if (a.selectedText) {
      wrap.createDiv({ cls: "pdf-studio-search-quote", text: normalizeSpace(a.selectedText).slice(0, 140) });
    }
    if (a.note) {
      wrap.createDiv({ cls: "pdf-studio-search-note", text: normalizeSpace(a.note).slice(0, 120) });
    }
  }
  onChooseItem(item) {
    void this.plugin.openPdfAtAnnotation(item.path, item.annotation);
  }
};
function buildMarkdown(plugin, file) {
  const items = plugin.sortedAnnotations(file.path);
  const lines = [`# ${file.basename} \u2014 Annotations`, "", `Source: [[${file.path}]]`, ""];
  let page = null;
  for (const a of items) {
    if (a.page !== page) {
      page = a.page;
      lines.push(`## Page ${a.page}`, "");
    }
    const kind = a.type === "underline" ? "Underline" : "Highlight";
    const obs = observationMeta(a.observationType).label;
    const tagText = (a.tags || []).length ? ` \xB7 ${a.tags.map((t) => `#${t}`).join(" ")}` : "";
    lines.push(`> [!quote] ${obs} (${kind}) \xB7 ${colorName(a.color)} \xB7 [[${file.path}#page=${a.page}|p. ${a.page}]]${tagText}`);
    if (a.selectedText) lines.push(`> ${a.selectedText}`);
    if (a.note) {
      lines.push(">");
      lines.push(`> **${obs}:** ${a.note.replace(/\n/g, "\n> ")}`);
    }
    lines.push("");
  }
  return { markdown: lines.join("\n"), count: items.length };
}
function collectScopedSources(plugin, opts = {}) {
  const filterPaths = Array.isArray(opts.paths) && opts.paths.length ? new Set(opts.paths) : null;
  const filterTag = opts.tag ? String(opts.tag).replace(/^#+/, "").toLowerCase() : "";
  const sources = [];
  const allPaths = /* @__PURE__ */ new Set([
    ...Object.keys(plugin.store.annotations || {}),
    ...Object.keys(plugin.store.library || {})
  ]);
  for (const path of allPaths) {
    if (filterPaths && !filterPaths.has(path)) continue;
    let items = plugin.sortedAnnotations(path);
    if (filterTag) {
      items = items.filter((a) => (a.tags || []).includes(filterTag));
    }
    if (!items.length) continue;
    const entry = ensureLibraryEntry(plugin, path);
    sources.push({ path, entry, items });
  }
  sources.sort((a, b) => (b.entry.lastReadAt || 0) - (a.entry.lastReadAt || 0));
  return sources;
}
function mdCell(text) {
  return normalizeSpace(String(text || "")).replace(/\|/g, "\\|").slice(0, 260) || "\u2014";
}
function formatSnippetWithPage(path, a) {
  const body = a.note ? `${a.note}` : a.selectedText;
  return `${normalizeSpace(body).slice(0, 140)} ([[${path}#page=${a.page}|p.${a.page}]])`;
}
async function writeDeliverableFile(plugin, filename, markdown) {
  const folder = (plugin.settings.deliverablesFolder || "Library/Deliverables").replace(/^\/+|\/+$/g, "");
  const target = `${folder}/${filename}`;
  await ensureParentFolder(plugin.app, target);
  const existing = plugin.app.vault.getAbstractFileByPath(target);
  if (existing) {
    await plugin.app.vault.modify(existing, markdown);
  } else {
    await plugin.app.vault.create(target, markdown);
  }
  return target;
}
function buildSynthesisMatrixMarkdown(plugin, opts = {}) {
  const sources = collectScopedSources(plugin, opts);
  const lines = [
    "---",
    `title: "Literature Synthesis Matrix"`,
    `date: ${todayIso()}`,
    "tags: [library, deliverable, synthesis-matrix]",
    `sources-count: ${sources.length}`,
    "---",
    "",
    "# Literature Synthesis Matrix",
    "",
    opts.tag ? `> Filtered by tag: #${String(opts.tag).replace(/^#+/, "")}` : "> Generated offline from Kasturi Workbench annotations.",
    "",
    "| Source | Core Claim | Methodology | Key Results / Evidence | Limitations | Open Questions |",
    "| :--- | :--- | :--- | :--- | :--- | :--- |"
  ];
  if (!sources.length) {
    lines.push("| _No annotated sources yet_ | \u2014 | \u2014 | \u2014 | \u2014 | \u2014 |");
  } else {
    for (const { path, entry, items } of sources) {
      const claims = items.filter((a) => normalizeObservationType(a.observationType) === "claim" || (a.tags || []).includes("thesis"));
      const methods = items.filter((a) => normalizeObservationType(a.observationType) === "method");
      const evidence = items.filter(
        (a) => normalizeObservationType(a.observationType) === "evidence" || (a.tags || []).includes("results") || (a.tags || []).includes("compute")
      );
      const limits = items.filter((a) => normalizeObservationType(a.observationType) === "limitation");
      const questions = items.filter((a) => normalizeObservationType(a.observationType) === "question" || (a.tags || []).includes("question"));
      const fmtList = (arr) => arr.slice(0, 3).map((a) => formatSnippetWithPage(path, a)).join("; ");
      const srcLink = entry.notePath ? `[[${entry.notePath}|${entry.title || basenameOf(path)}]]` : `[[${path}|${entry.title || basenameOf(path)}]]`;
      const meta = [entry.author, entry.year].filter(Boolean).join(", ");
      const srcCell = meta ? `${srcLink} (${meta})` : srcLink;
      lines.push(
        `| ${mdCell(srcCell)} | ${mdCell(fmtList(claims))} | ${mdCell(fmtList(methods))} | ${mdCell(fmtList(evidence))} | ${mdCell(fmtList(limits))} | ${mdCell(fmtList(questions))} |`
      );
    }
  }
  lines.push("");
  return { markdown: lines.join("\n"), count: sources.length };
}
async function exportSynthesisMatrix(plugin, opts = {}) {
  const { markdown, count } = buildSynthesisMatrixMarkdown(plugin, opts);
  const path = await writeDeliverableFile(plugin, "Literature Synthesis Matrix.md", markdown);
  if (opts.open !== false && plugin.app.workspace.openLinkText) {
    await plugin.app.workspace.openLinkText(path, "", "tab");
  }
  new import_obsidian3.Notice(`Exported Literature Synthesis Matrix (${count} source(s)) \u2192 ${path}`);
  return { path, count, markdown };
}
function buildStudyFlashcardsMarkdown(plugin, opts = {}) {
  const sources = collectScopedSources(plugin, opts);
  const cards = [];
  for (const { path, entry, items } of sources) {
    const title = entry.title || basenameOf(path);
    for (const a of items) {
      const obs = normalizeObservationType(a.observationType);
      const tags = a.tags || [];
      const isStudy = obs === "question" || obs === "claim" || tags.includes("definition") || tags.includes("question") || tags.includes("thesis") || Boolean(a.note);
      if (!isStudy) continue;
      const label = observationMeta(obs).label;
      const promptTitle = a.note ? normalizeSpace(a.note).slice(0, 120) : `[${label}] ${normalizeSpace(a.selectedText).slice(0, 96)}...`;
      const answerParts = [];
      if (a.selectedText) answerParts.push(`> ${normalizeSpace(a.selectedText)}`);
      if (a.note) answerParts.push(`**Synthesis (${label}):** ${normalizeSpace(a.note)}`);
      const tagStr = tags.length ? tags.map((t) => `#${t}`).join(" ") : "";
      answerParts.push(`Source: [[${path}#page=${a.page}|${title} \xB7 p. ${a.page}]]${tagStr ? ` \xB7 ${tagStr}` : ""}`);
      cards.push({ summary: promptTitle, body: answerParts.join("<br/><br/>") });
    }
  }
  const lines = [
    "---",
    `title: "Study Flashcards & Revision Deck"`,
    `date: ${todayIso()}`,
    "tags: [library, deliverable, flashcards, study]",
    `cards-count: ${cards.length}`,
    "---",
    "",
    "# Study Flashcards & Revision Deck",
    "",
    `> Built from \`#definition\`, \`#question\`, \`#thesis\`, and research observations across your PDF library.`,
    ""
  ];
  if (!cards.length) {
    lines.push("_No `#definition`, `#question`, `#thesis`, or annotated highlights found yet._", "");
  } else {
    cards.forEach((c, idx) => {
      lines.push("<details>");
      lines.push(`  <summary>Card ${idx + 1} \u2014 ${c.summary.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</summary>`);
      lines.push(`  <p>${c.body}</p>`);
      lines.push("</details>");
      lines.push("");
    });
  }
  return { markdown: lines.join("\n"), count: cards.length };
}
async function exportStudyFlashcards(plugin, opts = {}) {
  const { markdown, count } = buildStudyFlashcardsMarkdown(plugin, opts);
  const path = await writeDeliverableFile(plugin, "Study Flashcards Pack.md", markdown);
  if (opts.open !== false && plugin.app.workspace.openLinkText) {
    await plugin.app.workspace.openLinkText(path, "", "tab");
  }
  new import_obsidian3.Notice(`Exported Study Flashcards (${count} card(s)) \u2192 ${path}`);
  return { path, count, markdown };
}
function buildAnnotatedBibliographyMarkdown(plugin, opts = {}) {
  const sources = collectScopedSources(plugin, opts);
  const lines = [
    "---",
    `title: "Annotated Bibliography & Quote Dossier"`,
    `date: ${todayIso()}`,
    "tags: [library, deliverable, bibliography]",
    `sources-count: ${sources.length}`,
    "---",
    "",
    "# Annotated Bibliography & Quote Dossier",
    ""
  ];
  if (!sources.length) {
    lines.push("_No annotated PDFs found in Kasturi Workbench._", "");
    return { markdown: lines.join("\n"), count: 0 };
  }
  let totalQuotes = 0;
  for (const { path, entry, items } of sources) {
    const title = entry.title || basenameOf(path);
    const citationMeta = [entry.author || "Unknown Author", entry.year || "n.d."].filter(Boolean).join(" \xB7 ");
    lines.push(`## ${title}`);
    lines.push(`- **Citation:** ${citationMeta} \xB7 **PDF:** [[${path}]]${entry.notePath ? ` \xB7 **Companion Note:** [[${entry.notePath}]]` : ""}`);
    lines.push(`- **Status:** \`${entry.status || "reading"}\` \xB7 **Progress:** p. ${entry.currentPage || 1}/${entry.totalPages || "?"} \xB7 **Observations:** ${items.length}`);
    lines.push("");
    for (const a of items) {
      totalQuotes++;
      const obs = observationMeta(a.observationType).label;
      const tags = (a.tags || []).length ? ` \xB7 ${a.tags.map((t) => `#${t}`).join(" ")}` : "";
      lines.push(`> [!quote] [${obs}] \xB7 [[${path}#page=${a.page}|p. ${a.page}]]${tags}`);
      if (a.selectedText) lines.push(`> ${a.selectedText}`);
      if (a.note) {
        lines.push(">");
        lines.push(`> **Note:** ${a.note.replace(/\n/g, "\n> ")}`);
      }
      lines.push("");
    }
  }
  return { markdown: lines.join("\n"), count: totalQuotes };
}
async function exportAnnotatedBibliography(plugin, opts = {}) {
  const { markdown, count } = buildAnnotatedBibliographyMarkdown(plugin, opts);
  const path = await writeDeliverableFile(plugin, "Annotated Bibliography Dossier.md", markdown);
  if (opts.open !== false && plugin.app.workspace.openLinkText) {
    await plugin.app.workspace.openLinkText(path, "", "tab");
  }
  new import_obsidian3.Notice(`Exported Annotated Bibliography (${count} citation(s)) \u2192 ${path}`);
  return { path, count, markdown };
}

// src/shareables.js
var import_obsidian4 = require("obsidian");
var SHARE_THEMES = {
  kasturiDark: {
    id: "kasturiDark",
    label: "Kasturi Night",
    bg1: "#161417",
    bg2: "#221b22",
    cardBg: "rgba(255,255,255,0.045)",
    border: "rgba(245,224,220,0.28)",
    text: "#ede7e4",
    muted: "#a69b9f",
    accent: "#f5e0dc",
    secondary: "#e8b878",
    pillBg: "rgba(245,224,220,0.14)",
    badgeBg: "rgba(232,184,120,0.16)"
  },
  alabasterLight: {
    id: "alabasterLight",
    label: "Alabaster Paper",
    bg1: "#f2efe9",
    bg2: "#e8e2d7",
    cardBg: "rgba(255,255,255,0.72)",
    border: "rgba(180,80,106,0.28)",
    text: "#3d3a36",
    muted: "#6c6f85",
    accent: "#b4506a",
    secondary: "#df8e1d",
    pillBg: "rgba(180,80,106,0.12)",
    badgeBg: "rgba(223,142,29,0.16)"
  },
  midnightOled: {
    id: "midnightOled",
    label: "Midnight OLED",
    bg1: "#09080b",
    bg2: "#141118",
    cardBg: "rgba(255,255,255,0.04)",
    border: "rgba(232,184,120,0.32)",
    text: "#f4efec",
    muted: "#9a8f94",
    accent: "#e8b878",
    secondary: "#f5e0dc",
    pillBg: "rgba(232,184,120,0.14)",
    badgeBg: "rgba(245,224,220,0.14)"
  },
  kyotoMint: {
    id: "kyotoMint",
    label: "Kyoto Sage",
    bg1: "#111817",
    bg2: "#182321",
    cardBg: "rgba(255,255,255,0.045)",
    border: "rgba(130,196,184,0.32)",
    text: "#eaf4f1",
    muted: "#9ab3ad",
    accent: "#82c4b8",
    secondary: "#f5e0dc",
    pillBg: "rgba(130,196,184,0.15)",
    badgeBg: "rgba(245,224,220,0.15)"
  }
};
var SHARE_RATIOS = {
  post: { id: "post", label: "Post 16:9", width: 1200, height: 675 },
  square: { id: "square", label: "Square 1:1", width: 1080, height: 1080 },
  story: { id: "story", label: "Story 9:16", width: 1080, height: 1920 }
};
function computeLiveShareStats(plugin, app, opts = {}) {
  var _a;
  const libItems = plugin ? getLibrarySummary(plugin) : [];
  const readingItems = libItems.filter((i) => i.status === "reading");
  const completedBooks = libItems.filter((i) => i.status === "completed").length;
  const totalHighlights = libItems.reduce((s, i) => s + (i.annotationsCount || 0), 0);
  const totalMinutes = libItems.reduce((s, i) => s + (i.readingTimeMinutes || 0), 0);
  const studyHours = Math.round(totalMinutes / 60 * 10) / 10;
  const obsCounts = {};
  for (const t of OBSERVATION_TYPES) obsCounts[t.id] = 0;
  for (const item of libItems) {
    const bd = item.observationsBreakdown || {};
    for (const [k, v] of Object.entries(bd)) {
      obsCounts[k] = (obsCounts[k] || 0) + (v || 0);
    }
  }
  const researchObs = (obsCounts.claim || 0) + (obsCounts.evidence || 0) + (obsCounts.method || 0) + (obsCounts.question || 0) + (obsCounts.limitation || 0);
  const tagCounts = /* @__PURE__ */ new Map();
  for (const item of libItems) {
    for (const t of item.tags || []) tagCounts.set(t, (tagCounts.get(t) || 0) + 1);
  }
  const topTags = Array.from(tagCounts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([t]) => `#${t}`);
  const featuredBook = readingItems.sort((a, b) => (b.lastReadAt || 0) - (a.lastReadAt || 0))[0] || libItems.sort((a, b) => (b.annotationsCount || 0) - (a.annotationsCount || 0))[0] || null;
  const mdFiles = (app && app.vault && app.vault.getMarkdownFiles ? app.vault.getMarkdownFiles() : []) || [];
  let tasksDone = Number(opts.tasksDone || 0);
  let tasksTotal = Number(opts.tasksTotal || 0);
  if (app && app.metadataCache && !tasksTotal) {
    for (const f of mdFiles.slice(0, 300)) {
      const listItems = ((_a = app.metadataCache.getFileCache(f)) == null ? void 0 : _a.listItems) || [];
      for (const li of listItems) {
        if (li.task != null) {
          tasksTotal++;
          if (li.task !== " ") tasksDone++;
        }
      }
    }
  }
  const milestones = [];
  if (totalHighlights >= 1) milestones.push("First Highlight");
  if (totalHighlights >= 25) milestones.push("Deep Annotator (25+)");
  if (researchObs >= 5) milestones.push("Research Synthesizer");
  if (studyHours >= 1) milestones.push(`${studyHours}h Offline Focus`);
  if (completedBooks >= 1) milestones.push(`${completedBooks} Completed`);
  if (tasksDone >= 10) milestones.push(`${tasksDone}+ Tasks Shipped`);
  if (mdFiles.length >= 25) milestones.push(`${mdFiles.length} Notes Architect`);
  if (!milestones.length) milestones.push("Kasturi Reader Ready");
  return {
    totalWorks: libItems.length,
    activeReading: readingItems.length,
    completedBooks,
    totalHighlights,
    researchObs,
    obsCounts,
    studyHours,
    totalMinutes: Math.round(totalMinutes),
    topTags,
    featuredBook,
    notesCount: mdFiles.length,
    tasksDone,
    tasksTotal,
    milestones: milestones.slice(0, 5),
    date: todayIso()
  };
}
function drawRoundedRect(ctx, x, y, w, h2, r) {
  const rad = Math.min(r, w / 2, h2 / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h2, rad);
  ctx.arcTo(x + w, y + h2, x, y + h2, rad);
  ctx.arcTo(x, y + h2, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}
function drawKasturiBlossom(ctx, cx, cy, scale, rot, fill) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.fillStyle = fill;
  for (let i = 0; i < 5; i++) {
    ctx.rotate(Math.PI * 2 / 5);
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.bezierCurveTo(-9, -15, -15, -28, -8, -36);
    ctx.bezierCurveTo(-3, -39, -1, -33, 0, -30);
    ctx.bezierCurveTo(1, -33, 3, -39, 8, -36);
    ctx.bezierCurveTo(15, -28, 9, -15, 0, -4);
    ctx.fill();
  }
  ctx.restore();
}
function renderShareCardCanvas(canvas, stats, options = {}) {
  const theme = SHARE_THEMES[options.themeId] || SHARE_THEMES.kasturiDark;
  const ratio = SHARE_RATIOS[options.ratioId] || SHARE_RATIOS.post;
  const mode = options.mode || "reading";
  const handle = String(options.handle || "@kasturi.reader").trim();
  canvas.width = ratio.width;
  canvas.height = ratio.height;
  const ctx = canvas.getContext("2d");
  const W = ratio.width;
  const H = ratio.height;
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, theme.bg1);
  grad.addColorStop(1, theme.bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W * 0.85, H * 0.14, 10, W * 0.85, H * 0.14, W * 0.45);
  glow.addColorStop(0, theme.pillBg);
  glow.addColorStop(1, "transparent");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  drawKasturiBlossom(ctx, W - 95, 92, 1.35, 0.25, theme.pillBg);
  drawKasturiBlossom(ctx, 110, H - 90, 1.05, -0.4, theme.badgeBg);
  const pad = Math.round(W * 0.055);
  const innerW = W - pad * 2;
  const isTall = ratio.id !== "post";
  ctx.font = "700 22px ui-monospace, SFMono-Regular, Menlo, monospace";
  const modeBadge = mode === "workspace" ? "KASTURI WORKSPACE OS \xB7 BUILD WRAPPED" : mode === "dual" ? "KASTURI OS \xB7 READING \xD7 BUILD WRAPPED" : "KASTURI LIBRARY \xB7 READING WRAPPED";
  drawRoundedRect(ctx, pad, pad, Math.min(innerW * 0.72, modeBadge.length * 14.5 + 34), 42, 21);
  ctx.fillStyle = theme.pillBg;
  ctx.fill();
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = theme.accent;
  ctx.fillText(modeBadge, pad + 18, pad + 28);
  ctx.textAlign = "right";
  ctx.fillStyle = theme.muted;
  ctx.font = "600 22px ui-monospace, monospace";
  ctx.fillText(stats.date || todayIso(), W - pad, pad + 28);
  ctx.textAlign = "left";
  const heroY = pad + 106;
  ctx.fillStyle = theme.text;
  ctx.font = `800 ${isTall ? 56 : 48}px Inter, -apple-system, sans-serif`;
  const headline = mode === "workspace" ? "Shipping Deep Work Offline" : mode === "dual" ? "Read Deep. Build Fast." : "Offline Reading & Research Log";
  ctx.fillText(headline, pad, heroY);
  ctx.fillStyle = theme.muted;
  ctx.font = "500 25px Inter, -apple-system, sans-serif";
  ctx.fillText(`${handle} \xB7 Obsidian + Kasturi Theme`, pad, heroY + 40);
  const kpiTop = heroY + 76;
  const kpiCols = isTall ? 2 : 4;
  const gap = 18;
  const cardW = (innerW - gap * (kpiCols - 1)) / kpiCols;
  const cardH = isTall ? 156 : 148;
  const kpis = mode === "workspace" ? [
    { label: "TASKS SHIPPED", val: String(stats.tasksDone || 0), sub: `of ${stats.tasksTotal || 0} tracked` },
    { label: "NOTES INDEXED", val: String(stats.notesCount || 0), sub: "Markdown vault" },
    { label: "DEEP READING", val: `${stats.studyHours}h`, sub: `${stats.activeReading} active works` },
    { label: "OBSERVATIONS", val: String(stats.totalHighlights), sub: `${stats.researchObs} structured` }
  ] : mode === "dual" ? [
    { label: "HIGHLIGHTS", val: String(stats.totalHighlights), sub: `${stats.researchObs} claims/evidence` },
    { label: "OFFLINE STUDY", val: `${stats.studyHours}h`, sub: `${stats.completedBooks} completed` },
    { label: "TASKS SHIPPED", val: String(stats.tasksDone || 0), sub: "Workspace flow" },
    { label: "NOTES GRAPH", val: String(stats.notesCount || 0), sub: "Local-first vault" }
  ] : [
    { label: "LIBRARY WORKS", val: String(stats.totalWorks), sub: `${stats.activeReading} currently reading` },
    { label: "HIGHLIGHTS", val: String(stats.totalHighlights), sub: `${stats.researchObs} claims/methods` },
    { label: "STUDY TIME", val: `${stats.studyHours}h`, sub: `${stats.totalMinutes} mins offline` },
    { label: "COMPLETED", val: String(stats.completedBooks), sub: stats.topTags[0] || "#research" }
  ];
  kpis.forEach((k, i) => {
    const col = i % kpiCols;
    const row = Math.floor(i / kpiCols);
    const x = pad + col * (cardW + gap);
    const y = kpiTop + row * (cardH + gap);
    drawRoundedRect(ctx, x, y, cardW, cardH, 16);
    ctx.fillStyle = theme.cardBg;
    ctx.fill();
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = theme.muted;
    ctx.font = "700 16px ui-monospace, monospace";
    ctx.fillText(k.label, x + 22, y + 36);
    ctx.fillStyle = i === 0 ? theme.accent : theme.text;
    ctx.font = "800 44px ui-monospace, monospace";
    ctx.fillText(k.val, x + 22, y + 92);
    ctx.fillStyle = theme.secondary;
    ctx.font = "600 17px Inter, sans-serif";
    ctx.fillText(k.sub, x + 22, y + 126);
  });
  const kpiRows = Math.ceil(kpis.length / kpiCols);
  const featureTop = kpiTop + kpiRows * (cardH + gap) + 12;
  const featureH = 148;
  drawRoundedRect(ctx, pad, featureTop, innerW, featureH, 18);
  ctx.fillStyle = theme.cardBg;
  ctx.fill();
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  drawRoundedRect(ctx, pad + 20, featureTop + 22, 8, featureH - 44, 4);
  ctx.fillStyle = theme.accent;
  ctx.fill();
  const fb = stats.featuredBook;
  const featureTitle = fb ? fb.title : mode === "workspace" ? "Kasturi Workspace OS \xB7 Zero-Telemetry Local Productivity" : "No active PDF yet \u2014 Open any PDF to track progress";
  const featureSub = fb ? `${fb.author || "Offline Library"} \xB7 Page ${fb.currentPage}/${fb.totalPages || "?"} \xB7 ${fb.annotationsCount} highlights` : `${stats.notesCount} vault notes \xB7 ${stats.tasksDone} completed tasks`;
  const featurePct = fb ? fb.percentComplete || 0 : stats.tasksTotal ? Math.round(stats.tasksDone / stats.tasksTotal * 100) : 100;
  ctx.fillStyle = theme.muted;
  ctx.font = "700 15px ui-monospace, monospace";
  ctx.fillText("CURRENT SPOTLIGHT", pad + 44, featureTop + 34);
  ctx.fillStyle = theme.text;
  ctx.font = "700 28px Inter, sans-serif";
  ctx.fillText(featureTitle.slice(0, isTall ? 38 : 58), pad + 44, featureTop + 72);
  ctx.fillStyle = theme.muted;
  ctx.font = "500 19px Inter, sans-serif";
  ctx.fillText(featureSub.slice(0, 74), pad + 44, featureTop + 102);
  const barX = pad + 44;
  const barY = featureTop + 118;
  const barW = innerW - 140;
  drawRoundedRect(ctx, barX, barY, barW, 10, 5);
  ctx.fillStyle = "rgba(128,128,128,0.25)";
  ctx.fill();
  const fillW = Math.max(12, Math.round(barW * Math.min(100, Math.max(0, featurePct)) / 100));
  const barGrad = ctx.createLinearGradient(barX, barY, barX + fillW, barY);
  barGrad.addColorStop(0, theme.accent);
  barGrad.addColorStop(1, theme.secondary);
  drawRoundedRect(ctx, barX, barY, fillW, 10, 5);
  ctx.fillStyle = barGrad;
  ctx.fill();
  ctx.fillStyle = theme.accent;
  ctx.font = "700 19px ui-monospace, monospace";
  ctx.textAlign = "right";
  ctx.fillText(`${featurePct}%`, W - pad - 22, barY + 10);
  ctx.textAlign = "left";
  let msX = pad;
  const msY = featureTop + featureH + 28;
  if (msY + 60 < H - 40) {
    ctx.font = "700 17px ui-monospace, monospace";
    for (const ms of stats.milestones) {
      const tw = ms.length * 10.5 + 28;
      if (msX + tw > W - pad) break;
      drawRoundedRect(ctx, msX, msY, tw, 36, 18);
      ctx.fillStyle = theme.badgeBg;
      ctx.fill();
      ctx.strokeStyle = theme.border;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = theme.secondary;
      ctx.fillText(`\u2605 ${ms}`, msX + 14, msY + 23);
      msX += tw + 10;
    }
  }
  ctx.fillStyle = theme.muted;
  ctx.font = "600 18px ui-monospace, monospace";
  ctx.fillText("github.com/Hardik-Sankhla/obsidian-kasturi", pad, H - pad + 10);
  ctx.textAlign = "right";
  ctx.fillStyle = theme.accent;
  ctx.fillText("Kasturi OS", W - pad, H - pad + 10);
  ctx.textAlign = "left";
}
function escapeXml(str) {
  return String(str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function buildGithubStatsSvg(stats, opts = {}) {
  const theme = SHARE_THEMES[opts.themeId] || SHARE_THEMES.kasturiDark;
  const mode = opts.mode || "dual";
  const handle = escapeXml(opts.handle || "@kasturi.reader");
  const fb = stats.featuredBook;
  const spotlight = escapeXml((fb ? `${fb.title} (${fb.percentComplete || 0}%)` : "Local-First Research & Build OS").slice(0, 52));
  const msText = escapeXml(stats.milestones.slice(0, 3).join(" \xB7 "));
  const colA = mode === "workspace" ? `${stats.tasksDone || 0}` : `${stats.totalHighlights}`;
  const lblA = mode === "workspace" ? "TASKS SHIPPED" : "HIGHLIGHTS";
  const colB = mode === "workspace" ? `${stats.notesCount}` : `${stats.studyHours}h`;
  const lblB = mode === "workspace" ? "VAULT NOTES" : "STUDY TIME";
  const colC = `${stats.researchObs}`;
  const lblC = "OBSERVATIONS";
  const colD = mode === "reading" ? `${stats.completedBooks}` : `${stats.totalWorks}`;
  const lblD = mode === "reading" ? "COMPLETED" : "LIBRARY WORKS";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="680" height="230" viewBox="0 0 680 230" role="img" aria-label="Kasturi Workspace &amp; Reading Stats">
  <defs>
    <linearGradient id="kbg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${theme.bg1}" />
      <stop offset="100%" stop-color="${theme.bg2}" />
    </linearGradient>
    <linearGradient id="kbar" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${theme.accent}" />
      <stop offset="100%" stop-color="${theme.secondary}" />
    </linearGradient>
  </defs>
  <rect x="1" y="1" width="678" height="228" rx="14" fill="url(#kbg)" stroke="${theme.accent}" stroke-opacity="0.35" stroke-width="1.5"/>
  <text x="26" y="38" fill="${theme.accent}" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="13" font-weight="700" letter-spacing="1.2">KASTURI WORKSPACE &amp; READING OS</text>
  <text x="654" y="38" text-anchor="end" fill="${theme.muted}" font-family="ui-monospace,monospace" font-size="12">${handle} \xB7 ${escapeXml(stats.date)}</text>
  <rect x="26" y="54" width="148" height="72" rx="10" fill="${theme.accent}" fill-opacity="0.06" stroke="${theme.accent}" stroke-opacity="0.22"/>
  <rect x="186" y="54" width="148" height="72" rx="10" fill="${theme.accent}" fill-opacity="0.06" stroke="${theme.accent}" stroke-opacity="0.22"/>
  <rect x="346" y="54" width="148" height="72" rx="10" fill="${theme.accent}" fill-opacity="0.06" stroke="${theme.accent}" stroke-opacity="0.22"/>
  <rect x="506" y="54" width="148" height="72" rx="10" fill="${theme.accent}" fill-opacity="0.06" stroke="${theme.accent}" stroke-opacity="0.22"/>
  <text x="40" y="76" fill="${theme.muted}" font-family="ui-monospace,monospace" font-size="10.5" font-weight="700">${lblA}</text>
  <text x="40" y="110" fill="${theme.accent}" font-family="ui-monospace,monospace" font-size="26" font-weight="800">${colA}</text>
  <text x="200" y="76" fill="${theme.muted}" font-family="ui-monospace,monospace" font-size="10.5" font-weight="700">${lblB}</text>
  <text x="200" y="110" fill="${theme.text}" font-family="ui-monospace,monospace" font-size="26" font-weight="800">${colB}</text>
  <text x="360" y="76" fill="${theme.muted}" font-family="ui-monospace,monospace" font-size="10.5" font-weight="700">${lblC}</text>
  <text x="360" y="110" fill="${theme.secondary}" font-family="ui-monospace,monospace" font-size="26" font-weight="800">${colC}</text>
  <text x="520" y="76" fill="${theme.muted}" font-family="ui-monospace,monospace" font-size="10.5" font-weight="700">${lblD}</text>
  <text x="520" y="110" fill="${theme.text}" font-family="ui-monospace,monospace" font-size="26" font-weight="800">${colD}</text>
  <rect x="26" y="140" width="628" height="44" rx="10" fill="${theme.accent}" fill-opacity="0.05" stroke="${theme.accent}" stroke-opacity="0.18"/>
  <rect x="36" y="149" width="4" height="26" rx="2" fill="url(#kbar)"/>
  <text x="50" y="166" fill="${theme.text}" font-family="Inter,-apple-system,sans-serif" font-size="13" font-weight="600">${spotlight}</text>
  <text x="26" y="208" fill="${theme.secondary}" font-family="ui-monospace,monospace" font-size="11.5" font-weight="600">Milestones: ${msText}</text>
  <text x="654" y="208" text-anchor="end" fill="${theme.muted}" font-family="ui-monospace,monospace" font-size="11">Obsidian \xB7 Kasturi \u{1F338}</text>
</svg>`;
}
function buildGithubReadmeSnippet(stats, opts = {}) {
  const svgFile = opts.svgPath || "./assets/kasturi-stats.svg";
  const badges = [
    `![Kasturi OS](https://img.shields.io/badge/Kasturi_OS-Obsidian-f5e0dc?style=for-the-badge&logo=obsidian&logoColor=161417&labelColor=161417)`,
    `![Highlights](https://img.shields.io/badge/Highlights-${stats.totalHighlights}-e8b878?style=for-the-badge&labelColor=161417)`,
    `![Deep Study](https://img.shields.io/badge/Offline_Study-${stats.studyHours}h-82c4b8?style=for-the-badge&labelColor=161417)`
  ].join(" ");
  return [
    "### Reading & Workspace OS Stats (Powered by [Kasturi](https://github.com/Hardik-Sankhla/obsidian-kasturi))",
    "",
    badges,
    "",
    `<p align="left">`,
    `  <picture>`,
    `    <source media="(prefers-color-scheme: dark)" srcset="${svgFile}" />`,
    `    <img alt="Kasturi Reading & Workspace Stats" src="${svgFile.replace(".svg", "-light.svg")}" width="680" />`,
    `  </picture>`,
    `</p>`,
    "",
    `| Metric | Value |`,
    `| :--- | :--- |`,
    `| Library Works | ${stats.totalWorks} (${stats.activeReading} active, ${stats.completedBooks} completed) |`,
    `| Highlights & Observations | ${stats.totalHighlights} (${stats.researchObs} claims/evidence/methods) |`,
    `| Offline Study Time | ${stats.studyHours}h (${stats.totalMinutes}m) |`,
    `| Tasks Shipped / Notes | ${stats.tasksDone || 0} done \xB7 ${stats.notesCount} notes |`,
    `| Unlocked Milestones | ${stats.milestones.join(", ")} |`,
    ""
  ].join("\n");
}
function buildSocialCaption(stats) {
  const fb = stats.featuredBook ? `Currently reading "${stats.featuredBook.title}" (${stats.featuredBook.percentComplete || 0}%). ` : "";
  return `${fb}${stats.totalHighlights} highlights & ${stats.researchObs} structured research observations logged across ${stats.studyHours}h of offline focus in Obsidian + Kasturi \u{1F338} #obsidian #kasturi #pkm #readingwrapped`;
}
var ShareableStudioModal = class extends import_obsidian4.Modal {
  constructor(app, plugin, opts = {}) {
    super(app);
    this.plugin = plugin;
    this.themeId = opts.themeId || "kasturiDark";
    this.ratioId = opts.ratioId || "post";
    this.mode = opts.mode || "reading";
    this.handle = opts.handle || "@kasturi.reader";
    this.tab = "card";
    this.stats = computeLiveShareStats(plugin, app, opts);
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("pdf-studio-share-modal");
    if (this.modalEl && this.modalEl.classList) this.modalEl.classList.add("kasturi-wide-modal");
    const head = contentEl.createDiv({ cls: "pdf-studio-share-head" });
    head.createEl("h2", { text: "Kasturi Shareable & GitHub Profile Studio" });
    head.createDiv({ cls: "pdf-studio-share-sub", text: "Export high-res PNG share cards or SVG + Markdown widgets for your GitHub profile README.md." });
    const controls = contentEl.createDiv({ cls: "pdf-studio-share-controls" });
    const modeSel = controls.createEl("select", { cls: "pdf-studio-share-select" });
    for (const [k, v] of [["reading", "Reading Wrapped"], ["workspace", "Workspace & Engineering"], ["dual", "Dual Reading \xD7 Build"]]) {
      const o = modeSel.createEl("option", { value: k, text: v });
      if (k === this.mode) o.selected = true;
    }
    const themeSel = controls.createEl("select", { cls: "pdf-studio-share-select" });
    for (const t of Object.values(SHARE_THEMES)) {
      const o = themeSel.createEl("option", { value: t.id, text: t.label });
      if (t.id === this.themeId) o.selected = true;
    }
    const ratioSel = controls.createEl("select", { cls: "pdf-studio-share-select" });
    for (const r of Object.values(SHARE_RATIOS)) {
      const o = ratioSel.createEl("option", { value: r.id, text: r.label });
      if (r.id === this.ratioId) o.selected = true;
    }
    const handleIn = controls.createEl("input", { cls: "pdf-studio-share-input", type: "text", value: this.handle });
    handleIn.placeholder = "@handle";
    const tabs = contentEl.createDiv({ cls: "pdf-studio-share-tabs" });
    const cardTabBtn = tabs.createEl("button", { cls: "pdf-studio-btn is-primary", text: "Social PNG Card" });
    const ghTabBtn = tabs.createEl("button", { cls: "pdf-studio-btn", text: "GitHub profile README.md" });
    const cardPane = contentEl.createDiv({ cls: "pdf-studio-share-pane" });
    const canvas = cardPane.createEl("canvas", { cls: "pdf-studio-share-canvas" });
    const cardActions = cardPane.createDiv({ cls: "pdf-studio-share-actions" });
    const dlBtn = cardActions.createEl("button", { cls: "pdf-studio-btn is-primary", text: "Save PNG to Vault & Download" });
    const copyImgBtn = cardActions.createEl("button", { cls: "pdf-studio-btn", text: "Copy PNG Image" });
    const copyCapBtn = cardActions.createEl("button", { cls: "pdf-studio-btn", text: "Copy Social Caption" });
    const ghPane = contentEl.createDiv({ cls: "pdf-studio-share-pane" });
    ghPane.hidden = true;
    const ghPreview = ghPane.createDiv({ cls: "pdf-studio-share-svg-box" });
    const ghCode = ghPane.createEl("textarea", { cls: "pdf-studio-share-code" });
    ghCode.rows = 8;
    const ghActions = ghPane.createDiv({ cls: "pdf-studio-share-actions" });
    const saveSvgBtn = ghActions.createEl("button", { cls: "pdf-studio-btn is-primary", text: "Save Dark + Light SVGs to Vault" });
    const copyGhBtn = ghActions.createEl("button", { cls: "pdf-studio-btn", text: "Copy GitHub README Snippet" });
    const copySvgBtn = ghActions.createEl("button", { cls: "pdf-studio-btn", text: "Copy Raw SVG" });
    const redraw = () => {
      renderShareCardCanvas(canvas, this.stats, {
        themeId: this.themeId,
        ratioId: this.ratioId,
        mode: this.mode,
        handle: this.handle
      });
      const svgText = buildGithubStatsSvg(this.stats, { themeId: this.themeId, mode: this.mode, handle: this.handle });
      const img = activeDocument.createElement("img");
      img.alt = "GitHub Profile Stats SVG Preview";
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgText)}`;
      ghPreview.replaceChildren(img);
      ghCode.value = buildGithubReadmeSnippet(this.stats, { svgPath: "./assets/kasturi-stats.svg" });
    };
    const setActiveTab = (t) => {
      this.tab = t;
      cardPane.hidden = t !== "card";
      ghPane.hidden = t !== "github";
      cardTabBtn.classList.toggle("is-primary", t === "card");
      ghTabBtn.classList.toggle("is-primary", t === "github");
    };
    cardTabBtn.addEventListener("click", () => setActiveTab("card"));
    ghTabBtn.addEventListener("click", () => setActiveTab("github"));
    modeSel.addEventListener("change", () => {
      this.mode = modeSel.value;
      redraw();
    });
    themeSel.addEventListener("change", () => {
      this.themeId = themeSel.value;
      redraw();
    });
    ratioSel.addEventListener("change", () => {
      this.ratioId = ratioSel.value;
      redraw();
    });
    handleIn.addEventListener("input", () => {
      this.handle = handleIn.value;
      redraw();
    });
    dlBtn.addEventListener("click", () => {
      canvas.toBlob(async (blob) => {
        if (!blob) return;
        const folder = this.plugin && this.plugin.settings.shareablesFolder || "Attachments/Shareables";
        const filePath = `${folder}/kasturi-${this.mode}-${this.stats.date}.png`;
        if (this.app.vault.createBinary) {
          await ensureParentFolder(this.app, filePath);
          const buf = await blob.arrayBuffer();
          const ex = this.app.vault.getAbstractFileByPath(filePath);
          if (ex && this.app.vault.modifyBinary) await this.app.vault.modifyBinary(ex, buf);
          else await this.app.vault.createBinary(filePath, buf);
        }
        const url = URL.createObjectURL(blob);
        const a = activeDocument.createElement("a");
        a.href = url;
        a.download = `kasturi-${this.mode}-${this.stats.date}.png`;
        a.click();
        URL.revokeObjectURL(url);
        new import_obsidian4.Notice(`Saved PNG to ${filePath}`);
      }, "image/png");
    });
    copyImgBtn.addEventListener("click", () => {
      canvas.toBlob(async (blob) => {
        if (!blob) return;
        try {
          if (typeof ClipboardItem !== "undefined" && navigator.clipboard && navigator.clipboard.write) {
            await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
            new import_obsidian4.Notice("Copied PNG image to clipboard");
            return;
          }
        } catch (_e) {
        }
        new import_obsidian4.Notice("Image clipboard unavailable here \u2014 use Save PNG instead");
      }, "image/png");
    });
    copyCapBtn.addEventListener("click", async () => {
      const caption = buildSocialCaption(this.stats);
      try {
        await navigator.clipboard.writeText(caption);
      } catch (_e) {
      }
      new import_obsidian4.Notice("Copied social caption");
    });
    saveSvgBtn.addEventListener("click", async () => {
      const folder = this.plugin && this.plugin.settings.shareablesFolder || "Attachments/Shareables";
      const darkSvg = buildGithubStatsSvg(this.stats, { themeId: "kasturiDark", mode: this.mode, handle: this.handle });
      const lightSvg = buildGithubStatsSvg(this.stats, { themeId: "alabasterLight", mode: this.mode, handle: this.handle });
      await ensureParentFolder(this.app, `${folder}/kasturi-stats.svg`);
      for (const [name, content] of [["kasturi-stats.svg", darkSvg], ["kasturi-stats-light.svg", lightSvg]]) {
        const p = `${folder}/${name}`;
        const ex = this.app.vault.getAbstractFileByPath(p);
        if (ex) await this.app.vault.modify(ex, content);
        else await this.app.vault.create(p, content);
      }
      new import_obsidian4.Notice(`Saved Dark & Light GitHub SVGs to ${folder}/`);
    });
    copyGhBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(ghCode.value);
      } catch (_e) {
      }
      new import_obsidian4.Notice("Copied GitHub profile README.md snippet");
    });
    copySvgBtn.addEventListener("click", async () => {
      const svgText = buildGithubStatsSvg(this.stats, { themeId: this.themeId, mode: this.mode, handle: this.handle });
      try {
        await navigator.clipboard.writeText(svgText);
      } catch (_e) {
      }
      new import_obsidian4.Notice("Copied raw SVG markup");
    });
    redraw();
  }
  onClose() {
    this.contentEl.empty();
  }
};
function openShareableStudio(app, plugin, opts = {}) {
  new ShareableStudioModal(app, plugin, opts).open();
}

// src/sidebar-view.js
var import_obsidian5 = require("obsidian");
var SVG_NS2 = "http://www.w3.org/2000/svg";
var STATUS_LABEL_MAP = {
  unread: "Unread",
  reading: "Reading",
  completed: "Completed",
  reference: "Reference"
};
var MODE_META = [
  { id: "select", label: "Select", icon: "cursor" },
  { id: "highlight", label: "Highlight", icon: "highlighter" },
  { id: "underline", label: "Underline", icon: "underline" },
  { id: "note", label: "Note", icon: "note" },
  { id: "eraser", label: "Eraser", icon: "eraser" }
];
var FLAVOR_OPTIONS = [
  { id: "dusk", label: "Dusk", swatch: "#262225", accent: "#f5e0dc" },
  { id: "midnight", label: "Midnight", swatch: "#000000", accent: "#f5e0dc" },
  { id: "vellum", label: "Vellum", swatch: "#faf8f5", accent: "#b4506a" },
  { id: "alabaster", label: "Alabaster", swatch: "#ffffff", accent: "#b4506a" }
];
var PAPER_OPTIONS = [
  { id: "none", label: "Plain" },
  { id: "dots", label: "Dots" },
  { id: "grid", label: "Grid" },
  { id: "ruled", label: "Ruled" }
];
var NAV_ITEMS = [
  { id: "home", label: "HOME", target: "Dashboard.md", tag: "MAIN" },
  { id: "library", label: "LIBRARY", target: "Library Dashboard.md", tag: "PDFS" },
  { id: "kanban", label: "KANBAN", target: "Kanban Dashboard.md", tag: "BOARD" },
  { id: "kasturi", label: "KASTURI", target: "Projects/Kasturi/00_INDEX.md", tag: "THEME" },
  { id: "systems", label: "SYSTEMS", target: "ML Systems Dashboard.md", tag: "ML" },
  { id: "career", label: "ENG & CAREER", target: "Career Dashboard.md", tag: "CAREER" },
  { id: "reading", label: "READING & NOTES", target: null, tag: "NOTES" },
  { id: "appearance", label: "APPEARANCE", target: null, tag: "STUDIO" }
];
function createResetArrowIcon() {
  const doc = typeof activeDocument !== "undefined" ? activeDocument : document;
  const svg = doc.createElementNS(SVG_NS2, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "14");
  svg.setAttribute("height", "14");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.9");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("kasturi-svg-icon");
  const p1 = doc.createElementNS(SVG_NS2, "path");
  p1.setAttribute("d", "M9 14L4 9l5-5");
  const p2 = doc.createElementNS(SVG_NS2, "path");
  p2.setAttribute("d", "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11");
  svg.appendChild(p1);
  svg.appendChild(p2);
  return svg;
}
var KasturiStudioSidebarView = class extends import_obsidian5.ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.tab = "studio";
    this.query = "";
    this.navOpen = true;
    this.glimpseId = "reading";
    this.activeMountKey = null;
    this.ui = {};
    this.rowMap = /* @__PURE__ */ new Map();
  }
  getViewType() {
    return VIEW_TYPE_KASTURI_SIDEBAR;
  }
  getDisplayText() {
    return "Kasturi Workbench";
  }
  getIcon() {
    return "layers";
  }
  async onOpen() {
    this.build();
    this.refresh();
  }
  async onClose() {
    this.ui = {};
    this.rowMap.clear();
  }
  openLink(path) {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    if (!path) return;
    if (typeof ((_b = (_a = this.app) == null ? void 0 : _a.workspace) == null ? void 0 : _b.openLinkText) === "function") {
      this.app.workspace.openLinkText(path, "", false);
      return;
    }
    const targetFile = (_e = (_d = (_c = this.app) == null ? void 0 : _c.vault) == null ? void 0 : _d.getAbstractFileByPath) == null ? void 0 : _e.call(_d, path);
    const leaf = (_h = (_g = (_f = this.app) == null ? void 0 : _f.workspace) == null ? void 0 : _g.getLeaf) == null ? void 0 : _h.call(_g, false);
    if (targetFile && (leaf == null ? void 0 : leaf.openFile)) {
      leaf.openFile(targetFile);
    }
  }
  listFilesInFolder(prefix, limit = 4) {
    var _a, _b;
    try {
      const cleanFolder = String(prefix || "").replace(/\/+$/g, "");
      const vault = (_a = this.app) == null ? void 0 : _a.vault;
      const folderObj = typeof (vault == null ? void 0 : vault.getFolderByPath) === "function" && vault.getFolderByPath(cleanFolder) || ((_b = vault == null ? void 0 : vault.getAbstractFileByPath) == null ? void 0 : _b.call(vault, cleanFolder));
      if (folderObj && Array.isArray(folderObj.children)) {
        const collected = [];
        const walk = (nodes) => {
          for (const node of nodes) {
            if (!node) continue;
            if (Array.isArray(node.children)) walk(node.children);
            else if (typeof node.path === "string" && node.path.endsWith(".md")) collected.push(node);
          }
        };
        walk(folderObj.children);
        return collected.sort((a, b) => {
          var _a2, _b2;
          return (((_a2 = b.stat) == null ? void 0 : _a2.mtime) || 0) - (((_b2 = a.stat) == null ? void 0 : _b2.mtime) || 0);
        }).slice(0, limit);
      }
      const files = typeof (vault == null ? void 0 : vault.getMarkdownFiles) === "function" ? vault.getMarkdownFiles() : typeof (vault == null ? void 0 : vault.getFiles) === "function" ? vault.getFiles() : [];
      return (files || []).filter((f) => typeof (f == null ? void 0 : f.path) === "string" && f.path.startsWith(prefix) && f.path.endsWith(".md")).sort((a, b) => {
        var _a2, _b2;
        return (((_a2 = b.stat) == null ? void 0 : _a2.mtime) || 0) - (((_b2 = a.stat) == null ? void 0 : _b2.mtime) || 0);
      }).slice(0, limit);
    } catch (_e) {
      return [];
    }
  }
  toggleNavMenu() {
    this.navOpen = !this.navOpen;
    this.syncNavUI();
  }
  setGlimpse(id) {
    if (!id) return;
    if (this.glimpseId !== id) {
      this.glimpseId = id;
      this.syncNavActiveRow();
      this.renderGlimpse();
    }
  }
  syncNavActiveRow() {
    for (const [id, rowEl] of this.rowMap.entries()) {
      rowEl.classList.toggle("is-active", this.glimpseId === id);
    }
  }
  syncNavUI() {
    const isPdf = Boolean(this.plugin.activeMount());
    if (this.ui.menuBtn) {
      this.ui.menuBtn.classList.toggle("is-open", this.navOpen);
      this.ui.menuBtn.setAttribute("aria-expanded", String(this.navOpen));
    }
    if (isPdf) {
      if (this.ui.pdfNavDrawer) {
        this.ui.pdfNavDrawer.hidden = !this.navOpen;
        if (this.navOpen) {
          this.populatePdfNavDrawer();
        } else {
          this.ui.pdfNavDrawer.replaceChildren();
        }
      }
    } else {
      if (this.ui.pdfNavDrawer) this.ui.pdfNavDrawer.replaceChildren();
      if (this.ui.navMenu) this.ui.navMenu.hidden = !this.navOpen;
      if (this.ui.navToggleHint) this.ui.navToggleHint.hidden = this.navOpen;
    }
    this.syncNavActiveRow();
  }
  makeNavMenu() {
    const menu = h("nav", { cls: "pdf-studio-nav-menu", label: "Kasturi quick navigator" });
    menu.setAttribute("role", "navigation");
    this.rowMap.clear();
    for (const item of NAV_ITEMS) {
      const badgeEl = h("span", { cls: "pdf-studio-nav-tag", text: item.tag });
      const row = h("button", {
        cls: "pdf-studio-nav-row",
        data: { navId: item.id },
        onClick: () => {
          this.setGlimpse(item.id);
          if (item.target) {
            this.openLink(item.target);
          } else if (item.id === "reading" && !this.plugin.activeMount()) {
            this.navOpen = false;
            this.syncNavUI();
          }
        }
      }, [
        h("span", { cls: "pdf-studio-nav-label", text: item.label }),
        h("span", { cls: "pdf-studio-nav-meta" }, [
          badgeEl,
          h("span", { cls: "pdf-studio-nav-chevron", text: "->" })
        ])
      ]);
      row._tagEl = badgeEl;
      const previewFn = () => this.setGlimpse(item.id);
      row.addEventListener("mouseenter", previewFn);
      row.addEventListener("focus", previewFn);
      this.rowMap.set(item.id, row);
      menu.appendChild(row);
    }
    return menu;
  }
  makePdfNavDrawer() {
    const drawer = h("div", { cls: "pdf-studio-pdf-nav-drawer" });
    drawer.hidden = true;
    return drawer;
  }
  populatePdfNavDrawer() {
    const drawer = this.ui.pdfNavDrawer;
    if (!drawer) return;
    drawer.replaceChildren();
    const drawerBody = h("div", { cls: "pdf-studio-glimpse-body pdf-studio-glimpse-compact" });
    const menu = h("nav", { cls: "pdf-studio-nav-menu pdf-studio-nav-menu-compact", label: "Kasturi Workbench quick jump" });
    for (const item of NAV_ITEMS.slice(0, 6)) {
      const row = h("button", {
        cls: "pdf-studio-nav-row",
        data: { navId: item.id },
        onClick: () => {
          this.navOpen = false;
          this.syncNavUI();
          this.openLink(item.target);
        }
      }, [
        h("span", { cls: "pdf-studio-nav-label", text: item.label }),
        h("span", { cls: "pdf-studio-nav-meta" }, [
          h("span", { cls: "pdf-studio-nav-tag", text: item.tag }),
          h("span", { cls: "pdf-studio-nav-chevron", text: "->" })
        ])
      ]);
      row.addEventListener("mouseenter", () => this.renderGlimpseInto(drawerBody, item.id));
      row.addEventListener("focus", () => this.renderGlimpseInto(drawerBody, item.id));
      menu.appendChild(row);
    }
    this.renderGlimpseInto(drawerBody, "home");
    drawer.append(menu, h("div", { cls: "pdf-studio-glimpse pdf-studio-glimpse-compact-wrap" }, [drawerBody]));
  }
  updateNavTags(telemetry) {
    var _a, _b;
    const flavor = ((_b = (_a = this.plugin).getThemeState) == null ? void 0 : _b.call(_a).flavor) || "dusk";
    const map = {
      home: "MAIN",
      library: `${telemetry.activeLib || 0} active`,
      kanban: `${telemetry.tasksOpen || 0} open`,
      kasturi: `${telemetry.kasturiCount || 0} docs`,
      systems: `${telemetry.mlCount || 0} notes`,
      career: `${telemetry.careerCount || 0} docs`,
      reading: `${telemetry.totalMarks || 0}`,
      appearance: flavor.toUpperCase()
    };
    for (const [id, row] of this.rowMap.entries()) {
      if (row._tagEl && map[id] !== void 0) {
        row._tagEl.textContent = map[id];
      }
    }
  }
  build() {
    const doc = typeof activeDocument !== "undefined" ? activeDocument : document;
    this.contentEl.replaceChildren();
    this.contentEl.classList.add("kasturi-sidebar-root");
    const menuBtn = h("button", {
      cls: "pdf-studio-icon-btn pdf-studio-menu-btn is-open",
      icon: ["menu", 15],
      label: "Toggle Kasturi Command Navigator",
      title: "Toggle Kasturi Command Navigator (\u2630)",
      onClick: () => this.toggleNavMenu()
    });
    menuBtn.setAttribute("aria-expanded", "true");
    const brandText = h("span", { cls: "pdf-studio-sb-brand-text", text: "Reading & Notes" });
    const brandWrap = h("div", { cls: "pdf-studio-sb-brand" }, [menuBtn, brandText]);
    const undoBtn = h("button", {
      cls: "pdf-studio-icon-btn",
      icon: ["undo", 14],
      label: "Undo annotation",
      title: "Undo last annotation",
      onClick: () => this.plugin.undo()
    });
    const redoBtn = h("button", {
      cls: "pdf-studio-icon-btn",
      icon: ["redo", 14],
      label: "Redo annotation",
      title: "Redo annotation",
      onClick: () => this.plugin.redo()
    });
    const resetBtn = h("button", {
      cls: "pdf-studio-icon-btn pdf-studio-reset-btn",
      label: "Reset Default Layout",
      title: "Restore default Kasturi sidebars & main dashboard",
      onClick: () => {
        var _a, _b;
        return void ((_b = (_a = this.plugin).resetWorkspaceLayout) == null ? void 0 : _b.call(_a));
      }
    }, [createResetArrowIcon()]);
    const searchBtn = h("button", {
      cls: "pdf-studio-icon-btn",
      icon: ["search", 14],
      label: "Search highlights & observations",
      title: "Search all highlights, observations & tags",
      onClick: () => new HighlightSearchModal(this.app, this.plugin).open()
    });
    const libBtn = h("button", {
      cls: "pdf-studio-icon-btn",
      icon: ["book", 14],
      label: "Open Library sidebar",
      title: "Open permanent Library shelf",
      onClick: () => void this.plugin.openLibrarySidebar()
    });
    const topbar = h("div", { cls: "pdf-studio-sb-topbar" }, [
      brandWrap,
      h("div", { cls: "pdf-studio-sb-tools" }, [undoBtn, redoBtn, resetBtn, searchBtn, libBtn])
    ]);
    const navMenu = this.makeNavMenu();
    const showNavBarBtn = h("button", {
      cls: "pdf-studio-mini-btn",
      text: "Show Menu",
      onClick: () => {
        this.navOpen = true;
        this.syncNavUI();
      }
    });
    const navToggleHint = h("div", { cls: "pdf-studio-nav-collapsed-bar" }, [
      h("span", { cls: "pdf-studio-label", text: "Inspector Mode" }),
      showNavBarBtn
    ]);
    navToggleHint.hidden = true;
    const glimpseBody = h("div", { cls: "pdf-studio-glimpse-body" });
    const glimpseBox = h("section", { cls: "pdf-studio-glimpse" }, [glimpseBody]);
    glimpseBox.setAttribute("aria-live", "polite");
    const vaultPane = h("div", { cls: "pdf-studio-vault-pane" }, [
      navMenu,
      navToggleHint,
      glimpseBox
    ]);
    const pdfNavDrawer = this.makePdfNavDrawer();
    const studioTab = h("button", {
      cls: "pdf-studio-tab is-active",
      text: "Annotate",
      data: { tab: "studio" },
      onClick: () => {
        this.tab = "studio";
        this.refresh();
      }
    });
    const notesTab = h("button", {
      cls: "pdf-studio-tab",
      text: "Notes (0)",
      data: { tab: "notes" },
      onClick: () => {
        this.tab = "notes";
        this.refresh();
      }
    });
    const tabs = h("div", { cls: "pdf-studio-tabs" }, [studioTab, notesTab]);
    const statusPage = h("span", { cls: "pdf-studio-doc-page", text: "Page 1" });
    const statusTime = h("span", { cls: "pdf-studio-doc-time", text: "0m" });
    const openNoteBtn = h("button", {
      cls: "pdf-studio-icon-btn",
      icon: ["note", 14],
      label: "Open Companion Note",
      title: "Open companion Markdown note",
      onClick: () => {
        const m = this.plugin.activeMount();
        if (m) void this.plugin.openCompanionNote(this.plugin.pathOf(m));
      }
    });
    const statusFill = h("div", { cls: "pdf-studio-lib-fill" });
    const statusTrack = h("div", { cls: "pdf-studio-doc-track" }, [statusFill]);
    const statusPills = h("div", { cls: "pdf-studio-status-pills" });
    const statusPillEls = /* @__PURE__ */ new Map();
    for (const sId of LIBRARY_STATUSES) {
      const pill = h("button", {
        cls: "pdf-studio-status-pill",
        text: STATUS_LABEL_MAP[sId] || sId,
        data: { status: sId },
        onClick: () => {
          const m = this.plugin.activeMount();
          if (m) this.plugin.setLibraryStatus(this.plugin.pathOf(m), sId);
        }
      });
      statusPillEls.set(sId, pill);
      statusPills.appendChild(pill);
    }
    const docStrip = h("div", { cls: "pdf-studio-doc-strip pdf-studio-doc-card" }, [
      h("div", { cls: "pdf-studio-doc-top" }, [
        statusPage,
        h("div", { cls: "pdf-studio-doc-right" }, [statusTime, openNoteBtn])
      ]),
      statusTrack,
      statusPills
    ]);
    const modeGroup = h("div", { cls: "pdf-studio-modes" });
    for (const md of MODE_META) {
      const btn = h("button", {
        cls: "pdf-studio-mode",
        icon: [md.icon, 14],
        label: md.label,
        title: md.label,
        data: { mode: md.id },
        onClick: () => {
          const m = this.plugin.activeMount();
          if (m) this.plugin.onModeClick(m, md.id);
        }
      });
      modeGroup.appendChild(btn);
    }
    const inkDots = h("div", { cls: "pdf-studio-ink-dots" });
    for (const c of INK_BAR_SWATCHES) {
      const sw = h("button", {
        cls: "pdf-studio-swatch",
        label: c.name,
        title: c.name,
        data: { hex: c.hex },
        style: { background: c.hex },
        onClick: () => {
          const m = this.plugin.activeMount();
          if (m) this.plugin.onSwatchClick(m, c.hex);
          else this.plugin.setColor(c.hex);
        }
      });
      inkDots.appendChild(sw);
    }
    const customPickerInput = doc.createElement("input");
    customPickerInput.type = "color";
    customPickerInput.className = "pdf-studio-custom-color-input";
    customPickerInput.value = this.plugin.settings.color || "#f5e0dc";
    customPickerInput.setAttribute("aria-label", "Custom highlight color");
    customPickerInput.addEventListener("input", (e) => {
      this.plugin.setColor(e.target.value.toLowerCase());
    });
    const customPickerLabel = doc.createElement("label");
    customPickerLabel.className = "pdf-studio-color-custom";
    customPickerLabel.title = "Custom highlight color";
    customPickerLabel.append(createIconEl("plus", 12), customPickerInput);
    const recentRow = h("div", { cls: "pdf-studio-recent" });
    const opacityValue = h("span", { cls: "pdf-studio-value", text: "45%" });
    const opacitySlider = doc.createElement("input");
    opacitySlider.type = "range";
    opacitySlider.className = "pdf-studio-slider is-inline";
    opacitySlider.min = "0.20";
    opacitySlider.max = "0.75";
    opacitySlider.step = "0.05";
    opacitySlider.value = String(this.plugin.settings.opacity || 0.45);
    opacitySlider.setAttribute("aria-label", "Highlight opacity");
    opacitySlider.addEventListener("input", (e) => {
      const v = parseFloat(e.target.value);
      opacityValue.textContent = `${Math.round(v * 100)}%`;
      this.plugin.setOpacity(v);
    });
    const inkBar = h("div", { cls: "pdf-studio-ink-bar" }, [
      inkDots,
      customPickerLabel,
      opacitySlider,
      opacityValue
    ]);
    const paperSeg = h("div", { cls: "pdf-studio-segment" });
    for (const p of [
      { id: "default", label: "Default" },
      { id: "sepia", label: "Sepia" },
      { id: "dark", label: "Dark" }
    ]) {
      paperSeg.appendChild(
        h("button", {
          cls: "pdf-studio-seg-btn",
          text: p.label,
          data: { paper: p.id },
          onClick: () => this.plugin.setPaper(p.id)
        })
      );
    }
    const zoomSeg = h("div", { cls: "pdf-studio-segment" });
    for (const z of [
      { v: "0.85", label: "85%" },
      { v: "1.0", label: "100%" },
      { v: "1.25", label: "125%" },
      { v: "page-fit", label: "Fit" }
    ]) {
      zoomSeg.appendChild(
        h("button", {
          cls: "pdf-studio-seg-btn",
          text: z.label,
          data: { zoom: z.v },
          onClick: () => {
            const m = this.plugin.activeMount();
            if (m == null ? void 0 : m.viewer) {
              m.viewer.currentScaleValue = z.v;
            }
          }
        })
      );
    }
    const hlSelBtn = h("button", {
      cls: "pdf-studio-btn pdf-studio-btn-primary",
      icon: ["highlighter", 14],
      text: "Highlight",
      onClick: () => {
        const m = this.plugin.activeMount();
        if (m) this.plugin.applyAction(m, "highlight");
      }
    });
    const obsSelBtn = h("button", {
      cls: "pdf-studio-btn",
      icon: ["note", 14],
      text: "+ Obs",
      onClick: () => {
        const m = this.plugin.activeMount();
        if (m) this.plugin.openSelectionPopoverForCurrent(m, { expanded: true, focusNote: true });
      }
    });
    const quoteSelBtn = h("button", {
      cls: "pdf-studio-btn",
      icon: ["quote", 14],
      text: "Quote",
      onClick: () => {
        const m = this.plugin.activeMount();
        if (m) this.plugin.copySelection(m, "quote");
      }
    });
    const calloutSelBtn = h("button", {
      cls: "pdf-studio-btn",
      icon: ["callout", 14],
      text: "Callout",
      onClick: () => {
        const m = this.plugin.activeMount();
        if (m) this.plugin.copySelection(m, "callout");
      }
    });
    const clearPageBtn = h("button", {
      cls: "pdf-studio-btn pdf-studio-btn-danger",
      icon: ["eraser", 14],
      text: "Clear Page",
      onClick: () => {
        const m = this.plugin.activeMount();
        if (m) this.plugin.clearCurrentPage(m);
      }
    });
    const studioPane = h("div", { cls: "pdf-studio-pane is-active", data: { pane: "studio" } }, [
      h("div", { cls: "pdf-studio-section" }, [
        h("div", { cls: "pdf-studio-label", text: "MODE" }),
        modeGroup
      ]),
      h("div", { cls: "pdf-studio-section" }, [
        h("div", { cls: "pdf-studio-label-row" }, [
          h("span", { cls: "pdf-studio-label", text: "HIGHLIGHT INK" }),
          recentRow
        ]),
        inkBar
      ]),
      h("div", { cls: "pdf-studio-section" }, [
        h("div", { cls: "pdf-studio-label", text: "PAPER & ZOOM" }),
        paperSeg,
        zoomSeg
      ]),
      h("div", { cls: "pdf-studio-section" }, [
        h("div", { cls: "pdf-studio-label", text: "SELECTION ACTIONS" }),
        h("div", { cls: "pdf-studio-actions" }, [hlSelBtn, obsSelBtn, quoteSelBtn, calloutSelBtn]),
        clearPageBtn
      ])
    ]);
    const searchInput = doc.createElement("input");
    searchInput.type = "search";
    searchInput.className = "pdf-studio-notes-search";
    searchInput.placeholder = "Filter notes, quotes, #tags...";
    searchInput.addEventListener("input", () => {
      this.query = searchInput.value;
      this.renderNotes();
    });
    const notesList = h("div", { cls: "pdf-studio-notes" });
    const deliverablesBar = h("div", { cls: "pdf-studio-deliverables-bar" }, [
      h("button", {
        cls: "pdf-studio-btn",
        text: "Matrix",
        title: "Export Literature Synthesis Matrix (.md)",
        onClick: () => {
          var _a, _b;
          return void ((_b = (_a = this.plugin).exportSynthesisMatrix) == null ? void 0 : _b.call(_a));
        }
      }),
      h("button", {
        cls: "pdf-studio-btn",
        text: "Cards",
        title: "Export Study Flashcards Pack (.md)",
        onClick: () => {
          var _a, _b;
          return void ((_b = (_a = this.plugin).exportStudyFlashcards) == null ? void 0 : _b.call(_a));
        }
      }),
      h("button", {
        cls: "pdf-studio-btn",
        text: "Bib",
        title: "Export Annotated Bibliography (.md)",
        onClick: () => {
          var _a, _b;
          return void ((_b = (_a = this.plugin).exportAnnotatedBibliography) == null ? void 0 : _b.call(_a));
        }
      })
    ]);
    const notesPane = h("div", { cls: "pdf-studio-pane", data: { pane: "notes" } }, [
      searchInput,
      notesList,
      deliverablesBar
    ]);
    const pdfPane = h("div", { cls: "pdf-studio-pdf-pane" }, [
      tabs,
      docStrip,
      studioPane,
      notesPane
    ]);
    this.ui = {
      menuBtn,
      brandText,
      undoBtn,
      redoBtn,
      resetBtn,
      vaultPane,
      navMenu,
      navToggleHint,
      glimpseBody,
      pdfNavDrawer,
      pdfPane,
      studioTab,
      notesTab,
      statusPage,
      statusTime,
      statusFill,
      statusPillEls,
      studioPane,
      notesPane,
      modeGroup,
      inkDots,
      customPickerInput,
      recentRow,
      opacitySlider,
      opacityValue,
      paperSeg,
      notesList
    };
    this.contentEl.append(topbar, pdfNavDrawer, vaultPane, pdfPane);
  }
  renderGlimpse() {
    if (!this.ui.glimpseBody) return;
    this.renderGlimpseInto(this.ui.glimpseBody, this.glimpseId);
  }
  renderGlimpseInto(container, id) {
    var _a, _b, _c, _d;
    if (!container) return;
    container.replaceChildren();
    if (id === "reading") {
      this.renderReadingGlimpse(container);
      return;
    }
    if (id === "appearance") {
      this.renderAppearanceGlimpse(container);
      return;
    }
    const telemetry = ((_b = (_a = this.plugin).getQuickTelemetry) == null ? void 0 : _b.call(_a)) || {
      notesCount: 0,
      pdfCount: 0,
      tasksDone: 0,
      tasksOpen: 0,
      taskPct: 0,
      activeLib: 0,
      totalMarks: 0,
      mlCount: 0,
      engCount: 0,
      careerCount: 0,
      kasturiCount: 0
    };
    const headTitleMap = {
      home: "Workspace Home",
      library: "Personal Library & Research",
      kanban: "Kanban Sprint Board",
      kasturi: "Kasturi OS Project",
      systems: "ML Systems Hub",
      career: "Engineering & Career"
    };
    const subMap = {
      home: `${telemetry.notesCount} notes \xB7 ${telemetry.tasksDone} done \xB7 ${telemetry.tasksOpen} open`,
      library: `${telemetry.activeLib} reading \xB7 ${telemetry.pdfCount} PDFs \xB7 ${telemetry.totalMarks} marks`,
      kanban: `${telemetry.taskPct}% sprint completion across boards`,
      kasturi: `v1.1.1 \xB7 Unified Theme, PDF Studio & OS`,
      systems: `${telemetry.mlCount} ML Systems specs, chapters & guides`,
      career: `${telemetry.careerCount} Career + ${telemetry.engCount} Engineering docs`
    };
    const ctaMap = {
      home: "Open Home Dashboard",
      library: "Open Library Dashboard",
      kanban: "Open Kanban Board",
      kasturi: "Open Kasturi Hub",
      systems: "Open ML Systems",
      career: "Open Career Hub"
    };
    const targetMap = Object.fromEntries(NAV_ITEMS.filter((x) => x.target).map((x) => [x.id, x.target]));
    container.append(
      h("div", { cls: "pdf-studio-glimpse-head" }, [
        h("div", { cls: "pdf-studio-glimpse-kicker", text: `GLIMPSE // ${id.toUpperCase()}` }),
        h("div", { cls: "pdf-studio-glimpse-title", text: headTitleMap[id] || "Kasturi" }),
        h("div", { cls: "pdf-studio-glimpse-sub", text: subMap[id] || "" })
      ])
    );
    if (id === "home") {
      container.append(
        h("div", { cls: "pdf-studio-glimpse-stats" }, [
          h("div", { cls: "pdf-studio-glimpse-stat" }, [
            h("span", { cls: "pdf-studio-glimpse-val", text: String(telemetry.notesCount) }),
            h("span", { cls: "pdf-studio-glimpse-lbl", text: "Notes" })
          ]),
          h("div", { cls: "pdf-studio-glimpse-stat" }, [
            h("span", { cls: "pdf-studio-glimpse-val", text: `${telemetry.taskPct}%` }),
            h("span", { cls: "pdf-studio-glimpse-lbl", text: "Tasks" })
          ]),
          h("div", { cls: "pdf-studio-glimpse-stat" }, [
            h("span", { cls: "pdf-studio-glimpse-val", text: String(telemetry.totalMarks) }),
            h("span", { cls: "pdf-studio-glimpse-lbl", text: "Marks" })
          ])
        ]),
        h("div", { cls: "pdf-studio-vault-actions" }, [
          h("button", {
            cls: "pdf-studio-mini-btn",
            text: "Library",
            onClick: () => this.openLink("Library Dashboard.md")
          }),
          h("button", {
            cls: "pdf-studio-mini-btn",
            text: "Kanban",
            onClick: () => this.openLink("Kanban Dashboard.md")
          })
        ])
      );
    } else if (id === "library") {
      const items = (((_d = (_c = this.plugin).getLibrarySummary) == null ? void 0 : _d.call(_c)) || []).slice(0, 3);
      if (!items.length) {
        container.append(h("div", { cls: "pdf-studio-vault-empty", text: "Open any PDF or click Scan PDFs to track reading." }));
      } else {
        const list = h("div", { cls: "pdf-studio-vault-list" });
        for (const it of items) {
          const pct = it.percentComplete || 0;
          list.appendChild(
            h("button", {
              cls: "pdf-studio-vault-read-item pdf-studio-glimpse-row-btn",
              onClick: () => void this.plugin.openPdfAtPage(it.path, it.currentPage || 1)
            }, [
              h("div", { cls: "pdf-studio-vault-read-top" }, [
                h("span", { cls: "pdf-studio-vault-read-name", text: it.title || basenameOf(it.path) }),
                h("span", { cls: "pdf-studio-vault-page", text: `p.${it.currentPage || 1}${pct ? ` \xB7 ${pct}%` : ""}` })
              ]),
              h("div", { cls: "pdf-studio-lib-track" }, [
                h("div", { cls: "pdf-studio-lib-fill", style: { width: `${Math.max(4, pct)}%` } })
              ])
            ])
          );
        }
        container.append(list);
      }
    } else {
      const presets = id === "kasturi" ? [
        { title: "Kasturi Command Index", path: "Projects/Kasturi/00_INDEX.md" },
        { title: "Kasturi Sprint Kanban", path: "Projects/Kasturi/Kasturi Kanban.md" },
        { title: "Release & Feature Log", path: "Projects/Kasturi/Release & Feature Log.md" }
      ] : id === "career" ? [
        { title: "Career & Prep Dashboard", path: "Career Dashboard.md" },
        { title: "Engineering Dashboard", path: "Engineering Dashboard.md" }
      ] : null;
      const list = h("div", { cls: "pdf-studio-glimpse-list" });
      if (presets) {
        for (const link of presets) {
          list.appendChild(
            h("button", {
              cls: "pdf-studio-glimpse-file-btn",
              onClick: () => this.openLink(link.path)
            }, [
              h("span", { cls: "pdf-studio-glimpse-file-name", text: link.title }),
              h("span", { cls: "pdf-studio-glimpse-file-tag", text: "->" })
            ])
          );
        }
      } else {
        const folder = id === "kanban" ? "Projects/" : "ML Systems/";
        const files = this.listFilesInFolder(folder, 4);
        if (files.length) {
          for (const f of files) {
            list.appendChild(
              h("button", {
                cls: "pdf-studio-glimpse-file-btn",
                onClick: () => this.openLink(f.path)
              }, [
                h("span", { cls: "pdf-studio-glimpse-file-name", text: f.basename || basenameOf(f.path) }),
                h("span", { cls: "pdf-studio-glimpse-file-tag", text: "->" })
              ])
            );
          }
        } else {
          list.appendChild(h("div", { cls: "pdf-studio-vault-empty", text: `Click below to open ${headTitleMap[id]}.` }));
        }
      }
      container.append(list);
    }
    container.append(
      h("button", {
        cls: "pdf-studio-btn pdf-studio-btn-primary pdf-studio-glimpse-cta",
        text: ctaMap[id] || "Open",
        onClick: () => this.openLink(targetMap[id])
      })
    );
  }
  renderReadingGlimpse(container) {
    var _a, _b, _c, _d, _e, _f;
    const noteCtx = (_b = (_a = this.plugin).activeMarkdownContext) == null ? void 0 : _b.call(_a);
    const copyLinkBtn = h("button", {
      cls: "pdf-studio-mini-btn",
      icon: ["link", 12],
      text: "Copy Wikilink",
      onClick: () => {
        var _a2;
        if (!noteCtx) return;
        const target = ((_a2 = noteCtx.file) == null ? void 0 : _a2.basename) || noteCtx.title;
        void this.plugin.copyText(`[[${target}]]`);
        new import_obsidian5.Notice(`Copied [[${target}]]`);
      }
    });
    const openLibBtn = h("button", {
      cls: "pdf-studio-mini-btn",
      icon: ["book", 12],
      text: "Open Library",
      onClick: () => {
        var _a2, _b2;
        if (typeof ((_b2 = (_a2 = this.app) == null ? void 0 : _a2.workspace) == null ? void 0 : _b2.openLinkText) === "function") {
          this.app.workspace.openLinkText("Library Dashboard.md", "", false);
        } else {
          void this.plugin.openLibrarySidebar();
        }
      }
    });
    const noteCard = h("div", { cls: "pdf-studio-vault-card" }, [
      h("div", { cls: "pdf-studio-label-row" }, [
        h("span", { cls: "pdf-studio-label", text: "ACTIVE NOTE" }),
        h("span", { cls: "pdf-studio-vault-chip", text: "Vault Mode" })
      ]),
      h("div", {
        cls: "pdf-studio-vault-title",
        text: noteCtx ? noteCtx.title : "Obsidian Workspace"
      }),
      h("div", {
        cls: "pdf-studio-vault-sub",
        text: noteCtx ? `${noteCtx.folder === "/" ? "Vault Root" : noteCtx.folder}${noteCtx.wordCount != null ? ` \xB7 ${noteCtx.wordCount} words` : ""}` : "Open any note or PDF to inspect"
      }),
      h("div", { cls: "pdf-studio-vault-actions" }, [copyLinkBtn, openLibBtn])
    ]);
    const scanBtn = h("button", {
      cls: "pdf-studio-mini-btn",
      text: "Scan PDFs",
      onClick: async () => {
        const added = await this.plugin.scanVaultPdfs();
        new import_obsidian5.Notice(added > 0 ? `Indexed ${added} new PDF(s)` : "Library up to date");
        this.refresh();
      }
    });
    const continueSection = h("div", { cls: "pdf-studio-vault-section" }, [
      h("div", { cls: "pdf-studio-label-row" }, [
        h("span", { cls: "pdf-studio-label", text: "CONTINUE READING" }),
        scanBtn
      ])
    ]);
    const libItems = (((_d = (_c = this.plugin).getLibrarySummary) == null ? void 0 : _d.call(_c)) || []).slice(0, 3);
    if (!libItems.length) {
      continueSection.appendChild(
        h("div", { cls: "pdf-studio-vault-empty", text: "Open any PDF or click Scan PDFs to track reading." })
      );
    } else {
      const list = h("div", { cls: "pdf-studio-vault-list" });
      for (const it of libItems) {
        const pct = it.percentComplete || 0;
        const row = h("div", {
          cls: "pdf-studio-vault-read-item",
          onClick: () => void this.plugin.openPdfAtPage(it.path, it.currentPage || 1)
        }, [
          h("div", { cls: "pdf-studio-vault-read-top" }, [
            h("span", { cls: "pdf-studio-vault-read-name", text: it.title || basenameOf(it.path) }),
            h("span", { cls: "pdf-studio-vault-page", text: `p.${it.currentPage || 1}${it.totalPages ? `/${it.totalPages}` : ""}${pct ? ` \xB7 ${pct}%` : ""}` })
          ]),
          h("div", { cls: "pdf-studio-lib-track" }, [
            h("div", { cls: "pdf-studio-lib-fill", style: { width: `${Math.max(4, pct)}%` } })
          ])
        ]);
        row.setAttribute("role", "button");
        row.tabIndex = 0;
        list.appendChild(row);
      }
      continueSection.appendChild(list);
    }
    const recentSection = h("div", { cls: "pdf-studio-vault-section" }, [
      h("div", { cls: "pdf-studio-label-row" }, [
        h("span", { cls: "pdf-studio-label", text: "RECENT HIGHLIGHTS" }),
        h("span", { cls: "pdf-studio-vault-meta", text: "Click to insert" })
      ])
    ]);
    const recent = ((_f = (_e = this.plugin).getRecentHighlights) == null ? void 0 : _f.call(_e, 4)) || [];
    if (!recent.length) {
      recentSection.appendChild(
        h("div", { cls: "pdf-studio-vault-empty", text: "Highlight passages inside any PDF to quote them here." })
      );
    } else {
      const list = h("div", { cls: "pdf-studio-vault-list" });
      for (const rec of recent) {
        const snippet = (rec.selectedText || rec.note || "PDF annotation").slice(0, 96);
        const card = h("button", {
          cls: "pdf-studio-quote-card",
          title: "Click to insert blockquote into active note",
          style: { "border-left": `3px solid ${rec.color || "#f5e0dc"}` },
          onClick: () => void this.plugin.insertQuoteIntoActiveNote(rec)
        }, [
          h("div", { cls: "pdf-studio-quote-foot" }, [
            h("span", { cls: "pdf-studio-vault-page", text: `${rec.pdfTitle || basenameOf(rec.pdfPath)} \xB7 p.${rec.page}` }),
            h("span", { cls: "pdf-studio-vault-meta", text: observationMeta(rec.observationType).label })
          ]),
          h("div", { cls: "pdf-studio-note-quote", text: snippet }),
          rec.note ? h("div", { cls: "pdf-studio-note-body", text: rec.note.slice(0, 72) }) : null
        ]);
        list.appendChild(card);
      }
      recentSection.appendChild(list);
    }
    container.append(noteCard, continueSection, recentSection);
  }
  renderAppearanceGlimpse(container) {
    var _a, _b;
    const state = ((_b = (_a = this.plugin).getThemeState) == null ? void 0 : _b.call(_a)) || { flavor: "dusk", paper: "none", petalsOff: false };
    const flavorGrid = h("div", { cls: "pdf-studio-appearance-grid" });
    for (const fl of FLAVOR_OPTIONS) {
      const btn = h("button", {
        cls: `pdf-studio-flavor-btn${state.flavor === fl.id ? " is-active" : ""}`,
        data: { flavor: fl.id },
        onClick: () => {
          var _a2, _b2;
          (_b2 = (_a2 = this.plugin).applyThemeFlavor) == null ? void 0 : _b2.call(_a2, fl.id);
          this.refresh();
        }
      }, [
        h("span", { cls: "pdf-studio-flavor-dot", style: { background: fl.swatch, "border-color": fl.accent } }),
        h("span", { text: fl.label })
      ]);
      flavorGrid.appendChild(btn);
    }
    const paperGrid = h("div", { cls: "pdf-studio-segment" });
    for (const pp of PAPER_OPTIONS) {
      paperGrid.appendChild(
        h("button", {
          cls: `pdf-studio-seg-btn${state.paper === pp.id ? " is-active" : ""}`,
          text: pp.label,
          data: { paperBg: pp.id },
          onClick: () => {
            var _a2, _b2;
            (_b2 = (_a2 = this.plugin).applyPaperMode) == null ? void 0 : _b2.call(_a2, pp.id);
            this.refresh();
          }
        })
      );
    }
    const petalsBtn = h("button", {
      cls: `pdf-studio-btn${!state.petalsOff ? " pdf-studio-btn-primary" : ""}`,
      text: state.petalsOff ? "Petals: Off" : "Petals: Active",
      onClick: () => {
        var _a2, _b2;
        (_b2 = (_a2 = this.plugin).togglePetals) == null ? void 0 : _b2.call(_a2);
        this.refresh();
      }
    });
    const resetBtn = h("button", {
      cls: "pdf-studio-btn",
      text: "Reset Layout",
      onClick: () => {
        var _a2, _b2;
        return void ((_b2 = (_a2 = this.plugin).resetWorkspaceLayout) == null ? void 0 : _b2.call(_a2));
      }
    });
    const shareBtn = h("button", {
      cls: "pdf-studio-btn",
      icon: ["share", 13],
      text: "Open Share Studio",
      onClick: () => {
        var _a2, _b2;
        return void ((_b2 = (_a2 = this.plugin).openShareModal) == null ? void 0 : _b2.call(_a2, "dual"));
      }
    });
    container.append(
      h("div", { cls: "pdf-studio-glimpse-head" }, [
        h("div", { cls: "pdf-studio-glimpse-kicker", text: "GLIMPSE // APPEARANCE" }),
        h("div", { cls: "pdf-studio-glimpse-title", text: "Kasturi Theme & Layout" }),
        h("div", { cls: "pdf-studio-glimpse-sub", text: `Flavor: ${state.flavor} \xB7 Paper: ${state.paper}` })
      ]),
      h("div", { cls: "pdf-studio-section" }, [
        h("div", { cls: "pdf-studio-label", text: "THEME FLAVOR" }),
        flavorGrid
      ]),
      h("div", { cls: "pdf-studio-section" }, [
        h("div", { cls: "pdf-studio-label", text: "NOTEBOOK SURFACE" }),
        paperGrid
      ]),
      h("div", { cls: "pdf-studio-section" }, [
        h("div", { cls: "pdf-studio-label", text: "WORKSPACE ACTIONS" }),
        h("div", { cls: "pdf-studio-actions" }, [petalsBtn, resetBtn]),
        shareBtn
      ])
    );
  }
  updateProgressOnly(targetPath) {
    var _a, _b;
    if (!this.ui.pdfPane || this.ui.pdfPane.hidden) return;
    const mount = this.plugin.activeMount();
    if (!mount) return;
    const path = this.plugin.pathOf(mount);
    if (targetPath && path !== targetPath) return;
    const entry = this.plugin.ensureLibraryEntry(path, mount.viewer && mount.viewer.pagesCount || 0);
    const activePage = ((_a = mount.viewer) == null ? void 0 : _a.currentPageNumber) || (entry == null ? void 0 : entry.currentPage) || 1;
    const totalPages = (entry == null ? void 0 : entry.totalPages) || ((_b = mount.viewer) == null ? void 0 : _b.pagesCount) || 0;
    const pct = (entry == null ? void 0 : entry.status) === "completed" ? 100 : totalPages > 0 ? Math.min(100, Math.round(activePage / totalPages * 100)) : 0;
    if (this.ui.statusPage) {
      this.ui.statusPage.textContent = totalPages > 0 ? `Page ${activePage} / ${totalPages} \xB7 ${pct}%` : `Page ${activePage}`;
    }
    if (this.ui.statusTime) {
      this.ui.statusTime.textContent = `${Math.round((entry == null ? void 0 : entry.readingTimeMinutes) || 0)}m`;
    }
    if (this.ui.statusFill) {
      this.ui.statusFill.style.width = `${Math.max(4, pct)}%`;
    }
  }
  refresh() {
    var _a, _b, _c, _d;
    if (!this.ui.pdfPane) return;
    const mount = this.plugin.activeMount();
    const isPdf = Boolean(mount);
    const mountKey = mount ? this.plugin.pathOf(mount) : null;
    if (mountKey !== this.activeMountKey) {
      this.activeMountKey = mountKey;
      this.navOpen = !isPdf;
    }
    this.ui.brandText.textContent = isPdf ? "Workbench" : "Reading & Notes";
    this.ui.undoBtn.hidden = !isPdf;
    this.ui.redoBtn.hidden = !isPdf;
    this.ui.vaultPane.hidden = isPdf;
    this.ui.pdfPane.hidden = !isPdf;
    if (!isPdf) {
      if (this.navOpen) {
        const telemetry = (_b = (_a = this.plugin).getQuickTelemetry) == null ? void 0 : _b.call(_a);
        if (telemetry) this.updateNavTags(telemetry);
      }
      this.syncNavUI();
      this.renderGlimpse();
      return;
    }
    this.syncNavUI();
    const isNoted = (a) => Boolean(a.note && a.note.trim()) || Array.isArray(a.tags) && a.tags.length > 0 || a.observationType && a.observationType !== "note";
    const path = this.plugin.pathOf(mount);
    const entry = this.plugin.ensureLibraryEntry(path, mount.viewer && mount.viewer.pagesCount || 0);
    const all = this.plugin.list(path);
    const notedCount = all.filter(isNoted).length;
    const activePage = ((_c = mount.viewer) == null ? void 0 : _c.currentPageNumber) || (entry == null ? void 0 : entry.currentPage) || 1;
    const totalPages = (entry == null ? void 0 : entry.totalPages) || ((_d = mount.viewer) == null ? void 0 : _d.pagesCount) || 0;
    const pct = (entry == null ? void 0 : entry.status) === "completed" ? 100 : totalPages > 0 ? Math.min(100, Math.round(activePage / totalPages * 100)) : 0;
    this.ui.notesTab.textContent = `Notes (${notedCount})`;
    this.ui.studioTab.classList.toggle("is-active", this.tab === "studio");
    this.ui.notesTab.classList.toggle("is-active", this.tab === "notes");
    this.ui.studioPane.classList.toggle("is-active", this.tab === "studio");
    this.ui.notesPane.classList.toggle("is-active", this.tab === "notes");
    this.ui.statusPage.textContent = totalPages > 0 ? `Page ${activePage} / ${totalPages} \xB7 ${pct}%` : `Page ${activePage}`;
    this.ui.statusTime.textContent = `${Math.round((entry == null ? void 0 : entry.readingTimeMinutes) || 0)}m`;
    this.ui.statusFill.style.width = `${Math.max(4, pct)}%`;
    for (const [stId, pillEl] of this.ui.statusPillEls.entries()) {
      pillEl.classList.toggle("is-active", (entry == null ? void 0 : entry.status) === stId);
    }
    for (const btn of this.ui.modeGroup.querySelectorAll(".pdf-studio-mode")) {
      btn.classList.toggle("is-active", btn.dataset.mode === this.plugin.toolMode);
    }
    for (const sw of this.ui.inkDots.querySelectorAll(".pdf-studio-swatch")) {
      sw.classList.toggle("is-active", sw.dataset.hex === this.plugin.settings.color);
    }
    if (this.ui.customPickerInput) {
      this.ui.customPickerInput.value = /^#[0-9a-fA-F]{6}$/.test(this.plugin.settings.color || "") ? this.plugin.settings.color : "#f5e0dc";
    }
    this.ui.recentRow.replaceChildren();
    for (const hex of (this.plugin.settings.recentColors || []).slice(0, 3)) {
      const dot = h("button", {
        cls: `pdf-studio-recent-dot${hex === this.plugin.settings.color ? " is-active" : ""}`,
        label: `Recent ${colorName(hex)}`,
        title: `Recent: ${colorName(hex)}`,
        style: { background: hex },
        onClick: () => {
          const m = this.plugin.activeMount();
          if (m) this.plugin.onSwatchClick(m, hex);
          else this.plugin.setColor(hex);
        }
      });
      this.ui.recentRow.appendChild(dot);
    }
    const op = this.plugin.settings.opacity || 0.45;
    this.ui.opacitySlider.value = String(op);
    this.ui.opacityValue.textContent = `${Math.round(op * 100)}%`;
    for (const pb of this.ui.paperSeg.querySelectorAll(".pdf-studio-seg-btn")) {
      pb.classList.toggle("is-active", pb.dataset.paper === this.plugin.settings.paperMode);
    }
    if (this.tab === "notes") {
      this.renderNotes();
    }
  }
  renderNotes() {
    if (!this.ui.notesList) return;
    this.ui.notesList.replaceChildren();
    const mount = this.plugin.activeMount();
    const path = mount ? this.plugin.pathOf(mount) : null;
    if (!path) return;
    const isNoted = (a) => Boolean(a.note && a.note.trim()) || Array.isArray(a.tags) && a.tags.length > 0 || a.observationType && a.observationType !== "note";
    const q = this.query.trim().toLowerCase();
    const allSorted = this.plugin.sortedAnnotations(path);
    const baseList = q || this.showAllMarks ? allSorted : allSorted.filter(isNoted);
    const plainCount = allSorted.length - allSorted.filter(isNoted).length;
    const list = baseList.filter((a) => {
      if (!q) return true;
      return (a.selectedText || "").toLowerCase().includes(q) || (a.note || "").toLowerCase().includes(q) || (a.observationType || "").toLowerCase().includes(q) || (a.tags || []).some((t) => `#${t}`.toLowerCase().includes(q));
    });
    if (!list.length) {
      this.ui.notesList.appendChild(
        h("div", {
          cls: "pdf-studio-empty",
          text: q ? "No matching annotations." : plainCount > 0 ? `${plainCount} plain highlight(s) captured.` : "Select PDF text or add an observation."
        })
      );
      if (!q && !this.showAllMarks && plainCount > 0) {
        this.ui.notesList.appendChild(
          h("button", {
            cls: "pdf-studio-mini-btn",
            text: `Show plain highlights (${plainCount})`,
            onClick: () => {
              this.showAllMarks = true;
              this.renderNotes();
            }
          })
        );
      }
      return;
    }
    for (const a of list) {
      const obs = observationMeta(a.observationType);
      const editBtn = h("button", {
        cls: "pdf-studio-icon-btn pdf-studio-row-reveal",
        icon: ["pencil", 12],
        label: "Edit annotation",
        title: "Edit",
        onClick: () => {
          const m = this.plugin.activeMount();
          if (m) this.plugin.openNoteEditor(m, a.id);
        }
      });
      const delBtn = h("button", {
        cls: "pdf-studio-icon-btn pdf-studio-row-reveal",
        icon: ["trash", 12],
        label: "Delete annotation",
        title: "Delete",
        onClick: () => {
          const m = this.plugin.activeMount();
          if (m) this.plugin.removeAnnotations(m, [a.id]);
        }
      });
      const card = h("div", {
        cls: "pdf-studio-note-card",
        style: { "--pdf-studio-note-accent": a.color || "#f5e0dc" },
        onClick: () => {
          const m = this.plugin.activeMount();
          if (m) this.plugin.jumpTo(m, a.id);
        }
      }, [
        h("div", { cls: "pdf-studio-note-card-head" }, [
          h("span", { cls: "pdf-studio-note-page", text: `p. ${a.page}` }),
          h("div", { cls: "pdf-studio-row-right" }, [
            h("span", { cls: "pdf-studio-card-obs", text: obs.label }),
            editBtn,
            delBtn
          ])
        ]),
        a.selectedText ? h("div", { cls: "pdf-studio-note-quote", text: a.selectedText.slice(0, 120) }) : null,
        a.note ? h("div", { cls: "pdf-studio-note-body", text: a.note }) : null,
        (a.tags || []).length > 0 ? h("div", { cls: "pdf-studio-card-tags" }, (a.tags || []).map((t) => h("span", { cls: "pdf-studio-tag-pill", text: `#${t}` }))) : null
      ]);
      this.ui.notesList.appendChild(card);
    }
  }
};
var KasturiLibrarySidebarView = class extends import_obsidian5.ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.query = "";
    this.statusFilter = "all";
    this.ui = {};
  }
  getViewType() {
    return VIEW_TYPE_KASTURI_LIBRARY;
  }
  getDisplayText() {
    return "Kasturi Library";
  }
  getIcon() {
    return "book-open";
  }
  async onOpen() {
    this.build();
    this.refresh();
  }
  async onClose() {
    this.ui = {};
  }
  build() {
    const doc = typeof activeDocument !== "undefined" ? activeDocument : document;
    this.contentEl.replaceChildren();
    this.contentEl.classList.add("kasturi-sidebar-root");
    const resetBtn = h("button", {
      cls: "pdf-studio-icon-btn pdf-studio-reset-btn",
      label: "Reset Default Layout",
      title: "Restore default Kasturi layout",
      onClick: () => {
        var _a, _b;
        return void ((_b = (_a = this.plugin).resetWorkspaceLayout) == null ? void 0 : _b.call(_a));
      }
    }, [createResetArrowIcon()]);
    const scanBtn = h("button", {
      cls: "pdf-studio-icon-btn",
      icon: ["book", 14],
      label: "Scan vault PDFs",
      title: "Scan vault for PDFs",
      onClick: async () => {
        const added = await this.plugin.scanVaultPdfs();
        new import_obsidian5.Notice(added > 0 ? `Indexed ${added} new PDF(s)` : "Library up to date");
        this.refresh();
      }
    });
    const dashBtn = h("button", {
      cls: "pdf-studio-icon-btn",
      icon: ["layoutDashboard", 14],
      label: "Open Library Dashboard",
      title: "Open Library Dashboard",
      onClick: () => {
        var _a, _b;
        if (typeof ((_b = (_a = this.app) == null ? void 0 : _a.workspace) == null ? void 0 : _b.openLinkText) === "function") {
          this.app.workspace.openLinkText("Library Dashboard.md", "", false);
        }
      }
    });
    const topbar = h("div", { cls: "pdf-studio-sb-topbar" }, [
      h("div", { cls: "pdf-studio-sb-brand" }, [h("span", { cls: "pdf-studio-sb-brand-text", text: "Kasturi Library" })]),
      h("div", { cls: "pdf-studio-sb-tools" }, [resetBtn, scanBtn, dashBtn])
    ]);
    const kpis = h("div", { cls: "pdf-studio-sb-kpis" });
    const search = doc.createElement("input");
    search.type = "search";
    search.className = "pdf-studio-notes-search";
    search.placeholder = "Filter books, papers, notes...";
    search.addEventListener("input", () => {
      this.query = search.value;
      this.renderList();
    });
    const filterPills = h("div", { cls: "pdf-studio-status-pills is-lib-filter" });
    const filterMap = /* @__PURE__ */ new Map();
    for (const f of ["all", ...LIBRARY_STATUSES]) {
      const btn = h("button", {
        cls: `pdf-studio-status-pill${f === "all" ? " is-active" : ""}`,
        text: f === "all" ? "All" : STATUS_LABEL_MAP[f] || f,
        onClick: () => {
          this.statusFilter = f;
          for (const [k, el] of filterMap.entries()) el.classList.toggle("is-active", k === f);
          this.renderList();
        }
      });
      filterMap.set(f, btn);
      filterPills.appendChild(btn);
    }
    const list = h("div", { cls: "pdf-studio-sb-lib-list" });
    const matrixBtn = h("button", {
      cls: "pdf-studio-btn pdf-studio-btn-primary",
      text: "Synthesis Matrix",
      onClick: () => void this.plugin.exportSynthesisMatrix()
    });
    const deckBtn = h("button", {
      cls: "pdf-studio-btn",
      text: "Flashcard Pack",
      onClick: () => void this.plugin.exportStudyFlashcards()
    });
    const footer = h("div", { cls: "pdf-studio-sb-footer" }, [matrixBtn, deckBtn]);
    this.ui = { kpis, list };
    this.contentEl.append(topbar, kpis, search, filterPills, list, footer);
  }
  updateProgressOnly(targetPath) {
    var _a, _b;
    if (!this.ui.pdfPane || this.ui.pdfPane.hidden) return;
    const mount = this.plugin.activeMount();
    if (!mount) return;
    const path = this.plugin.pathOf(mount);
    if (targetPath && path !== targetPath) return;
    const entry = this.plugin.ensureLibraryEntry(path, mount.viewer && mount.viewer.pagesCount || 0);
    const activePage = ((_a = mount.viewer) == null ? void 0 : _a.currentPageNumber) || (entry == null ? void 0 : entry.currentPage) || 1;
    const totalPages = (entry == null ? void 0 : entry.totalPages) || ((_b = mount.viewer) == null ? void 0 : _b.pagesCount) || 0;
    const pct = (entry == null ? void 0 : entry.status) === "completed" ? 100 : totalPages > 0 ? Math.min(100, Math.round(activePage / totalPages * 100)) : 0;
    if (this.ui.statusPage) {
      this.ui.statusPage.textContent = totalPages > 0 ? `Page ${activePage} / ${totalPages} \xB7 ${pct}%` : `Page ${activePage}`;
    }
    if (this.ui.statusTime) {
      this.ui.statusTime.textContent = `${Math.round((entry == null ? void 0 : entry.readingTimeMinutes) || 0)}m`;
    }
    if (this.ui.statusFill) {
      this.ui.statusFill.style.width = `${Math.max(4, pct)}%`;
    }
  }
  refresh() {
    var _a, _b;
    if (!this.ui.kpis) return;
    const entries = ((_b = (_a = this.plugin).getLibrarySummary) == null ? void 0 : _b.call(_a)) || [];
    const readingCount = entries.filter((e) => e.status === "reading").length;
    const completedCount = entries.filter((e) => e.status === "completed").length;
    const totalMarks = entries.reduce((sum, e) => sum + (e.annotationsCount || 0), 0);
    this.ui.kpis.replaceChildren(
      h("div", { cls: "pdf-studio-sb-kpi" }, [
        h("div", { cls: "pdf-studio-label", text: "Books" }),
        h("div", { cls: "pdf-studio-value", text: String(entries.length) })
      ]),
      h("div", { cls: "pdf-studio-sb-kpi" }, [
        h("div", { cls: "pdf-studio-label", text: "Active" }),
        h("div", { cls: "pdf-studio-value", text: String(readingCount) })
      ]),
      h("div", { cls: "pdf-studio-sb-kpi" }, [
        h("div", { cls: "pdf-studio-label", text: "Done" }),
        h("div", { cls: "pdf-studio-value", text: String(completedCount) })
      ]),
      h("div", { cls: "pdf-studio-sb-kpi" }, [
        h("div", { cls: "pdf-studio-label", text: "Marks" }),
        h("div", { cls: "pdf-studio-value", text: String(totalMarks) })
      ])
    );
    this.renderList();
  }
  renderList() {
    var _a, _b;
    if (!this.ui.list) return;
    this.ui.list.replaceChildren();
    const q = this.query.trim().toLowerCase();
    const entries = (((_b = (_a = this.plugin).getLibrarySummary) == null ? void 0 : _b.call(_a)) || []).filter((e) => this.statusFilter === "all" || e.status === this.statusFilter).filter((e) => !q || (e.title || "").toLowerCase().includes(q) || (e.path || "").toLowerCase().includes(q));
    if (!entries.length) {
      this.ui.list.appendChild(
        h("div", { cls: "pdf-studio-empty", text: "No PDFs indexed yet. Click Scan vault PDFs above." })
      );
      return;
    }
    for (const item of entries) {
      const pct = item.percentComplete || 0;
      const openPdf = h("button", {
        cls: "pdf-studio-mini-btn",
        text: `Resume p.${item.currentPage || 1}`,
        onClick: () => void this.plugin.openPdfAtPage(item.path, item.currentPage || 1)
      });
      const openNote = h("button", {
        cls: "pdf-studio-mini-btn",
        text: "Note",
        onClick: () => void this.plugin.openCompanionNote(item.path)
      });
      this.ui.list.appendChild(
        h("div", { cls: "pdf-studio-sb-lib-item" }, [
          h("div", { cls: "pdf-studio-sb-lib-top" }, [
            h("span", { cls: "pdf-studio-sb-lib-title", text: item.title || basenameOf(item.path) }),
            h("span", { cls: "pdf-studio-vault-chip", text: STATUS_LABEL_MAP[item.status] || item.status })
          ]),
          h("div", { cls: "pdf-studio-sb-lib-foot" }, [
            h("span", { cls: "pdf-studio-vault-meta", text: `p.${item.currentPage || 1}${item.totalPages ? `/${item.totalPages}` : ""} \xB7 ${item.annotationsCount || 0} marks` }),
            h("span", { cls: "pdf-studio-vault-page", text: `${pct}%` })
          ]),
          h("div", { cls: "pdf-studio-lib-track" }, [
            h("div", { cls: "pdf-studio-lib-fill", style: { width: `${Math.max(4, pct)}%` } })
          ]),
          h("div", { cls: "pdf-studio-vault-actions" }, [openPdf, openNote])
        ])
      );
    }
  }
};

// src/selection-cache.mjs
var PDF_SELECTION_KEYS = /* @__PURE__ */ new Set([
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "End",
  "Home",
  "PageDown",
  "PageUp",
  "Shift"
]);
function shouldCacheLiveSelection(event, pdfViewerEl, selection) {
  const target = event && event.target;
  if (!target || !pdfViewerEl || typeof pdfViewerEl.contains !== "function" || !selection || selection.rangeCount < 1 || selection.isCollapsed || !selection.anchorNode) {
    return false;
  }
  const key = String(event.key || "");
  const isSelectionKey = PDF_SELECTION_KEYS.has(key) || Boolean((event.ctrlKey || event.metaKey) && key.toLowerCase() === "a");
  if (!isSelectionKey) return false;
  const isEditableTarget = typeof target.closest === "function" && Boolean(target.closest("input, textarea, select, [contenteditable]:not([contenteditable='false']), [role='textbox']"));
  if (isEditableTarget) return false;
  const targetInViewer = pdfViewerEl.contains(target);
  const targetWrapsViewer = typeof target.contains === "function" && target.contains(pdfViewerEl);
  return (targetInViewer || targetWrapsViewer) && pdfViewerEl.contains(selection.anchorNode);
}

// src/toolbar-strip.mjs
function mountToolbarStripWhenAvailable(container, ui, createStrip, MutationObserverCtor) {
  var _a;
  const mount = () => {
    const host = container.querySelector(".pdf-toolbar-right") || container.querySelector(".pdf-toolbar");
    if (!host) return false;
    if (!ui.tbStrip) ui.tbStrip = createStrip();
    if (ui.tbStrip.parentNode !== host) host.appendChild(ui.tbStrip);
    return true;
  };
  if (mount()) {
    (_a = ui.toolbarObserver) == null ? void 0 : _a.disconnect();
    ui.toolbarObserver = null;
    return true;
  }
  if (!ui.toolbarObserver && MutationObserverCtor) {
    const observer = new MutationObserverCtor(() => {
      if (!mount()) return;
      observer.disconnect();
      if (ui.toolbarObserver === observer) ui.toolbarObserver = null;
    });
    ui.toolbarObserver = observer;
    observer.observe(container, { childList: true, subtree: false });
  }
  return false;
}

// src/main.js
var PdfStudioPlugin = class extends import_obsidian6.Plugin {
  async onload() {
    this.store = migrateStore(await this.loadData() || {});
    this.settings = this.store.settings;
    this.toolMode = "select";
    this.undoStack = [];
    this.redoStack = [];
    this.mounts = /* @__PURE__ */ new Map();
    this.hookedDocs = /* @__PURE__ */ new WeakSet();
    this.lastMainLeaf = null;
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
    this._feObservers = /* @__PURE__ */ new WeakMap();
    this._feObserverList = [];
    this.pendingPageJumps = /* @__PURE__ */ new Map();
    this._telemetryCache = null;
    this._telemetryAt = 0;
    this._activeTimer = null;
    this._mountRetryTimer = null;
    this._mountRetryStep = 0;
    this.registerView(VIEW_TYPE_KASTURI_SIDEBAR, (leaf) => new KasturiStudioSidebarView(leaf, this));
    this.registerView(VIEW_TYPE_KASTURI_LIBRARY, (leaf) => new KasturiLibrarySidebarView(leaf, this));
    const onChange = () => this.scheduleActiveOrOpen();
    const ws = this.app.workspace;
    this.registerEvent(ws.on("layout-change", onChange));
    this.registerEvent(ws.on("active-leaf-change", onChange));
    this.registerEvent(ws.on("file-open", onChange));
    this.registerEvent(this.app.vault.on("create", () => {
      this._telemetryCache = null;
      this.syncFileExplorerOrder();
    }));
    this.registerEvent(this.app.vault.on("rename", (file, oldPath) => {
      this._telemetryCache = null;
      this.onRename(file, oldPath);
      this.syncFileExplorerOrder();
    }));
    this.registerEvent(this.app.vault.on("delete", (file) => {
      this._telemetryCache = null;
      this.onDelete(file);
      this.syncFileExplorerOrder();
    }));
    this.registerEvent(this.app.metadataCache.on("changed", (file) => handleMetadataChanged(this, file)));
    this.hookDocument(activeDocument);
    this.registerCommands();
    if (typeof import_obsidian6.addIcon === "function") {
      (0, import_obsidian6.addIcon)(
        "kasturi-reset-layout",
        '<g transform="scale(4.1667)"><path d="M9 14 4 9l5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>'
      );
    }
    if (typeof this.addRibbonIcon === "function") {
      const resetEl = this.addRibbonIcon("undo-2", "Reset Kasturi Default Workspace Layout", () => {
        void this.resetWorkspaceLayout();
      });
      if (resetEl && resetEl.addClass) {
        resetEl.addClass("kasturi-reset-ribbon-btn");
        resetEl.setAttribute("data-kasturi-reset", "true");
      }
    }
    this.addSettingTab(new PdfStudioSettingTab(this.app, this));
    this.registerInterval(window.setInterval(() => tickReadingTime(this), 3e4));
    ws.onLayoutReady(async () => {
      this.ensureMounts();
      this.syncFileExplorerOrder();
      await this.ensureSidebarLeaf(false);
      await this.ensureLibrarySidebarLeaf(false);
      this.refreshSidebars();
    });
  }
  /**
   * Order root File Explorer folders & dashboards natively inside Obsidian's FileExplorerView
   * `getSortedFolderItems` so Obsidian's virtual scroller (`vInfinityScroll`) and folder collapse
   * spacers stay 100% synchronized in native `display: block` flow (zero CSS flex/order voids).
   */
  getKasturiRootRank(path, isFolder) {
    const ranks = {
      "Library": 1,
      "Daily Logs": 2,
      "Inbox": 3,
      "Projects": 4,
      "ML Systems": 5,
      "Engineering & Study": 6,
      "Career & Jobs": 7,
      "Templates": 8,
      "Attachments": 9,
      "Examples": 10,
      "Dashboard.md": 20,
      "Library Dashboard.md": 21,
      "Kanban Dashboard.md": 22,
      "ML Systems Dashboard.md": 23,
      "Engineering Dashboard.md": 24,
      "Career Dashboard.md": 25,
      "Notebook Showcase.md": 30,
      "Canvas Showcase.canvas": 31,
      "README.md": 32
    };
    if (path && Object.prototype.hasOwnProperty.call(ranks, path)) {
      return ranks[path];
    }
    return isFolder ? 12 : 35;
  }
  syncFileExplorerOrder() {
    const ws = this.app && this.app.workspace;
    if (!ws || typeof ws.getLeavesOfType !== "function") return;
    if (!this._feSortCleanups) this._feSortCleanups = [];
    const plugin = this;
    const leaves = ws.getLeavesOfType("file-explorer") || [];
    for (const leaf of leaves) {
      const view = leaf && leaf.view;
      if (!view) continue;
      if (typeof view.getSortedFolderItems === "function") {
        const healAndResort = (v) => {
          const inf = v && v.tree && v.tree.infinityScroll;
          if (v && v.fileItems && typeof v.fileItems === "object") {
            for (const key of Object.keys(v.fileItems)) {
              const dom = v.fileItems[key];
              if (dom && dom.info) {
                dom.info.computed = false;
                dom.info.hidden = false;
              }
            }
          }
          if (inf && inf.rootEl && inf.rootEl.info) {
            inf.rootEl.info.computed = false;
            inf.rootEl.info.hidden = false;
          }
          if (typeof v.sort === "function" && v.ready) v.sort();
          else if (typeof v.requestSort === "function") v.requestSort();
          else if (typeof v.sort === "function") v.sort();
          if (inf && typeof inf.invalidateAll === "function") inf.invalidateAll();
          if (inf && typeof inf.compute === "function") inf.compute(true);
        };
        if (!view.__kasturiSortPatched) {
          const origGetSorted = view.getSortedFolderItems;
          view.getSortedFolderItems = function(folder, ...args) {
            const items = origGetSorted.call(this, folder, ...args);
            const isRoot = !folder || typeof folder.isRoot === "function" && folder.isRoot() || !folder.path || folder.path === "/";
            if (!isRoot || !Array.isArray(items) || items.length <= 1) return items;
            const sorted = items.slice().sort((a, b) => {
              const fa = a && a.file || a;
              const fb = b && b.file || b;
              const pa = fa && fa.path || "";
              const pb = fb && fb.path || "";
              const dirA = Boolean(fa && Array.isArray(fa.children) || a && a.vChildren);
              const dirB = Boolean(fb && Array.isArray(fb.children) || b && b.vChildren);
              return plugin.getKasturiRootRank(pa, dirA) - plugin.getKasturiRootRank(pb, dirB);
            });
            let orderChanged = false;
            for (let i = 0; i < sorted.length; i++) {
              const it = sorted[i];
              if (items[i] !== it) orderChanged = true;
              if (it && it.info) {
                if (orderChanged) it.info.computed = false;
                if (it.info.hidden) {
                  it.info.hidden = false;
                  it.info.computed = false;
                }
              }
            }
            const inf = this && this.tree && this.tree.infinityScroll;
            if (orderChanged && inf && inf.rootEl && inf.rootEl.info) {
              inf.rootEl.info.computed = false;
            }
            return sorted;
          };
          view.__kasturiSortPatched = true;
          this._feSortCleanups.push(() => {
            if (view.__kasturiSortPatched) {
              view.getSortedFolderItems = origGetSorted;
              delete view.__kasturiSortPatched;
              healAndResort(view);
            }
          });
          healAndResort(view);
        }
        continue;
      }
      if (view.tree && view.tree.infinityScroll) continue;
      const container = view.containerEl;
      if (!container) continue;
      const rootList = container.querySelector(".tree-item.mod-root > .nav-folder-children") || container.querySelector(".nav-files-container > div");
      if (!rootList || !rootList.children) continue;
      const entries = [];
      let needsSort = false;
      let prevRank = -Infinity;
      for (const child of Array.from(rootList.children)) {
        if (!child.classList || !child.classList.contains("tree-item")) continue;
        const selfEl = child.querySelector(":scope > .tree-item-self[data-path]");
        const p = selfEl && selfEl.dataset && selfEl.dataset.path || "";
        const isDir = child.classList.contains("nav-folder");
        const rank = this.getKasturiRootRank(p, isDir);
        if (p && child.getAttribute("data-kpath") !== p) child.setAttribute("data-kpath", p);
        if (rank < prevRank) needsSort = true;
        prevRank = rank;
        entries.push({ child, rank });
      }
      if (needsSort) {
        entries.sort((a, b) => a.rank - b.rank);
        for (const e of entries) rootList.appendChild(e.child);
      }
    }
  }
  scheduleActiveOrOpen() {
    if (this._activeTimer) return;
    this._activeTimer = window.setTimeout(() => {
      this._activeTimer = null;
      this.onActiveOrOpen();
    }, 16);
  }
  onActiveOrOpen() {
    if (this._activeTimer) {
      window.clearTimeout(this._activeTimer);
      this._activeTimer = null;
    }
    this.ensureMounts();
    this.syncFileExplorerOrder();
    const ws = this.app && this.app.workspace;
    const leaf = ws && ws.activeLeaf;
    if (leaf && !this.isSidebarLeaf(leaf)) {
      this.lastMainLeaf = leaf;
    }
    this.refreshSidebars();
  }
  hookDocument(doc) {
    if (!doc || this.hookedDocs.has(doc)) return;
    this.hookedDocs.add(doc);
    const markActive = () => {
      this.lastActiveInteraction = Date.now();
    };
    this.registerDomEvent(
      doc,
      "keydown",
      (e) => {
        markActive();
        this.onKeyDown(e);
      },
      true
    );
    this.registerDomEvent(doc, "pointerdown", markActive, true);
    this.registerDomEvent(doc, "wheel", markActive, { passive: true });
  }
  onunload() {
    if (this._activeTimer) {
      window.clearTimeout(this._activeTimer);
      this._activeTimer = null;
    }
    if (this._mountRetryTimer) {
      window.clearTimeout(this._mountRetryTimer);
      this._mountRetryTimer = null;
    }
    if (this._feSortCleanups) {
      for (const fn of this._feSortCleanups) {
        try {
          fn();
        } catch (_e) {
        }
      }
      this._feSortCleanups = [];
    }
    if (this._feObserverList) {
      for (const obs of this._feObserverList) {
        try {
          obs.disconnect();
        } catch (_e) {
        }
      }
      this._feObserverList = [];
    }
    if (this.pulseTimer) {
      window.clearTimeout(this.pulseTimer);
      this.pulseTimer = null;
    }
    if (this.saveTimer) {
      window.clearTimeout(this.saveTimer);
      this.saveTimer = null;
    }
    for (const t of this.syncTimers.values()) window.clearTimeout(t);
    this.syncTimers.clear();
    void this.saveData(this.store);
    for (const m of this.mounts.values()) this.teardown(m);
    this.mounts.clear();
  }
  /* ---------------- right sidebar management ---------------- */
  getSidebarViews() {
    const views = [];
    for (const viewType of [VIEW_TYPE_KASTURI_SIDEBAR, VIEW_TYPE_KASTURI_LIBRARY]) {
      const leaves = this.app.workspace.getLeavesOfType(viewType) || [];
      for (const leaf of leaves) {
        if (leaf && leaf.view) views.push(leaf.view);
      }
    }
    return views;
  }
  async ensureLibrarySidebarLeaf(reveal = false) {
    const ws = this.app.workspace;
    let leaf = (ws.getLeavesOfType(VIEW_TYPE_KASTURI_LIBRARY) || [])[0] || null;
    if (!leaf && typeof ws.getRightLeaf === "function") {
      leaf = ws.getRightLeaf(false);
      if (leaf && typeof leaf.setViewState === "function") {
        await leaf.setViewState({ type: VIEW_TYPE_KASTURI_LIBRARY, active: Boolean(reveal) });
      }
    }
    if (leaf && reveal && typeof ws.revealLeaf === "function") {
      await ws.revealLeaf(leaf);
    }
    return leaf;
  }
  async openLibrarySidebar() {
    const leaf = await this.ensureLibrarySidebarLeaf(true);
    if (leaf && leaf.view && typeof leaf.view.refresh === "function") {
      leaf.view.refresh();
      return true;
    }
    return false;
  }
  async ensureSidebarLeaf(reveal = false) {
    const ws = this.app.workspace;
    let leaf = (ws.getLeavesOfType(VIEW_TYPE_KASTURI_SIDEBAR) || [])[0] || null;
    if (!leaf && typeof ws.getRightLeaf === "function") {
      leaf = ws.getRightLeaf(false);
      if (leaf && typeof leaf.setViewState === "function") {
        await leaf.setViewState({ type: VIEW_TYPE_KASTURI_SIDEBAR, active: Boolean(reveal) });
      }
    }
    if (leaf && reveal && typeof ws.revealLeaf === "function") {
      await ws.revealLeaf(leaf);
    }
    return leaf;
  }
  async openSidebarTab(tab = "tools", opts = {}) {
    const leaf = await this.ensureSidebarLeaf(true);
    if (!leaf || !leaf.view) return false;
    if (opts && opts.mode && leaf.view.shareState) {
      leaf.view.shareState.mode = opts.mode;
    }
    if (typeof leaf.view.setTab === "function") {
      leaf.view.setTab(tab);
    }
    return true;
  }
  editInSidebar(path, id) {
    const ws = this.app && this.app.workspace;
    const leaves = ws && typeof ws.getLeavesOfType === "function" && ws.getLeavesOfType(VIEW_TYPE_KASTURI_SIDEBAR) || [];
    const view = leaves[0] && leaves[0].view;
    if (!view || typeof view.beginEdit !== "function") return false;
    if (typeof ws.revealLeaf === "function") {
      void ws.revealLeaf(leaves[0]);
    }
    view.beginEdit(path, id);
    return true;
  }
  refreshSidebars() {
    for (const view of this.getSidebarViews()) {
      if (typeof view.refresh === "function") view.refresh();
    }
  }
  updateActivePdfProgress(path) {
    for (const view of this.getSidebarViews()) {
      if (typeof view.updateProgressOnly === "function") {
        view.updateProgressOnly(path);
      }
    }
  }
  getDefaultWorkspaceLayout() {
    return {
      main: {
        id: "kasturi-main-split",
        type: "split",
        direction: "vertical",
        children: [
          {
            id: "kasturi-main-tabs",
            type: "tabs",
            children: [
              {
                id: "kasturi-main-dashboard",
                type: "leaf",
                state: {
                  type: "markdown",
                  state: { file: "Dashboard.md", mode: "preview", source: false },
                  icon: "lucide-file",
                  title: "Dashboard"
                }
              }
            ]
          }
        ]
      },
      left: {
        id: "kasturi-left-split",
        type: "split",
        direction: "horizontal",
        width: 300,
        collapsed: false,
        children: [
          {
            id: "kasturi-left-tabs",
            type: "tabs",
            children: [
              {
                id: "kasturi-left-files",
                type: "leaf",
                state: {
                  type: "file-explorer",
                  state: { sortOrder: "alphabetical", autoReveal: false, showSearch: false, searchQuery: "" },
                  icon: "lucide-folder-closed",
                  title: "Files"
                }
              },
              {
                id: "kasturi-left-search",
                type: "leaf",
                state: {
                  type: "search",
                  state: { query: "", matchingCase: false, explainSearch: false, collapseAll: false, extraContext: false, sortOrder: "alphabetical" },
                  icon: "lucide-search",
                  title: "Search"
                }
              },
              {
                id: "kasturi-left-bookmarks",
                type: "leaf",
                state: {
                  type: "bookmarks",
                  state: { showSearch: false, searchQuery: "" },
                  icon: "lucide-bookmark",
                  title: "Bookmarks"
                }
              }
            ],
            currentTab: 0
          }
        ]
      },
      right: {
        id: "kasturi-right-split",
        type: "split",
        direction: "horizontal",
        width: 340,
        collapsed: false,
        children: [
          {
            id: "kasturi-right-tabs",
            type: "tabs",
            children: [
              {
                id: "kasturi-right-studio",
                type: "leaf",
                state: { type: VIEW_TYPE_KASTURI_SIDEBAR, state: {}, icon: "layers", title: "Kasturi Workbench" }
              },
              {
                id: "kasturi-right-library",
                type: "leaf",
                state: { type: VIEW_TYPE_KASTURI_LIBRARY, state: {}, icon: "book-open", title: "Library" }
              },
              {
                id: "kasturi-right-backlinks",
                type: "leaf",
                state: {
                  type: "backlink",
                  state: { file: "Dashboard.md", collapseAll: false, extraContext: false, sortOrder: "alphabetical", showSearch: false, searchQuery: "", backlinkCollapsed: false, unlinkedCollapsed: true },
                  icon: "links-coming-in",
                  title: "Backlinks"
                }
              },
              {
                id: "kasturi-right-outlinks",
                type: "leaf",
                state: {
                  type: "outgoing-link",
                  state: { file: "Dashboard.md", linksCollapsed: false, unlinkedCollapsed: true },
                  icon: "links-going-out",
                  title: "Outgoing links"
                }
              },
              {
                id: "kasturi-right-tags",
                type: "leaf",
                state: {
                  type: "tag",
                  state: { sortOrder: "frequency", useHierarchy: true, showSearch: false, searchQuery: "" },
                  icon: "lucide-tags",
                  title: "Tags"
                }
              },
              {
                id: "kasturi-right-properties",
                type: "leaf",
                state: {
                  type: "all-properties",
                  state: { sortOrder: "frequency", showSearch: false, searchQuery: "" },
                  icon: "lucide-archive",
                  title: "All properties"
                }
              },
              {
                id: "kasturi-right-outline",
                type: "leaf",
                state: {
                  type: "outline",
                  state: { file: "Dashboard.md", followCursor: false, showSearch: false, searchQuery: "" },
                  icon: "lucide-list",
                  title: "Outline"
                }
              }
            ],
            currentTab: 0
          }
        ]
      }
    };
  }
  async resetWorkspaceLayout() {
    const ws = this.app && this.app.workspace;
    if (!ws) return false;
    try {
      if (typeof ws.changeLayout === "function") {
        await ws.changeLayout(this.getDefaultWorkspaceLayout());
      } else {
        if (ws.leftSplit && typeof ws.leftSplit.expand === "function") ws.leftSplit.expand();
        if (ws.rightSplit && typeof ws.rightSplit.expand === "function") ws.rightSplit.expand();
        const feLeaves = typeof ws.getLeavesOfType === "function" && ws.getLeavesOfType("file-explorer") || [];
        if (!feLeaves.length && typeof ws.getLeftLeaf === "function") {
          const leftLeaf = ws.getLeftLeaf(false);
          if (leftLeaf && typeof leftLeaf.setViewState === "function") {
            await leftLeaf.setViewState({ type: "file-explorer", active: true });
          }
        } else if (feLeaves[0] && typeof ws.revealLeaf === "function") {
          await ws.revealLeaf(feLeaves[0]);
        }
        await this.ensureSidebarLeaf(true);
        await this.ensureLibrarySidebarLeaf(false);
        if (typeof ws.openLinkText === "function") {
          await ws.openLinkText("Dashboard.md", "", false);
        }
      }
      this.ensureMounts();
      this.syncFileExplorerOrder();
      this.refreshSidebars();
      new import_obsidian6.Notice("Restored default Kasturi workspace layout");
      return true;
    } catch (e) {
      new import_obsidian6.Notice("Could not reset layout cleanly: " + ((e == null ? void 0 : e.message) || e));
      return false;
    }
  }
  getThemeState() {
    const doc = typeof activeDocument !== "undefined" ? activeDocument : document;
    const cl = doc.body.classList;
    const isLight = cl.contains("theme-light");
    const flavor = isLight ? cl.contains("kasturi-alabaster") ? "alabaster" : "vellum" : cl.contains("kasturi-midnight") ? "midnight" : "dusk";
    const paper = cl.contains("kasturi-bg-dots") || cl.contains("kasturi-dots") ? "dots" : cl.contains("kasturi-bg-grid") || cl.contains("kasturi-grid") ? "grid" : cl.contains("kasturi-bg-ruled") || cl.contains("kasturi-ruled") ? "ruled" : "none";
    return {
      flavor,
      paper,
      petalsOff: cl.contains("kasturi-petals-off")
    };
  }
  applyThemeFlavor(flavorId) {
    const isLight = flavorId === "vellum" || flavorId === "alabaster";
    const doc = typeof activeDocument !== "undefined" ? activeDocument : document;
    const cl = doc.body.classList;
    cl.toggle("theme-dark", !isLight);
    cl.toggle("theme-light", isLight);
    cl.toggle("kasturi-midnight", flavorId === "midnight");
    cl.toggle("kasturi-alabaster", flavorId === "alabaster");
    try {
      if (typeof this.app.changeTheme === "function") {
        this.app.changeTheme(isLight ? "moonstone" : "obsidian");
      } else if (this.app.vault && typeof this.app.vault.setConfig === "function") {
        this.app.vault.setConfig("theme", isLight ? "moonstone" : "obsidian");
      }
      const ss = this.app.plugins && this.app.plugins.plugins && this.app.plugins.plugins["obsidian-style-settings"];
      if (ss && ss.settingsManager && typeof ss.settingsManager.setSetting === "function") {
        ss.settingsManager.setSetting(
          "kasturi-theme-settings",
          isLight ? "kasturi-light-flavor" : "kasturi-dark-flavor",
          `kasturi-${flavorId}`
        );
      }
    } catch (_) {
    }
    this.refreshSidebars();
  }
  applyPaperMode(paperId) {
    const doc = typeof activeDocument !== "undefined" ? activeDocument : document;
    const cl = doc.body.classList;
    cl.remove("kasturi-bg-none", "kasturi-bg-dots", "kasturi-bg-grid", "kasturi-bg-ruled", "kasturi-dots", "kasturi-grid", "kasturi-ruled");
    const targetCls = paperId === "none" ? "kasturi-bg-none" : `kasturi-bg-${paperId}`;
    cl.add(targetCls);
    try {
      const ss = this.app.plugins && this.app.plugins.plugins && this.app.plugins.plugins["obsidian-style-settings"];
      if (ss && ss.settingsManager && typeof ss.settingsManager.setSetting === "function") {
        ss.settingsManager.setSetting("kasturi-theme-settings", "kasturi-notebook-paper", targetCls);
      }
    } catch (_) {
    }
    this.refreshSidebars();
  }
  togglePetals() {
    const doc = typeof activeDocument !== "undefined" ? activeDocument : document;
    const off = doc.body.classList.toggle("kasturi-petals-off");
    try {
      const ss = this.app.plugins && this.app.plugins.plugins && this.app.plugins.plugins["obsidian-style-settings"];
      if (ss && ss.settingsManager && typeof ss.settingsManager.setSetting === "function") {
        ss.settingsManager.setSetting("kasturi-theme-settings", "kasturi-petals-off", off);
      }
    } catch (_) {
    }
    this.refreshSidebars();
    return off;
  }
  async openShareModal(mode = "dual") {
    await this.openShareableModal({ mode, popout: true });
    return true;
  }
  getQuickTelemetry() {
    const now = Date.now();
    if (this._telemetryCache && now - this._telemetryAt < 15e3) {
      return {
        ...this._telemetryCache,
        recentHighlights: this.getRecentHighlights(3)
      };
    }
    const files = this.app && this.app.vault && typeof this.app.vault.getFiles === "function" && this.app.vault.getFiles() || [];
    const mdFiles = files.filter((f) => String(f.extension || "").toLowerCase() === "md");
    const pdfFiles = files.filter((f) => String(f.extension || "").toLowerCase() === "pdf");
    const mc = this.app && this.app.metadataCache;
    let tasksDone = 0;
    let tasksOpen = 0;
    const openInboxTasks = [];
    const kasturiTasks = [];
    let mlCount = 0;
    let engCount = 0;
    let careerCount = 0;
    let kasturiCount = 0;
    for (const f of mdFiles) {
      const p = String(f.path || "");
      if (p.startsWith("ML Systems/")) mlCount++;
      else if (p.startsWith("Engineering & Study/")) engCount++;
      else if (p.startsWith("Career & Jobs/")) careerCount++;
      else if (p.startsWith("Projects/Kasturi/")) kasturiCount++;
      const cache = mc && typeof mc.getFileCache === "function" ? mc.getFileCache(f) : null;
      const list = cache && cache.listItems || [];
      for (const li of list) {
        if (li.task === void 0) continue;
        if (String(li.task).toLowerCase() === "x") tasksDone++;
        else tasksOpen++;
      }
    }
    const libItems = getLibrarySummary(this);
    const activeLib = libItems.filter((i) => i.status === "reading").length;
    const trackedLib = libItems.filter((i) => i.totalPages > 0 || i.percentComplete > 0);
    const avgPct = trackedLib.length ? Math.round(trackedLib.reduce((s, i) => s + i.percentComplete, 0) / trackedLib.length) : 0;
    const totalMarks = Object.values(this.store.annotations || {}).reduce((s, arr) => s + (Array.isArray(arr) ? arr.length : 0), 0);
    const totalTasks = tasksDone + tasksOpen;
    const taskPct = totalTasks ? Math.round(tasksDone / totalTasks * 100) : 0;
    const result = {
      notesCount: mdFiles.length,
      pdfCount: Math.max(pdfFiles.length, libItems.length),
      tasksDone,
      tasksOpen,
      taskPct,
      activeLib,
      avgPct,
      totalMarks,
      mlCount,
      engCount,
      careerCount,
      kasturiCount,
      openInboxTasks,
      kasturiTasks,
      recentHighlights: this.getRecentHighlights(3)
    };
    this._telemetryCache = result;
    this._telemetryAt = now;
    return result;
  }
  /* ---------------- persistence & library delegation ---------------- */
  scheduleSave(delayMs = SAVE_DEBOUNCE_MS) {
    if (this.saveTimer) window.clearTimeout(this.saveTimer);
    this.saveTimer = window.setTimeout(() => {
      this.saveTimer = null;
      void this.saveData(this.store);
    }, delayMs);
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
    return ensureLibraryEntry(this, path, totalPages);
  }
  setLibraryStatus(path, status) {
    setLibraryStatus(this, path, status);
  }
  async scanVaultPdfs() {
    return scanVaultPdfs(this);
  }
  getLibrarySummary() {
    return getLibrarySummary(this);
  }
  async syncCompanionNote(path) {
    return syncCompanionNote(this, path);
  }
  async openCompanionNote(path) {
    if (!path) return null;
    const target = await syncCompanionNote(this, path);
    if (target) await this.app.workspace.openLinkText(target, "", "tab");
    return target;
  }
  async exportSynthesisMatrix(opts = {}) {
    return exportSynthesisMatrix(this, opts);
  }
  async exportStudyFlashcards(opts = {}) {
    return exportStudyFlashcards(this, opts);
  }
  async exportAnnotatedBibliography(opts = {}) {
    return exportAnnotatedBibliography(this, opts);
  }
  async openShareableModal(opts = {}) {
    openShareableStudio(this.app, this, opts);
  }
  onRename(file, oldPath) {
    if (!file || !oldPath) return;
    let changed = false;
    if (this.store.annotations[oldPath]) {
      this.store.annotations[file.path] = this.store.annotations[oldPath];
      delete this.store.annotations[oldPath];
      changed = true;
    }
    if (this.store.library[oldPath]) {
      this.store.library[file.path] = this.store.library[oldPath];
      delete this.store.library[oldPath];
      changed = true;
    }
    for (const u of this.undoStack) if (u.path === oldPath) u.path = file.path;
    for (const r of this.redoStack) if (r.path === oldPath) r.path = file.path;
    if (changed) {
      this.scheduleSave();
      for (const m of this.mounts.values()) {
        if (this.pathOf(m) === file.path) this.renderAll(m);
      }
      this.refreshSidebars();
    }
  }
  onDelete(file) {
    if (!file || !file.path) return;
    let changed = false;
    if (this.store.annotations[file.path]) {
      delete this.store.annotations[file.path];
      this.undoStack = this.undoStack.filter((u) => u.path !== file.path);
      this.redoStack = this.redoStack.filter((r) => r.path !== file.path);
      changed = true;
    }
    if (this.store.library[file.path]) {
      delete this.store.library[file.path];
      changed = true;
    }
    if (changed) {
      this.scheduleSave();
      this.refreshSidebars();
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
  isSidebarLeaf(leaf) {
    if (!leaf) return true;
    const vt = leaf.view && typeof leaf.view.getViewType === "function" && leaf.view.getViewType() || leaf.getViewState && leaf.getViewState().type || "";
    if (vt === VIEW_TYPE_KASTURI_SIDEBAR || vt === VIEW_TYPE_KASTURI_LIBRARY || vt === "file-explorer" || vt === "search" || vt === "bookmarks" || vt === "starred" || vt === "tag" || vt === "outline" || vt === "backlink" || vt === "outgoing-link" || vt === "all-properties" || vt === "properties" || vt === "localgraph") {
      return true;
    }
    const ws = this.app && this.app.workspace;
    if (ws && ws.rootSplit && typeof leaf.getRoot === "function") {
      try {
        return leaf.getRoot() !== ws.rootSplit;
      } catch (_e) {
      }
    }
    return false;
  }
  activeContentLeaf() {
    const ws = this.app && this.app.workspace;
    if (!ws) return null;
    const leaf = ws.activeLeaf;
    if (leaf && !this.isSidebarLeaf(leaf)) {
      this.lastMainLeaf = leaf;
      return leaf;
    }
    if (this.lastMainLeaf && this.lastMainLeaf.view) {
      if (this.mounts.has(this.lastMainLeaf)) return this.lastMainLeaf;
      const vt = typeof this.lastMainLeaf.view.getViewType === "function" ? this.lastMainLeaf.view.getViewType() : "";
      const allOfType = vt && typeof ws.getLeavesOfType === "function" ? ws.getLeavesOfType(vt) || [] : [];
      if (!allOfType.length || allOfType.includes(this.lastMainLeaf)) {
        return this.lastMainLeaf;
      }
    }
    if (ws.rootSplit && typeof ws.getMostRecentLeaf === "function") {
      const recent = ws.getMostRecentLeaf(ws.rootSplit);
      if (recent && !this.isSidebarLeaf(recent)) {
        this.lastMainLeaf = recent;
        return recent;
      }
    }
    return null;
  }
  activeMount() {
    this.ensureMounts();
    const contentLeaf = this.activeContentLeaf();
    if (contentLeaf) {
      return this.mounts.get(contentLeaf) || null;
    }
    const pdfLeaf = this.app.workspace.getLeavesOfType("pdf")[0];
    return pdfLeaf && this.mounts.get(pdfLeaf) || null;
  }
  activeMarkdownContext() {
    const leaf = this.activeContentLeaf();
    const view = leaf && leaf.view;
    const file = view && view.file;
    if (file && String(file.extension || "").toLowerCase() === "pdf") return null;
    const activeMd = !file && typeof this.app.workspace.getActiveViewOfType === "function" ? this.app.workspace.getActiveViewOfType(import_obsidian6.MarkdownView) : null;
    const targetView = file ? view : activeMd;
    const targetFile = targetView && targetView.file || file || null;
    if (!targetFile) return null;
    const rawData = targetView && typeof targetView.data === "string" && targetView.data || targetView && targetView.editor && typeof targetView.editor.getValue === "function" && targetView.editor.getValue() || "";
    const stripped = rawData.replace(/^---\n[\s\S]*?\n---\n?/, " ").replace(/```[\s\S]*?```/g, " ").replace(/[#>*`[\]()!_-]/g, " ").trim();
    const wordCount = stripped ? stripped.split(/\s+/).filter(Boolean).length : null;
    const folder = targetFile.parent && targetFile.parent.path && targetFile.parent.path !== "/" ? targetFile.parent.path : "Vault Root";
    return {
      leaf,
      view: targetView,
      editor: targetView && targetView.editor || null,
      file: targetFile,
      title: targetFile.basename || targetFile.name,
      path: targetFile.path,
      folder,
      wordCount
    };
  }
  getRecentHighlights(limit = 4) {
    const rows = [];
    for (const [pdfPath, list] of Object.entries(this.store.annotations || {})) {
      for (const a of list || []) {
        rows.push({
          ...a,
          pdfPath,
          pdfTitle: basenameOf(pdfPath)
        });
      }
    }
    rows.sort((a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0));
    return rows.slice(0, limit);
  }
  async insertQuoteIntoActiveNote(item) {
    if (!item || !item.pdfPath) return false;
    const base = item.pdfTitle || basenameOf(item.pdfPath);
    const quoteBody = item.selectedText ? `> ${normalizeSpace(item.selectedText)}` : "> (Highlighted passage)";
    const noteLine = item.note ? `
> **${observationMeta(item.observationType).label}:** ${normalizeSpace(item.note)}` : "";
    const citeLine = `
>
> \u2014 [[${item.pdfPath}#page=${item.page}|${base}, p. ${item.page}]]`;
    const snippet = `${quoteBody}${noteLine}${citeLine}
`;
    await this.copyText(snippet);
    const mdCtx = this.activeMarkdownContext();
    if (mdCtx && mdCtx.editor && typeof mdCtx.editor.replaceSelection === "function") {
      mdCtx.editor.replaceSelection(snippet);
      new import_obsidian6.Notice(`Inserted quote into ${mdCtx.title}`);
      return true;
    }
    new import_obsidian6.Notice("Copied quote to clipboard");
    return false;
  }
  registerCommands() {
    const withPdf = (fn) => (checking) => {
      const m = this.activeMount();
      if (!m) return false;
      if (!checking) fn(m);
      return true;
    };
    this.addCommand({
      id: "reset-workspace-layout",
      name: "Reset workspace layout to default",
      callback: () => void this.resetWorkspaceLayout()
    });
    this.addCommand({
      id: "toggle-drawer",
      name: "Open studio in right sidebar",
      callback: () => void this.openSidebarTab("tools")
    });
    this.addCommand({
      id: "open-library-sidebar",
      name: "Open library in right sidebar",
      callback: () => void this.openLibrarySidebar()
    });
    this.addCommand({
      id: "open-library-dashboard",
      name: "Open library dashboard",
      callback: () => void this.app.workspace.openLinkText("Library Dashboard.md", "", "tab")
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
      name: "Add observation or note to selected PDF text",
      checkCallback: withPdf((m) => this.openSelectionPopoverForCurrent(m, { expanded: true, focusNote: true }))
    });
    this.addCommand({
      id: "cycle-paper-mode",
      name: "Cycle PDF paper mode",
      callback: () => {
        const order = ["default", "sepia", "dark"];
        const next = order[(order.indexOf(this.settings.paperMode) + 1) % order.length];
        this.setPaper(next);
        new import_obsidian6.Notice(`PDF paper mode: ${next}`);
      }
    });
    this.addCommand({
      id: "export-annotations-markdown",
      name: "Export PDF annotations to Markdown",
      checkCallback: withPdf((m) => this.exportMarkdown(m))
    });
    this.addCommand({
      id: "open-companion-note",
      name: "Open companion Markdown note",
      checkCallback: withPdf((m) => this.openCompanionNote(this.pathOf(m)))
    });
    this.addCommand({
      id: "search-all-highlights",
      name: "Search highlights, observations, and tags",
      callback: () => new HighlightSearchModal(this.app, this).open()
    });
    this.addCommand({
      id: "scan-vault-pdfs",
      name: "Index vault PDFs",
      callback: async () => {
        const n = await scanVaultPdfs(this);
        new import_obsidian6.Notice(n > 0 ? `Indexed ${n} new PDF(s) into Kasturi Library` : "All vault PDFs are already indexed");
      }
    });
    this.addCommand({
      id: "export-synthesis-matrix",
      name: "Export literature synthesis matrix",
      callback: () => void exportSynthesisMatrix(this)
    });
    this.addCommand({
      id: "export-study-flashcards",
      name: "Export study flashcards",
      callback: () => void exportStudyFlashcards(this)
    });
    this.addCommand({
      id: "export-annotated-bibliography",
      name: "Export annotated bibliography",
      callback: () => void exportAnnotatedBibliography(this)
    });
    this.addCommand({
      id: "open-shareable-studio",
      name: "Open shareable card studio",
      callback: () => void this.openShareableModal()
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
  async openPdfAtPage(path, pageNumber) {
    const file = this.app.vault.getAbstractFileByPath(path);
    if (!file) {
      new import_obsidian6.Notice(`File not found: ${path}`);
      return null;
    }
    const targetPage = Number(pageNumber) > 1 ? Math.round(Number(pageNumber)) : 1;
    if (targetPage > 1) {
      this.pendingPageJumps.set(path, targetPage);
      const entry = this.ensureLibraryEntry(path);
      if (entry) entry.currentPage = targetPage;
    }
    const ws = this.app.workspace;
    const existingPdfLeaf = (ws.getLeavesOfType("pdf") || []).find(
      (l) => l && l.view && l.view.file && l.view.file.path === path
    );
    if (existingPdfLeaf) {
      if (typeof ws.setActiveLeaf === "function") {
        ws.setActiveLeaf(existingPdfLeaf, { focus: true });
      } else if (typeof ws.revealLeaf === "function") {
        await ws.revealLeaf(existingPdfLeaf);
      }
      this.ensureMounts();
      const existingMount = this.mounts.get(existingPdfLeaf);
      if (existingMount && existingMount.viewer && targetPage > 1 && (existingMount.viewer.pagesCount || 0) >= targetPage) {
        this.pendingPageJumps.delete(path);
        existingMount.viewer.currentPageNumber = targetPage;
      }
      return true;
    }
    let mainLeaf = this.activeContentLeaf();
    if (!mainLeaf || this.isSidebarLeaf(mainLeaf)) {
      mainLeaf = typeof ws.getLeaf === "function" ? ws.getLeaf("tab") || ws.getLeaf(false) : null;
    }
    if (mainLeaf && typeof mainLeaf.openFile === "function") {
      await mainLeaf.openFile(
        file,
        targetPage > 1 ? { active: true, eState: { subpath: `#page=${targetPage}` } } : { active: true }
      );
    } else if (typeof ws.openLinkText === "function") {
      await ws.openLinkText(targetPage > 1 ? `${path}#page=${targetPage}` : path, "", false);
    }
    this.ensureMounts();
    for (const m of this.mounts.values()) {
      if (this.pathOf(m) === path && targetPage > 1 && m.viewer && (m.viewer.pagesCount || 0) >= targetPage) {
        this.pendingPageJumps.delete(path);
        m.viewer.currentPageNumber = targetPage;
      }
    }
    return true;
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
    }, 120);
  }
  /* ---------------- mounting ---------------- */
  pathOf(m) {
    return m.leaf.view && m.leaf.view.file && m.leaf.view.file.path || null;
  }
  ensureMounts() {
    const leaves = this.app.workspace.getLeavesOfType("pdf") || [];
    const alive = new Set(leaves);
    for (const [leaf, m] of this.mounts) {
      if (!alive.has(leaf)) {
        this.teardown(m);
        this.mounts.delete(leaf);
      }
    }
    let unmountedCount = 0;
    for (const leaf of leaves) {
      const child = leaf.view && leaf.view.viewer && leaf.view.viewer.child;
      const app = child && child.pdfViewer;
      const viewer = app && app.pdfViewer;
      const eventBus = app && app.eventBus;
      const container = child && child.containerEl && child.containerEl.querySelector(":scope > .pdf-container");
      if (!viewer || !eventBus || !container) {
        unmountedCount++;
        continue;
      }
      const existing = this.mounts.get(leaf);
      if (existing && existing.container === container && existing.eventBus === eventBus) {
        this.buildToolbarStrip(existing);
        continue;
      }
      if (existing) this.teardown(existing);
      this.mounts.set(leaf, this.mount(leaf, child, app, viewer, eventBus, container));
    }
    if (unmountedCount > 0) {
      this.scheduleMountRetry();
    } else if (this._mountRetryTimer) {
      window.clearTimeout(this._mountRetryTimer);
      this._mountRetryTimer = null;
      this._mountRetryStep = 0;
    }
  }
  scheduleMountRetry() {
    if (this._mountRetryTimer) return;
    const delays = [70, 180, 420, 900, 1800, 3200];
    if (this._mountRetryStep >= delays.length) {
      this._mountRetryStep = 0;
      return;
    }
    const wait = delays[this._mountRetryStep++];
    this._mountRetryTimer = window.setTimeout(() => {
      this._mountRetryTimer = null;
      this.ensureMounts();
    }, wait);
  }
  buildToolbarStrip(m) {
    var _a, _b;
    const createStrip = () => {
      m.ui.tbColorDot = h("button", {
        cls: "pdf-studio-tb-dot",
        label: "Active highlight ink",
        title: `Active Ink: ${colorName(this.settings.color)} (click for Studio)`,
        style: { "--pdf-studio-color": this.settings.color },
        onClick: () => void this.openSidebarTab("tools")
      });
      m.ui.tbPaperBtn = h(
        "button",
        {
          cls: "pdf-studio-tb-btn",
          label: "Cycle paper mode",
          title: "Cycle Paper Mode (Default / Sepia / Dark)",
          onClick: () => {
            const order = ["default", "sepia", "dark"];
            this.setPaper(order[(order.indexOf(this.settings.paperMode) + 1) % order.length]);
          }
        },
        [h("span", { text: this.settings.paperMode === "default" ? "Paper" : this.settings.paperMode })]
      );
      m.ui.tbLibraryBtn = h(
        "button",
        {
          cls: "pdf-studio-tb-btn",
          label: "Open Kasturi Library sidebar",
          title: "Open Permanent Library Sidebar",
          onClick: () => void this.openLibrarySidebar()
        },
        [createIconEl("book", 13), h("span", { text: "Library" })]
      );
      m.ui.tbStudioBtn = h(
        "button",
        {
          cls: "pdf-studio-tb-btn is-accent",
          label: "Open Kasturi Workbench sidebar",
          title: "Open Kasturi Workbench in Right Sidebar",
          onClick: () => void this.openSidebarTab("tools")
        },
        [createIconEl("layers", 13), h("span", { text: "Workbench" })]
      );
      return h("div", { cls: "pdf-studio-tb-strip" }, [m.ui.tbColorDot, m.ui.tbPaperBtn, m.ui.tbLibraryBtn, m.ui.tbStudioBtn]);
    };
    const MutationObserverCtor = ((_b = (_a = m.container.ownerDocument) == null ? void 0 : _a.defaultView) == null ? void 0 : _b.MutationObserver) || window.MutationObserver;
    mountToolbarStripWhenAvailable(m.container, m.ui, createStrip, MutationObserverCtor);
  }
  mount(leaf, child, app, viewer, eventBus, container) {
    container.querySelectorAll(
      ".pdf-studio-pull, .pdf-studio-drawer, .pdf-studio-note-editor, .pdf-studio-popover, .pdf-studio-tb-strip, .pdf-drawer-pull, .pdf-drawer-panel"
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
      selectionCache: null,
      editingId: null,
      pendingJump: null,
      resumedForPath: null,
      downX: 0,
      downY: 0,
      renderedPages: /* @__PURE__ */ new Set(),
      layeredPages: /* @__PURE__ */ new Set(),
      renderVersion: 1
    };
    const initialPath = this.pathOf(m);
    if (initialPath) ensureLibraryEntry(this, initialPath, viewer.pagesCount || 0);
    this.buildToolbarStrip(m);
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
    onBus("scalechanging", () => {
      m.renderedPages.clear();
      this.syncVisibleLayers(m);
      if (typeof window !== "undefined" && window.requestAnimationFrame) {
        window.requestAnimationFrame(() => this.syncVisibleLayers(m));
      }
    });
    onBus("pagechanging", (e) => handlePageChanging(this, m, e && e.pageNumber));
    onBus("pagesinit", () => {
      m.pendingJump = null;
      m.renderedPages.clear();
      m.layeredPages.clear();
      this.clearOverlays(m);
      this.closeNoteEditor(m);
      closeSelectionPopover(m);
      handlePagesInit(this, m);
      this.renderAll(m);
      this.refreshSidebars();
    });
    const selScope = m.viewerContainer || m.pdfViewerEl || m.container;
    if (selScope) {
      onDom(selScope, "pointerup", (e) => this.onViewerSelectionUp(m, e), true);
      onDom(selScope, "mouseup", (e) => this.onViewerSelectionUp(m, e), true);
      onDom(selScope, "keyup", (event) => this.cacheLiveSelectionForMount(m, event));
    }
    if (m.viewerContainer) {
      onDom(m.viewerContainer, "mousedown", (e) => {
        m.downX = e.clientX;
        m.downY = e.clientY;
        const snap = this.readSelection(m);
        if (snap) m.selectionCache = snap;
      });
      onDom(m.viewerContainer, "contextmenu", () => {
        if (m.ui.popover) closeSelectionPopover(m);
      });
      onDom(m.viewerContainer, "click", (e) => this.onViewerClick(m, e));
    }
    this.hookDocument(container.ownerDocument);
    this.applyPaperClass(m);
    this.applyModeClass(m);
    this.renderAll(m);
    this.refreshSidebars();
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
    if (m.ui.toolbarObserver) {
      m.ui.toolbarObserver.disconnect();
      m.ui.toolbarObserver = null;
    }
    this.clearOverlays(m);
    this.closeNoteEditor(m);
    closeSelectionPopover(m);
    if (m.ui.tbStrip) m.ui.tbStrip.remove();
    m.container.classList.remove(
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
    m.renderedPages.clear();
    m.renderVersion = (m.renderVersion || 1) + 1;
    const items = this.peek(this.pathOf(m));
    if (!items.length && !m.hasLayers) return;
    const pages = new Set(items.map((a) => a.page));
    if (m.hasLayers && m.pdfViewerEl) {
      m.pdfViewerEl.querySelectorAll(".pdf-studio-layer").forEach((layer) => {
        const p = layer.parentElement && Number(layer.parentElement.dataset.pageNumber);
        if (p) pages.add(p);
      });
    }
    for (const p of pages) this.renderPage(m, p);
  }
  clearOverlays(m) {
    m.renderedPages.clear();
    m.layeredPages.clear();
    if (!m.hasLayers) return;
    m.hasLayers = false;
    if (m.pdfViewerEl) m.pdfViewerEl.querySelectorAll(".pdf-studio-layer").forEach((n) => n.remove());
  }
  getPageReferenceBox(pageEl) {
    if (!pageEl) return null;
    const pageRect = pageEl.getBoundingClientRect();
    const innerW = pageEl.clientWidth || pageRect.width;
    const innerH = pageEl.clientHeight || pageRect.height;
    const pageOriginX = pageRect.left + (pageEl.clientLeft || 0);
    const pageOriginY = pageRect.top + (pageEl.clientTop || 0);
    const refEl = pageEl.querySelector(":scope > .textLayer") || pageEl.querySelector(":scope > .canvasWrapper") || pageEl;
    const refRect = refEl.getBoundingClientRect();
    const hasRefBox = refRect && refRect.width > 0 && refRect.height > 0;
    return {
      ox: hasRefBox ? refRect.left : pageOriginX,
      oy: hasRefBox ? refRect.top : pageOriginY,
      w: hasRefBox ? refRect.width : innerW,
      h: hasRefBox ? refRect.height : innerH,
      pageOriginX,
      pageOriginY,
      innerW,
      innerH
    };
  }
  syncLayerBounds(layer, pageEl) {
    if (!layer || !pageEl) return;
    const box = this.getPageReferenceBox(pageEl);
    if (!box || box.innerW <= 0 || box.innerH <= 0 || box.w <= 0 || box.h <= 0) return;
    const leftPct = (box.ox - box.pageOriginX) / box.innerW * 100;
    const topPct = (box.oy - box.pageOriginY) / box.innerH * 100;
    const widthPct = box.w / box.innerW * 100;
    const heightPct = box.h / box.innerH * 100;
    layer.style.left = `${leftPct.toFixed(4)}%`;
    layer.style.top = `${topPct.toFixed(4)}%`;
    layer.style.width = `${widthPct.toFixed(4)}%`;
    layer.style.height = `${heightPct.toFixed(4)}%`;
  }
  syncVisibleLayers(m) {
    if (!m || !m.pdfViewerEl || !m.hasLayers) return;
    m.pdfViewerEl.querySelectorAll(".pdf-studio-layer").forEach((layer) => {
      if (layer.parentElement) this.syncLayerBounds(layer, layer.parentElement);
    });
  }
  getAnnotatedPageSet(path, items) {
    if (this._pageSetPath === path && this._pageSetItems === items && this._pageSetLen === items.length && this._pageSet) {
      return this._pageSet;
    }
    const set = /* @__PURE__ */ new Set();
    for (let i = 0; i < items.length; i++) set.add(items[i].page);
    this._pageSetPath = path;
    this._pageSetItems = items;
    this._pageSetLen = items.length;
    this._pageSet = set;
    return set;
  }
  renderPage(m, pageNumber, div) {
    const path = this.pathOf(m);
    const allDocItems = this.peek(path);
    if (!allDocItems.length && !m.hasLayers) return;
    const pageSet = this.getAnnotatedPageSet(path, allDocItems);
    if (!pageSet.has(pageNumber) && !m.layeredPages.has(pageNumber)) return;
    const pageEl = div || this.pageDiv(m, pageNumber);
    if (!pageEl) return;
    const items = pageSet.has(pageNumber) ? allDocItems.filter((a) => a.page === pageNumber) : [];
    let layer = pageEl.querySelector(":scope > .pdf-studio-layer");
    if (!items.length) {
      if (layer) layer.remove();
      m.layeredPages.delete(pageNumber);
      m.renderedPages.delete(pageNumber);
      return;
    }
    const pulsing = this.pulse && this.pulse.until > Date.now() ? this.pulse.id : null;
    const ver = String(m.renderVersion || 1);
    if (!pulsing && m.renderedPages.has(pageNumber) && layer && layer.dataset.ver === ver) {
      if (layer !== pageEl.lastElementChild) pageEl.appendChild(layer);
      this.syncLayerBounds(layer, pageEl);
      return;
    }
    m.hasLayers = true;
    if (!layer) layer = h("div", { cls: "pdf-studio-layer" });
    if (layer !== pageEl.lastElementChild) pageEl.appendChild(layer);
    const doc = m.container.ownerDocument;
    const frag = doc.createDocumentFragment();
    for (const a of items) {
      const type = a.type === "underline" ? "underline" : "highlight";
      const opacity = type === "underline" ? Math.min(1, (a.opacity || 0.4) + 0.45) : a.opacity || 0.4;
      const markBg = hexToRgba(a.color, opacity);
      const markBgDark = hexToRgba(a.color, Math.min(0.65, opacity * 0.9));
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
            "--pdf-studio-opacity": String(opacity),
            "--pdf-studio-mark-bg": markBg,
            "--pdf-studio-mark-bg-dark": markBgDark
          }
        });
        frag.appendChild(mark);
      }
      if (a.note && a.rects.length) {
        const last = a.rects.reduce(
          (best, r) => r.top > best.top + 2e-3 || Math.abs(r.top - best.top) <= 2e-3 && r.left > best.left ? r : best,
          a.rects[0]
        );
        const obsLabel = observationMeta(a.observationType).label;
        const pin = h("button", {
          cls: `pdf-studio-pin${pulsing === a.id ? " is-pulsing" : ""}`,
          icon: ["note", 12],
          label: `${obsLabel}: ${normalizeSpace(a.note).slice(0, 80)}`,
          data: { id: a.id },
          style: {
            left: `${(Math.min(0.97, last.left + last.width) * 100).toFixed(4)}%`,
            top: `${(last.top * 100).toFixed(4)}%`,
            "--pdf-studio-color": a.color
          }
        });
        frag.appendChild(pin);
      }
    }
    layer.dataset.ver = ver;
    layer.replaceChildren(frag);
    this.syncLayerBounds(layer, pageEl);
    m.renderedPages.add(pageNumber);
    m.layeredPages.add(pageNumber);
  }
  refreshPages(path, pages) {
    this._pageSetPath = null;
    const unique = Array.from(new Set(pages));
    for (const m of this.mounts.values()) {
      if (this.pathOf(m) !== path) continue;
      m.renderVersion = (m.renderVersion || 1) + 1;
      for (const p of unique) {
        m.renderedPages.delete(p);
        this.renderPage(m, p);
      }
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
        const box = this.getPageReferenceBox(pageEl);
        entry = {
          page: pageNumber,
          ox: box.ox,
          oy: box.oy,
          w: box.w,
          h: box.h,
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
    }
    const anchorRange = typeof range.cloneRange === "function" ? range.cloneRange() : null;
    return { text: fullText, pages: out, anchorRect, anchorRange, at: Date.now() };
  }
  cacheLiveSelectionForMount(m, event) {
    if (!m || !m.container) return;
    const selection = m.container.ownerDocument.getSelection();
    if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return;
    if (!shouldCacheLiveSelection(event, m.pdfViewerEl, selection)) return;
    const snap = this.snapshotRange(m, selection.getRangeAt(0));
    if (snap) m.selectionCache = snap;
  }
  cacheLiveSelections(event) {
    for (const m of this.mounts.values()) this.cacheLiveSelectionForMount(m, event);
  }
  freshCache(m) {
    const c = m.selectionCache;
    return c && Date.now() - c.at < CACHE_TTL_MS ? c : null;
  }
  clearSelection(m) {
    const sel = m.container.ownerDocument.getSelection();
    if (sel) sel.removeAllRanges();
  }
  onViewerSelectionUp(m, e) {
    if (!m || e && e.button === 2) return;
    const target = e && e.target;
    if (target && target.closest && target.closest(".pdf-studio-popover, .pdf-studio-note-editor, .kasturi-sidebar-root, .pdf-toolbar, button, input, textarea, select")) {
      return;
    }
    const doc = m.container && m.container.ownerDocument;
    const sel = doc && doc.getSelection ? doc.getSelection() : null;
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return;
    const now = Date.now();
    if (e && target === m._lastUpTarget && now - (m._lastUpAt || 0) < 50 && e.type !== m._lastUpType) return;
    m._lastUpAt = now;
    m._lastUpTarget = target;
    m._lastUpType = e ? e.type : "";
    window.setTimeout(() => {
      const snap = this.readSelection(m);
      if (!snap) return;
      m.selectionCache = snap;
      if (ANNOTATING_MODES.includes(this.toolMode)) {
        this.applySnapshot(m, snap, this.toolMode);
      } else if (this.toolMode === "select" && this.settings.enableSelectionPopover) {
        openSelectionPopover(this, m, snap);
      }
    }, 0);
  }
  onViewerClick(m, e) {
    if (e.target.closest && e.target.closest(".pdf-studio-popover")) return;
    const pin = e.target.closest && e.target.closest(".pdf-studio-pin");
    if (pin) {
      e.preventDefault();
      e.stopPropagation();
      closeSelectionPopover(m);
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
    if (moved < 4 && collapsed && m.ui.popover) closeSelectionPopover(m);
  }
  openSelectionPopoverForCurrent(m, opts = {}) {
    const snap = this.readSelection(m) || this.freshCache(m);
    if (!snap) {
      new import_obsidian6.Notice("Select text in the PDF first");
      return null;
    }
    return openSelectionPopover(this, m, snap, opts);
  }
  closeNoteEditor(m) {
    closeNoteEditor(m);
    if (m && m.editingId) m.editingId = null;
  }
  openNoteEditor(m, id) {
    openNoteEditor(this, m, id);
  }
  /* ---------------- annotation operations ---------------- */
  applyAction(m, type, opts = {}) {
    const snap = this.readSelection(m) || this.freshCache(m);
    if (!snap) {
      new import_obsidian6.Notice("Select text in the PDF first");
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
    const observationType = normalizeObservationType(opts.observationType || "note");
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
      observationType: idx === snap.pages.length - 1 ? observationType : "note",
      createdAt: now,
      updatedAt: now
    }));
    this.list(path).push(...items);
    ensureLibraryEntry(this, path, m.viewer && m.viewer.pagesCount || 0);
    if (this.store.library[path].status === "unread") {
      this.store.library[path].status = "reading";
    }
    this.store.library[path].lastReadAt = now;
    this.pushUndo({ kind: "add", path, items: clone(items) });
    this.touchRecent(color);
    this.clearSelection(m);
    m.selectionCache = null;
    this.scheduleSave();
    scheduleNoteSync(this, path);
    this.refreshPages(path, items.map((i) => i.page));
    this.refreshDrawer(m);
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
    scheduleNoteSync(this, path);
    this.refreshPages(path, removed.map((a) => a.page));
    this.refreshDrawer(m);
    return removed.length;
  }
  clearCurrentPage(m) {
    const page = m.viewer.currentPageNumber;
    const ids = this.peek(this.pathOf(m)).filter((a) => a.page === page).map((a) => a.id);
    if (!ids.length) {
      new import_obsidian6.Notice(`No annotations on page ${page}`);
      return 0;
    }
    const n = this.removeAnnotations(m, ids);
    new import_obsidian6.Notice(`Cleared ${n} annotation(s) on page ${page}`);
    return n;
  }
  saveNote(m, id, text, tags, observationType) {
    const path = this.pathOf(m);
    const a = this.find(path, id);
    if (!a) return;
    const nextNote = String(text || "").trim();
    const nextTags = tags !== void 0 ? parseTags(tags) : a.tags || [];
    const nextObs = observationType !== void 0 ? normalizeObservationType(observationType) : normalizeObservationType(a.observationType);
    const tagsChanged = JSON.stringify(nextTags) !== JSON.stringify(a.tags || []);
    const obsChanged = nextObs !== normalizeObservationType(a.observationType);
    if (nextNote !== a.note || tagsChanged || obsChanged) {
      this.pushUndo({
        kind: "update",
        path,
        id,
        before: { note: a.note, tags: clone(a.tags || []), observationType: normalizeObservationType(a.observationType) },
        after: { note: nextNote, tags: clone(nextTags), observationType: nextObs }
      });
      a.note = nextNote;
      a.tags = nextTags;
      a.observationType = nextObs;
      a.updatedAt = Date.now();
      this.scheduleSave();
      scheduleNoteSync(this, path);
      this.refreshPages(path, [a.page]);
      this.refreshDrawer(m);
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
    const removeItems = (items) => {
      const ids = new Set(items.map((i) => i.id));
      for (const i of items) pages.push(i.page);
      this.store.annotations[op.path] = this.peek(op.path).filter((a) => !ids.has(a.id));
    };
    if (op.kind === "add") {
      if (inverse) removeItems(op.items);
      else addItems(op.items);
    } else if (op.kind === "remove") {
      if (inverse) addItems(op.items);
      else removeItems(op.items);
    } else if (op.kind === "update") {
      const a = this.find(op.path, op.id);
      if (a) {
        const snap = inverse ? op.before : op.after;
        if (typeof snap === "object") {
          a.note = snap.note || "";
          a.tags = clone(snap.tags || []);
          a.observationType = normalizeObservationType(snap.observationType);
        } else {
          a.note = snap;
        }
        a.updatedAt = Date.now();
        pages.push(a.page);
      }
    }
    this.scheduleSave();
    scheduleNoteSync(this, op.path);
    this.refreshPages(op.path, pages);
    this.refreshAll();
  }
  undo() {
    const op = this.undoStack.pop();
    if (!op) return;
    this.redoStack.push(op);
    this.applyOp(op, true);
  }
  redo() {
    const op = this.redoStack.pop();
    if (!op) return;
    this.undoStack.push(op);
    this.applyOp(op, false);
  }
  onKeyDown(e) {
    const mod = e.ctrlKey || e.metaKey;
    const tag = e.target && e.target.tagName;
    if (tag === "TEXTAREA" || tag === "INPUT" || e.target && e.target.isContentEditable) return;
    const m = this.activeMount();
    if (!m) return;
    const active = m.container.ownerDocument.activeElement;
    const inLeaf = m.container.contains(e.target) || active && m.container.contains(active);
    if (!inLeaf) return;
    if (e.key === "Escape") {
      if (m.ui.popover) {
        closeSelectionPopover(m);
        e.preventDefault();
        return;
      }
      if (m.ui.noteEditor) {
        this.closeNoteEditor(m);
        e.preventDefault();
        return;
      }
      if (this.toolMode !== "select") {
        this.setMode("select");
        e.preventDefault();
      }
      return;
    }
    if (!mod) return;
    const k = e.key.toLowerCase();
    if (k === "z" && !e.shiftKey) {
      e.preventDefault();
      this.undo();
    } else if (k === "y" || k === "z" && e.shiftKey) {
      e.preventDefault();
      this.redo();
    }
  }
  /* ---------------- settings & theme helpers ---------------- */
  touchRecent(color) {
    const list = (this.settings.recentColors || []).filter((c) => c.toLowerCase() !== color.toLowerCase());
    list.unshift(color);
    this.settings.recentColors = list.slice(0, 6);
  }
  setMode(mode) {
    this.toolMode = mode;
    for (const m of this.mounts.values()) this.applyModeClass(m);
    this.refreshSidebars();
  }
  applyModeClass(m) {
    for (const mode of ["select", ...ANNOTATING_MODES, "eraser"]) {
      m.container.classList.toggle(`pdf-studio-mode-${mode}`, this.toolMode === mode);
    }
  }
  setColor(hex) {
    this.settings.color = hex;
    this.touchRecent(hex);
    this.scheduleSave();
    this.refreshAll();
  }
  setOpacity(value) {
    this.settings.opacity = Math.min(0.75, Math.max(0.2, Math.round(value * 100) / 100));
    this.scheduleSave();
    this.refreshAll();
  }
  setPaper(mode) {
    this.settings.paperMode = mode;
    for (const m of this.mounts.values()) {
      this.applyPaperClass(m);
      if (m.ui.tbPaperBtn) {
        m.ui.tbPaperBtn.replaceChildren(h("span", { text: mode === "default" ? "Paper" : mode }));
      }
    }
    this.scheduleSave();
    this.refreshAll();
  }
  applyPaperClass(m) {
    m.container.classList.toggle("pdf-studio-paper-sepia", this.settings.paperMode === "sepia");
    m.container.classList.toggle("pdf-studio-paper-dark", this.settings.paperMode === "dark");
  }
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
      new import_obsidian6.Notice("Select text in the PDF first");
      return null;
    }
    const page = snap.pages[0].page;
    const link = `[[${path}#page=${page}|p. ${page}]]`;
    const text = style === "callout" ? `> [!quote] ${link}
> ${snap.text}` : `> ${snap.text}
>
> \u2014 ${link}`;
    this.copyText(text);
    new import_obsidian6.Notice(style === "callout" ? "Copied as callout" : "Copied as quote");
    return text;
  }
  sortedAnnotations(path) {
    return this.peek(path).slice().sort((a, b) => a.page - b.page || (a.rects[0] ? a.rects[0].top : 0) - (b.rects[0] ? b.rects[0].top : 0));
  }
  async exportMarkdown(m) {
    const file = m.leaf.view && m.leaf.view.file;
    if (!file) return null;
    const { markdown, count } = buildMarkdown(this, file);
    if (!count) {
      new import_obsidian6.Notice("No annotations to export yet");
      return null;
    }
    const target = await syncCompanionNote(this, file.path);
    await this.copyText(markdown);
    new import_obsidian6.Notice(`Synced ${count} annotation(s) to ${target}`);
    return target;
  }
  onModeClick(m, mode) {
    if (ANNOTATING_MODES.includes(mode)) {
      const snap = this.readSelection(m) || this.freshCache(m);
      if (snap) {
        if (mode === "note") {
          openSelectionPopover(this, m, snap, { expanded: true, focusNote: true });
          return;
        }
        this.applySnapshot(m, snap, mode);
        this.setMode(mode);
        return;
      }
    }
    this.setMode(mode);
  }
  onSwatchClick(m, hex) {
    this.setColor(hex);
    if (this.toolMode === "select") {
      const snap = this.readSelection(m) || this.freshCache(m);
      if (snap) this.applySnapshot(m, snap, "highlight");
    }
  }
  refreshDrawer(m) {
    if (m && m.ui && m.ui.tbColorDot) m.ui.tbColorDot.style.setProperty("--pdf-studio-color", this.settings.color);
    this.refreshSidebars();
  }
  refreshAll() {
    for (const m of this.mounts.values()) {
      if (m.ui.tbColorDot) m.ui.tbColorDot.style.setProperty("--pdf-studio-color", this.settings.color);
    }
    this.refreshSidebars();
  }
  refreshDrawerLibrary() {
    this.refreshSidebars();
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
    if (m.viewer && m.viewer.scrollPageIntoView) {
      m.viewer.scrollPageIntoView({ pageNumber: a.page });
    } else if (m.viewer) {
      m.viewer.currentPageNumber = a.page;
    }
    this.triggerPulse(m, id, a.page);
    const pageEl = this.pageDiv(m, a.page);
    const mark = pageEl && pageEl.querySelector(`.pdf-studio-mark[data-id="${id}"]`);
    if (mark) {
      m.pendingJump = null;
      if (mark.scrollIntoView) mark.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }
};
var PdfStudioSettingTab = class extends import_obsidian6.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    new import_obsidian6.Setting(containerEl).setName("Annotations").setDesc("Right sidebar dock, two-tier selection popover, research observations, and local-first sidecar storage.").setHeading();
    new import_obsidian6.Setting(containerEl).setName("Default highlight color").setDesc("Color selected for new highlights, underlines, and note anchors.").addDropdown((dd) => {
      for (const p of PALETTE) dd.addOption(p.hex, `${p.name} (${p.hex})`);
      dd.setValue(this.plugin.settings.color).onChange((val) => this.plugin.setColor(val));
    });
    new import_obsidian6.Setting(containerEl).setName("Default opacity").setDesc("Highlight overlay opacity (20%\u201375%).").addSlider(
      (sl) => sl.setLimits(20, 75, 1).setValue(Math.round(this.plugin.settings.opacity * 100)).setDynamicTooltip().onChange((val) => this.plugin.setOpacity(val / 100))
    );
    new import_obsidian6.Setting(containerEl).setName("Default PDF paper mode").setDesc("Apply CSS filtering strictly to the PDF page canvas without altering annotations.").addDropdown(
      (dd) => dd.addOption("default", "Default").addOption("sepia", "Warm sepia").addOption("dark", "Dark inverted").setValue(this.plugin.settings.paperMode).onChange((val) => this.plugin.setPaper(val))
    );
    new import_obsidian6.Setting(containerEl).setName("Floating selection capsule").setDesc("Show the ultra-compact two-tier floating capsule when selecting PDF text in Select mode.").addToggle(
      (tg) => tg.setValue(Boolean(this.plugin.settings.enableSelectionPopover)).onChange((val) => {
        this.plugin.settings.enableSelectionPopover = val;
        this.plugin.scheduleSave();
      })
    );
    new import_obsidian6.Setting(containerEl).setName("Quick-tag chips").setDesc("Comma-separated 1-click tag chips shown in the expanded observation popover.").addText(
      (tx) => tx.setValue((this.plugin.settings.quickTagChips || DEFAULT_QUICK_TAGS).join(", ")).onChange((val) => {
        const parsed = parseTags(val);
        this.plugin.settings.quickTagChips = parsed.length ? parsed : DEFAULT_QUICK_TAGS.slice();
        this.plugin.scheduleSave();
      })
    );
    new import_obsidian6.Setting(containerEl).setName("Auto-register right sidebar view").setDesc("Keep the studio view docked inside Obsidian's right sidebar alongside Backlinks, Outlinks, and Properties.").addToggle(
      (tg) => tg.setValue(Boolean(this.plugin.settings.autoOpenDrawer)).onChange((val) => {
        this.plugin.settings.autoOpenDrawer = val;
        this.plugin.scheduleSave();
      })
    );
    new import_obsidian6.Setting(containerEl).setName("Library and exports").setHeading();
    new import_obsidian6.Setting(containerEl).setName("Auto-resume at last read page").setDesc("Restore saved reading page automatically when reopening a PDF offline.").addToggle(
      (tg) => tg.setValue(Boolean(this.plugin.settings.autoResumeReading)).onChange((val) => {
        this.plugin.settings.autoResumeReading = val;
        this.plugin.scheduleSave();
      })
    );
    new import_obsidian6.Setting(containerEl).setName("Live companion Markdown note sync").setDesc("Sync highlights, observations, and progress into fenced blocks inside vault Markdown notes without reloading PDFs.").addToggle(
      (tg) => tg.setValue(Boolean(this.plugin.settings.syncCompanionNotes)).onChange((val) => {
        this.plugin.settings.syncCompanionNotes = val;
        this.plugin.scheduleSave();
      })
    );
    new import_obsidian6.Setting(containerEl).setName("Companion notes folder").setDesc("Vault folder where synced book/paper Markdown notes are stored.").addText(
      (tx) => tx.setValue(this.plugin.settings.libraryNotesFolder || "Library/Notes").onChange((val) => {
        this.plugin.settings.libraryNotesFolder = normalizeSpace(val).replace(/^\/+|\/+$/g, "") || "Library/Notes";
        this.plugin.scheduleSave();
      })
    );
    new import_obsidian6.Setting(containerEl).setName("Research deliverables folder").setDesc("Vault folder for exported synthesis matrices, study flashcards, and annotated bibliographies.").addText(
      (tx) => tx.setValue(this.plugin.settings.deliverablesFolder || "Library/Deliverables").onChange((val) => {
        this.plugin.settings.deliverablesFolder = normalizeSpace(val).replace(/^\/+|\/+$/g, "") || "Library/Deliverables";
        this.plugin.scheduleSave();
      })
    );
    new import_obsidian6.Setting(containerEl).setName("Shareables export folder").setDesc("Vault folder for exported PNG share cards and GitHub profile README SVG cards.").addText(
      (tx) => tx.setValue(this.plugin.settings.shareablesFolder || "Attachments/Shareables").onChange((val) => {
        this.plugin.settings.shareablesFolder = normalizeSpace(val).replace(/^\/+|\/+$/g, "") || "Attachments/Shareables";
        this.plugin.scheduleSave();
      })
    );
    const orphanCount = Object.keys(this.plugin.store.annotations).filter(
      (p) => !this.app.vault.getAbstractFileByPath(p)
    ).length;
    new import_obsidian6.Setting(containerEl).setName("Sidecar annotation maintenance").setDesc(
      orphanCount > 0 ? `Found ${orphanCount} orphaned PDF entry(s) whose files no longer exist in the vault.` : "All stored sidecar annotation paths match files currently in your vault."
    ).addButton(
      (btn) => btn.setButtonText(`Prune orphans (${orphanCount})`).onClick(() => {
        const n = this.plugin.pruneOrphans();
        new import_obsidian6.Notice(n > 0 ? `Removed ${n} orphaned PDF annotation entry(s)` : "No orphaned entries found");
        this.display();
      })
    );
    new import_obsidian6.Setting(containerEl).setName("Reset defaults").setDesc("Restore default settings without deleting saved annotations or library progress.").addButton(
      (btn) => btn.setWarning().setButtonText("Reset settings").onClick(() => {
        Object.assign(this.plugin.settings, clone(DEFAULT_SETTINGS));
        this.plugin.setPaper(this.plugin.settings.paperMode);
        this.plugin.refreshAll();
        new import_obsidian6.Notice("Reset settings to defaults");
        this.display();
      })
    );
  }
};
module.exports = PdfStudioPlugin;
