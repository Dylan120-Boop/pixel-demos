#!/usr/bin/env bash
# Instala en el proyecto actual el paquete de skills, mods y ajustes revisados
# de claude-code-templates (aitmpl.com). Uso, desde la carpeta del proyecto:
#   bash instalar-stack-claude.sh            (descarga el catálogo de GitHub)
#   bash instalar-stack-claude.sh /ruta/al/clon/claude-code-templates
# Requiere: git y python3. Mods: Claude Code 2.1.287 o posterior.
set -euo pipefail

SKILLS=(
  # Webs, 3D y animaciones
  creative-design/3d-web-experience creative-design/scroll-experience
  creative-design/premium-web-design creative-design/ui-ux-pro-max
  web-development/tailwind-design-system web-development/nextjs-app-router-patterns
  # Velocidad, SEO y conversión
  development/core-web-vitals web-development/web-performance-optimization development/performance
  web-development/roier-seo business-marketing/seo-audit business-marketing/schema-markup
  business-marketing/programmatic-seo business-marketing/page-cro business-marketing/form-cro
  business-marketing/copywriting business-marketing/marketing-psychology
  # Anuncios, vídeo y redes
  business-marketing/paid-ads business-marketing/marketing-ideas
  business-marketing/competitive-ads-extractor business-marketing/social-content
  business-marketing/email-sequence business-marketing/lead-research-assistant
  video/remotion creative-design/remotion-best-practices
  # Bots y automatizaciones
  workflow-automation/n8n/n8n-workflow-patterns workflow-automation/n8n/n8n-node-configuration
  workflow-automation/n8n/n8n-expression-syntax workflow-automation/n8n/n8n-code-javascript
  workflow-automation/n8n/n8n-code-python workflow-automation/n8n/n8n-validation-expert
  workflow-automation/n8n/n8n-mcp-tools-expert workflow-automation/zapier-make-patterns
  enterprise-communication/twilio-communications enterprise-communication/telegram-bot-builder
  development/stripe-integration
  # Ojos
  utilities/playwright-skill development/screenshot-feature-extractor
)
MODS=(
  # Protecciones
  security/block-destructive-commands security/secret-redactor security/protected-paths-guard
  security/human-gate security/large-edit-confirmation
  # Ahorro de tokens
  observability/prompt-cache-control productivity/webfetch-cache
  productivity/subagent-tuner productivity/ultra-config
)
SETTINGS=(permissions/deny-sensitive-files statusline/context-monitor model/sonnet-opus-advisor-haiku-subagents)

SRC="${1:-}"
if [ -z "$SRC" ]; then
  SRC="$(mktemp -d)/cct"
  git clone -q --depth 1 https://github.com/davila7/claude-code-templates "$SRC"
fi
C="$SRC/cli-tool/components"
[ -d "$C/skills" ] || { echo "No encuentro $C/skills"; exit 1; }

mkdir -p .claude/skills .claude/scripts
for s in "${SKILLS[@]}"; do
  rm -rf ".claude/skills/$(basename "$s")"; cp -R "$C/skills/$s" ".claude/skills/$(basename "$s")"; echo "  skill  $s"
done
for m in "${MODS[@]}"; do
  rm -rf ".claude/skills/$(basename "$m")"; cp -R "$C/mods/$m" ".claude/skills/$(basename "$m")"; echo "  mod    $m"
done
cp "$C/settings/statusline/context-monitor.py" .claude/scripts/context-monitor.py

python3 - "$C" "${SETTINGS[@]}" <<'PY'
import json, os, sys
c, names = sys.argv[1], sys.argv[2:]
path = ".claude/settings.json"
cur = json.load(open(path)) if os.path.exists(path) else {}
def merge(a, b):
    for k, v in b.items():
        if isinstance(v, dict) and isinstance(a.get(k), dict): merge(a[k], v)
        elif isinstance(v, list) and isinstance(a.get(k), list): a[k] = a[k] + [x for x in v if x not in a[k]]
        else: a[k] = v
for n in names:
    s = json.load(open(f"{c}/settings/{n}.json")); s.pop("description", None)
    merge(cur, s); print("  ajuste", n)
json.dump(cur, open(path, "w"), indent=2, ensure_ascii=False); open(path, "a").write("\n")
PY
echo "Listo. Abre Claude Code en esta carpeta (reinícialo si ya estaba abierto)."
