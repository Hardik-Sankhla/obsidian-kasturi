#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# Kasturi 🌸 — Official Obsidian Theme
# Made with ❤️ & 🌸 by Hardik Sankhla (https://github.com/Hardik-Sankhla)
# Interactive Installer (Linux & macOS): Theme · PDF Studio · Workspace OS
# ==============================================================================

OWNER="Hardik-Sankhla"
THEME_REPO="obsidian-kasturi"
PLUGIN_REPO="kasturi-pdf-studio"
VAULT_REPO="kasturi-workspace-os"
BRANCH="${KASTURI_BRANCH:-main}"
VAULT_BRANCH="${KASTURI_VAULT_BRANCH:-main}"

RAW_THEME="https://raw.githubusercontent.com/${OWNER}/${THEME_REPO}/${BRANCH}"
RAW_PLUGIN="https://raw.githubusercontent.com/${OWNER}/${PLUGIN_REPO}/main"
VAULT_ZIP_URL="https://github.com/${OWNER}/${VAULT_REPO}/releases/latest/download/kasturi-workspace-os.zip"
VAULT_GIT_URL="https://github.com/${OWNER}/${VAULT_REPO}.git"

MODE=""
VAULT_PATH=""
AUTO_YES=0

ROSE="\033[38;2;245;224;220m"
AMBER="\033[38;2;232;184;120m"
SAGE="\033[38;2;158;196;159m"
CORAL="\033[38;2;224;130;121m"
MUTED="\033[38;2;166;155;159m"
BOLD="\033[1m"
RESET="\033[0m"

info() { printf "${ROSE}▸${RESET} %s\n" "$1"; }
ok()   { printf "${SAGE}✓${RESET} %s\n" "$1"; }
warn() { printf "${AMBER}!${RESET} %s\n" "$1"; }
fail() { printf "${CORAL}✗${RESET} %s\n" "$1" >&2; exit 1; }

usage() {
  cat <<'EOF'
Kasturi Interactive Installer (Linux & macOS)

Usage:
  install.sh [--mode theme|recommended|vault] [--vault PATH] [--yes]

Modes:
  theme        Install only the Kasturi Obsidian theme (.obsidian/themes/Kasturi/)
  recommended  Install Kasturi theme + Kasturi PDF Studio + Style Settings preset
  vault        Download the complete pre-wired Kasturi Workspace OS vault

Examples:
  curl -fsSL https://raw.githubusercontent.com/Hardik-Sankhla/obsidian-kasturi/main/install.sh | bash
  curl -fsSL https://raw.githubusercontent.com/Hardik-Sankhla/obsidian-kasturi/main/install.sh | bash -s -- --mode recommended --vault "$HOME/Documents/Notes" --yes
EOF
}

while [ $# -gt 0 ]; do
  case "$1" in
    --mode)   MODE="${2:-}"; shift 2 ;;
    --vault)  VAULT_PATH="${2:-}"; shift 2 ;;
    --branch) BRANCH="${2:-main}"; RAW_THEME="https://raw.githubusercontent.com/${OWNER}/${THEME_REPO}/${BRANCH}"; shift 2 ;;
    -y|--yes) AUTO_YES=1; shift ;;
    -h|--help) usage; exit 0 ;;
    *) fail "Unknown option: $1 (use --help)" ;;
  esac
done

prompt_read() {
  local prompt_text="$1"
  local reply=""
  if [ -t 0 ]; then
    read -r -p "$prompt_text" reply || true
  elif [ -r /dev/tty ]; then
    read -r -p "$prompt_text" reply < /dev/tty || true
  fi
  printf '%s' "$reply"
}

fetch_file() {
  local rel_theme_path="$1"
  local url="$2"
  local dest="$3"
  mkdir -p "$(dirname "$dest")"
  if [ -n "${KASTURI_SOURCE_DIR:-}" ] && [ -f "${KASTURI_SOURCE_DIR}/${rel_theme_path}" ]; then
    cp "${KASTURI_SOURCE_DIR}/${rel_theme_path}" "$dest"
    return 0
  fi
  if command -v curl >/dev/null 2>&1; then
    curl -fsSL "$url" -o "$dest"
  elif command -v wget >/dev/null 2>&1; then
    wget -qO "$dest" "$url"
  else
    fail "Either curl or wget is required to download Kasturi assets."
  fi
}

discover_vaults() {
  local configs=(
    "$HOME/.config/obsidian/obsidian.json"
    "$HOME/.var/app/md.obsidian.Obsidian/config/obsidian/obsidian.json"
    "$HOME/snap/obsidian/current/.config/obsidian/obsidian.json"
    "$HOME/Library/Application Support/obsidian/obsidian.json"
  )
  local found=()
  for cfg in "${configs[@]}"; do
    [ -f "$cfg" ] || continue
    if command -v python3 >/dev/null 2>&1; then
      while IFS= read -r p; do
        [ -d "$p" ] && found+=("$p")
      done < <(python3 -c '
import json, sys
try:
    data = json.load(open(sys.argv[1]))
    for v in (data.get("vaults") or {}).values():
        p = v.get("path")
        if p: print(p)
except Exception:
    pass
' "$cfg")
    elif command -v node >/dev/null 2>&1; then
      while IFS= read -r p; do
        [ -d "$p" ] && found+=("$p")
      done < <(node -e '
const fs = require("fs");
try {
  const data = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
  for (const v of Object.values(data.vaults || {})) if (v && v.path) console.log(v.path);
} catch {}
' "$cfg")
    fi
  done
  printf '%s\n' "${found[@]}" | awk '!seen[$0]++'
}

json_merge_appearance() {
  local file="$1"
  local theme_name="Kasturi"
  local accent="#f5e0dc"
  local with_snippets="$2"
  mkdir -p "$(dirname "$file")"
  [ -f "$file" ] && cp "$file" "${file}.kasturi.bak"
  if command -v python3 >/dev/null 2>&1; then
    python3 - "$file" "$theme_name" "$accent" "$with_snippets" <<'PY'
import json, sys, os
path, theme, accent, with_snips = sys.argv[1:]
data = {}
if os.path.exists(path):
    try: data = json.load(open(path, encoding="utf-8"))
    except Exception: data = {}
data.setdefault("theme", "obsidian")
data["cssTheme"] = theme
data["accentColor"] = accent
if with_snips == "1":
    snips = list(data.get("enabledCssSnippets") or [])
    for s in ["kasturi-multi-column", "dev-productivity", "erp-dashboard", "pdf-viewer-fix"]:
        if s not in snips:
            snips.append(s)
    data["enabledCssSnippets"] = snips
with open(path, "w", encoding="utf-8") as f:
    json.dump(data, f, indent=2)
    f.write("\n")
PY
  elif command -v node >/dev/null 2>&1; then
    node -e '
const fs = require("fs");
const [file, theme, accent, withSnips] = process.argv.slice(1);
let data = {};
try { data = JSON.parse(fs.readFileSync(file, "utf8")); } catch {}
if (!data.theme) data.theme = "obsidian";
data.cssTheme = theme;
data.accentColor = accent;
if (withSnips === "1") {
  const snips = Array.isArray(data.enabledCssSnippets) ? data.enabledCssSnippets : [];
  for (const s of ["kasturi-multi-column", "dev-productivity", "erp-dashboard", "pdf-viewer-fix"]) {
    if (!snips.includes(s)) snips.push(s);
  }
  data.enabledCssSnippets = snips;
}
fs.writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
' "$file" "$theme_name" "$accent" "$with_snippets"
  else
    cat > "$file" <<EOF
{
  "theme": "obsidian",
  "cssTheme": "${theme_name}",
  "accentColor": "${accent}"
}
EOF
  fi
}

json_enable_plugin() {
  local file="$1"
  local plugin_id="$2"
  mkdir -p "$(dirname "$file")"
  [ -f "$file" ] && cp "$file" "${file}.kasturi.bak"
  if command -v python3 >/dev/null 2>&1; then
    python3 - "$file" "$plugin_id" <<'PY'
import json, sys, os
path, pid = sys.argv[1:]
arr = []
if os.path.exists(path):
    try: arr = json.load(open(path, encoding="utf-8"))
    except Exception: arr = []
if not isinstance(arr, list): arr = []
if pid not in arr: arr.append(pid)
with open(path, "w", encoding="utf-8") as f:
    json.dump(arr, f, indent=2)
    f.write("\n")
PY
  elif command -v node >/dev/null 2>&1; then
    node -e '
const fs = require("fs");
const [file, pid] = process.argv.slice(1);
let arr = [];
try { arr = JSON.parse(fs.readFileSync(file, "utf8")); } catch {}
if (!Array.isArray(arr)) arr = [];
if (!arr.includes(pid)) arr.push(pid);
fs.writeFileSync(file, JSON.stringify(arr, null, 2) + "\n");
' "$file" "$plugin_id"
  else
    printf '[\n  "%s"\n]\n' "$plugin_id" > "$file"
  fi
}

printf "\n${ROSE}${BOLD}  ✿  Kasturi 🌸 — Official Obsidian Theme${RESET}\n"
printf "${ROSE}     Made with ❤️  & 🌸 by Hardik Sankhla (https://github.com/Hardik-Sankhla)${RESET}\n"
printf "${MUTED}     Warm precision for deep reading, dashboards & zero-reload PDF Studio${RESET}\n\n"

# 1. Select mode
if [ -z "$MODE" ]; then
  printf "${BOLD}Choose installation mode:${RESET}\n"
  printf "  ${ROSE}[1]${RESET} Theme Only           ${MUTED}— Installs Kasturi theme (4 flavors + Kasturi Stationery + Bento CSS)${RESET}\n"
  printf "  ${ROSE}[2]${RESET} Recommended Setup    ${MUTED}— Kasturi Theme + Kasturi PDF Studio + Style Settings preset${RESET}\n"
  printf "  ${ROSE}[3]${RESET} Kasturi Workspace OS ${MUTED}— Complete pre-wired vault (Dashboards, Kanban, Examples)${RESET}\n\n"
  choice="$(prompt_read "Enter choice [1/2/3] (default 2): ")"
  case "${choice:-2}" in
    1|theme)       MODE="theme" ;;
    2|recommended) MODE="recommended" ;;
    3|vault)       MODE="vault" ;;
    *) fail "Invalid mode choice: $choice" ;;
  esac
fi

case "$MODE" in
  1|theme)       MODE="theme" ;;
  2|recommended) MODE="recommended" ;;
  3|vault)       MODE="vault" ;;
  *) fail "Invalid --mode '$MODE' (expected theme, recommended, or vault)" ;;
esac

# 2. Pick vault / destination path
if [ "$MODE" = "vault" ]; then
  if [ -z "$VAULT_PATH" ]; then
    default_dest="$HOME/Documents/Kasturi-Workspace-OS"
    entered="$(prompt_read "Target folder for Kasturi Workspace OS [${default_dest}]: ")"
    VAULT_PATH="${entered:-$default_dest}"
  fi
  VAULT_PATH="${VAULT_PATH/#\~/$HOME}"
  if [ -e "$VAULT_PATH" ] && [ -n "$(ls -A "$VAULT_PATH" 2>/dev/null || true)" ]; then
    if [ "$AUTO_YES" -ne 1 ]; then
      confirm="$(prompt_read "Directory '$VAULT_PATH' is not empty. Continue? [y/N]: ")"
      case "$confirm" in y|Y|yes|YES) ;; *) fail "Aborted by user." ;; esac
    fi
  fi
  mkdir -p "$(dirname "$VAULT_PATH")"
  info "Downloading Kasturi Workspace OS..."
  if [ -n "${KASTURI_VAULT_SOURCE_DIR:-}" ] && [ -d "${KASTURI_VAULT_SOURCE_DIR}" ]; then
    mkdir -p "$VAULT_PATH"
    cp -a "${KASTURI_VAULT_SOURCE_DIR}/." "$VAULT_PATH/"
    rm -rf "${VAULT_PATH}/.git"
  elif command -v git >/dev/null 2>&1; then
    git clone --depth 1 --branch "$VAULT_BRANCH" "$VAULT_GIT_URL" "$VAULT_PATH"
  elif command -v curl >/dev/null 2>&1 && command -v unzip >/dev/null 2>&1; then
    tmp_zip="$(mktemp /tmp/kasturi-vault-XXXXXX.zip)"
    curl -fsSL "$VAULT_ZIP_URL" -o "$tmp_zip"
    mkdir -p "$VAULT_PATH"
    unzip -q "$tmp_zip" -d "$VAULT_PATH"
    rm -f "$tmp_zip"
  else
    fail "Need git (or curl + unzip) to download Kasturi Workspace OS."
  fi
  ok "Kasturi Workspace OS ready at: $VAULT_PATH"
  printf "\n${AMBER}Next steps in Obsidian:${RESET}\n"
  printf "  1. Open Obsidian -> ${BOLD}Open folder as vault${RESET} -> select ${ROSE}%s${RESET}\n" "$VAULT_PATH"
  printf "  2. Click ${BOLD}Trust author and enable plugins${RESET} when prompted.\n"
  printf "  3. Dashboard.md, Kanban, Kasturi Notebooks & Kasturi PDF Studio work out of the box.\n\n"
  exit 0
fi

# Mode 1 or 2: discover existing Obsidian vaults
if [ -z "$VAULT_PATH" ]; then
  mapfile -t DISCOVERED < <(discover_vaults || true)
  if [ "${#DISCOVERED[@]}" -gt 0 ]; then
    printf "\n${BOLD}Detected local Obsidian vaults:${RESET}\n"
    idx=1
    for vp in "${DISCOVERED[@]}"; do
      printf "  ${ROSE}[%d]${RESET} %s\n" "$idx" "$vp"
      idx=$((idx + 1))
    done
    printf "  ${ROSE}[0]${RESET} Enter custom path\n\n"
    vchoice="$(prompt_read "Select vault number [1-${#DISCOVERED[@]}] or 0 (default 1): ")"
    vchoice="${vchoice:-1}"
    if [ "$vchoice" -ge 1 ] 2>/dev/null && [ "$vchoice" -le "${#DISCOVERED[@]}" ]; then
      VAULT_PATH="${DISCOVERED[$((vchoice - 1))]}"
    fi
  fi
  if [ -z "$VAULT_PATH" ]; then
    VAULT_PATH="$(prompt_read "Enter full path to your Obsidian vault: ")"
  fi
fi

VAULT_PATH="${VAULT_PATH/#\~/$HOME}"
[ -d "$VAULT_PATH" ] || fail "Vault directory does not exist: $VAULT_PATH"

OBS_DIR="${VAULT_PATH}/.obsidian"
THEME_DIR="${OBS_DIR}/themes/Kasturi"
mkdir -p "$THEME_DIR"

info "Installing Kasturi theme into ${THEME_DIR}..."
fetch_file "manifest.json" "${RAW_THEME}/manifest.json" "${THEME_DIR}/manifest.json"
fetch_file "theme.css" "${RAW_THEME}/theme.css" "${THEME_DIR}/theme.css"
ok "Installed Kasturi theme (manifest.json + theme.css)."

if [ "$MODE" = "recommended" ]; then
  PLUGIN_DIR="${OBS_DIR}/plugins/kasturi-pdf-studio"
  SNIP_DIR="${OBS_DIR}/snippets"
  STYLE_CFG="${OBS_DIR}/plugins/obsidian-style-settings/data.json"
  mkdir -p "$PLUGIN_DIR" "$SNIP_DIR" "$(dirname "$STYLE_CFG")"

  info "Installing Kasturi PDF Studio plugin..."
  fetch_file "plugins/kasturi-pdf-studio/manifest.json" "${RAW_PLUGIN}/manifest.json" "${PLUGIN_DIR}/manifest.json"
  fetch_file "plugins/kasturi-pdf-studio/main.js" "${RAW_PLUGIN}/main.js" "${PLUGIN_DIR}/main.js"
  fetch_file "plugins/kasturi-pdf-studio/styles.css" "${RAW_PLUGIN}/styles.css" "${PLUGIN_DIR}/styles.css"
  json_enable_plugin "${OBS_DIR}/community-plugins.json" "kasturi-pdf-studio"
  ok "Installed & registered Kasturi PDF Studio."

  info "Installing optional companion snippets & Style Settings preset..."
  for snip in "kasturi-multi-column.css" "dev-productivity.css" "erp-dashboard.css" "pdf-viewer-fix.css"; do
    encoded="${snip// /%20}"
    fetch_file "snippets/${snip}" "${RAW_THEME}/snippets/${encoded}" "${SNIP_DIR}/${snip}"
  done
  if [ ! -f "$STYLE_CFG" ]; then
    fetch_file "config/style-settings.json" "${RAW_THEME}/config/style-settings.json" "$STYLE_CFG"
  else
    warn "Kept existing Style Settings config (${STYLE_CFG})."
  fi
  json_merge_appearance "${OBS_DIR}/appearance.json" "1"
else
  json_merge_appearance "${OBS_DIR}/appearance.json" "0"
fi
ok "Activated Kasturi theme (#f5e0dc Rosewater accent) in appearance.json."

printf "\n${SAGE}${BOLD}✿ Setup complete!${RESET}\n"
printf "${AMBER}Next steps in Obsidian:${RESET}\n"
printf "  1. Reload Obsidian (${BOLD}Ctrl/Cmd+P -> Reload app without saving${RESET}).\n"
if [ "$MODE" = "recommended" ]; then
  printf "  2. Open ${BOLD}Settings -> Community plugins${RESET} and verify ${ROSE}Kasturi Research & PDF Studio${RESET} is enabled (install ${ROSE}Style Settings${RESET} to customize Dusk/Midnight/Vellum/Alabaster & Kasturi toggles).\n"
  printf "  3. Use the calm ${ROSE}Right Sidebar${RESET} (${MUTED}Reading & Notes${RESET} on Markdown, ${MUTED}Kasturi Studio${RESET} on PDFs, or ${MUTED}Library${RESET}), click ${ROSE}Share${RESET} on dashboards, or add ${MUTED}cssclasses: [kasturi-dots]${RESET} / ${MUTED}[kasturi-grid]${RESET} / ${MUTED}[kasturi-ruled]${RESET} to notes.\n\n"
else
  printf "  2. Open ${BOLD}Settings -> Appearance${RESET} and confirm ${ROSE}Kasturi${RESET} is active (install ${ROSE}Style Settings${RESET} anytime to toggle flavors & notebook paper styles).\n\n"
fi
