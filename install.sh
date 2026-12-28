#!/bin/sh
# ANEW without Node (spec 0022, Requirement 6): what `npx @anewdev/create-anew init` does, with sh and git.
#   curl -fsSL https://raw.githubusercontent.com/engindemirog/ai-native-engineering-workspace/<tag>/install.sh | sh -s -- <tag> [<folder>] [--yes] [--tool <name>] [--from <git url>]
# The release's own scripts/adopt copies the core (existing files kept); the release's scripts/init
# connects the AI tool (a project has no adapters/: spec 0036). Nothing is committed. The temp folder always goes. Git Bash, macOS, Linux.
# ANEW_TTY (tests only): the terminal device questions use, instead of /dev/tty.
set -eu
SRC=https://github.com/engindemirog/ai-native-engineering-workspace.git
GENERIC=https://github.com/engindemirog/ai-native-engineering-workspace/blob/main/adapters/generic/README.md
TOOLS="claude-code github-copilot cursor codex generic"
tag='' folder='' yes=0 tool=''

die() { echo "install.sh: $*" >&2; exit 1; }
usage() { echo "Usage: sh install.sh <tag> [<folder>] [--yes] [--tool <$(echo $TOOLS | tr ' ' '|')>] [--from <git url>]" >&2; exit 2; }
is_tool() { case " $TOOLS " in *" $1 "*) return 0 ;; esac; return 1; }

while [ $# -gt 0 ]; do
  case "$1" in
    --yes|-y) yes=1 ;;
    --from) [ $# -gt 1 ] || usage; SRC=$2; shift ;;
    --tool) [ $# -gt 1 ] || usage; is_tool "$2" || die "unknown tool: $2 ($TOOLS)"; tool=$2; shift ;;
    -h|--help) usage ;;
    -*) die "unknown option: $1" ;;
    *) if [ -z "$tag" ]; then tag=$1; elif [ -z "$folder" ]; then folder=$1; else usage; fi ;;
  esac
  shift
done
[ -n "$tag" ] || usage
case "$tag" in v[0-9]*.[0-9]*) ;; *) die "not a release tag: $tag (e.g. v2.2.0)" ;; esac
command -v git >/dev/null 2>&1 || die "git not found — install git (Windows: Git for Windows, https://git-scm.com/download/win)"

# a terminal to ask in: stdin is this script when piped from curl, so the answer comes from /dev/tty
# (ANEW_TTY: another terminal device, for tests). Probed in a subshell: a failed redirection on
# the special built-in `:` would exit a POSIX sh (review round 1, H-1).
TTY=${ANEW_TTY:-/dev/tty}
tty_ok=0; ( : <"$TTY" ) 2>/dev/null && tty_ok=1
[ "$yes" -eq 1 ] || [ "$tty_ok" -eq 1 ] || die "no terminal to ask in — run with --yes"
ask() { printf '%s' "$1" >"$TTY"; read -r a <"$TTY" || a=''; case "$a" in y|Y|yes|Yes|e|E|evet|Evet) return 0 ;; esac; return 1; }

given=${folder:-.}
target=$given
if [ -d "$given" ]; then
  top=$(git -C "$given" rev-parse --show-toplevel 2>/dev/null || true)
  [ -z "$top" ] || target=$top
fi
if [ -f "$target/.anew-version" ] && [ -f "$target/scripts/init" ]; then
  die "ANEW $(head -n 1 "$target/.anew-version" | tr -d '\r') is already in $target — connect a tool: ./scripts/init <tool>; upgrade: npx @anewdev/create-anew upgrade"
fi

tmp=$(mktemp -d 2>/dev/null || mktemp -d -t anew)
trap 'rm -rf "$tmp"' EXIT INT TERM HUP
GIT_TERMINAL_PROMPT=0 git -c core.autocrlf=false clone -q --depth 1 --branch "$tag" -c advice.detachedHead=false -- "$SRC" "$tmp/release" 2>"$tmp/err" \
  || die "cannot fetch $tag from $SRC: $(tail -n 1 "$tmp/err")"
[ -f "$tmp/release/scripts/adopt" ] || die "the release $tag has no scripts/adopt (needs v1.30 or later)"
commit=$(git -C "$tmp/release" rev-parse --short HEAD)

how=''
if [ ! -d "$target" ]; then
  # the nearest existing folder decides: inside a work tree no git init follows (review round 1, L-1)
  anc=$target; while [ ! -d "$anc" ]; do anc=$(dirname -- "$anc"); done
  if top=$(git -C "$anc" rev-parse --show-toplevel 2>/dev/null); then how=" — a new folder inside the repository $top (no git init)"
  else how=' — a new folder, then git init'; fi
elif ! git -C "$target" rev-parse --git-dir >/dev/null 2>&1; then how=' — git init here'; fi
echo "ANEW $tag (commit $commit) from $SRC"
echo "into $target$how"
echo "The ANEW core is copied by the release's own scripts/adopt; existing files are kept. Nothing is committed."
if [ "$yes" -ne 1 ]; then ask 'Continue? [y/N] ' || { echo 'Nothing written.'; exit 1; }; fi

mkdir -p "$target"
git -C "$target" rev-parse --git-dir >/dev/null 2>&1 || git -C "$target" init -q
target=$(CDPATH= cd -- "$target" && pwd)

# the same markers as the CLI (cli/src/init.ts detect); AGENTS.md alone marks none
found=''
{ [ -e "$target/.claude" ] || [ -e "$target/CLAUDE.md" ]; } && found="$found claude-code"
{ [ -e "$target/.github/copilot-instructions.md" ] || [ -e "$target/.github/prompts" ]; } && found="$found github-copilot"
[ -e "$target/.cursor" ] && found="$found cursor"
{ [ -e "$target/.codex" ] || [ -e "$target/.agents" ]; } && found="$found codex"
found=${found# }

run() { rc=0; "$@" >"$tmp/out" 2>&1 || rc=$?; grep -v '^Next:' "$tmp/out" || true; return "$rc"; }
run sh "$tmp/release/scripts/adopt" "$target" || die "scripts/adopt failed"

if [ -z "$tool" ]; then
  case "$found" in
    '') echo 'No AI tool found: none connected.' ;;
    *' '*) echo "Several tools found ($found): none connected — choose one: ./scripts/init <tool>." ;;
    *) if [ "$yes" -eq 1 ] || ask "Connect $found? [y/N] "; then tool=$found; fi ;;
  esac
fi
if [ -n "$tool" ]; then
  # since v2.8.0 the release's scripts/init takes the project; an older one runs in the project (as cli/src/init.ts)
  if grep -q -e '--from' "$tmp/release/scripts/init"; then
    run sh "$tmp/release/scripts/init" "$tool" "$target" || die "scripts/init $tool failed"
  else
    run sh -c 'cd "$1" && sh scripts/init "$2"' sh "$target" "$tool" || die "scripts/init $tool failed"
  fi
fi
case "$tool" in
  '') echo "Next: ./scripts/init <$(echo $TOOLS | tr ' ' '|')>, then /bootstrap in it" ;;
  generic) echo "Next: run the bootstrap prompt (prompts/bootstrap.md) in your tool — $GENERIC" ;;
  codex) echo 'Next: $bootstrap in Codex' ;;
  claude-code) echo 'Next: /bootstrap in Claude Code' ;;
  github-copilot) echo 'Next: /bootstrap in GitHub Copilot' ;;
  cursor) echo 'Next: /bootstrap in Cursor' ;;
esac
