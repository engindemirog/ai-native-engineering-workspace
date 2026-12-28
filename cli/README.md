# @anewdev/create-anew

ANEW into a project, and up to date, with one command. ANEW is an AI-native engineering
workspace: specs, plans, independent review and evidence gates for AI coding agents
(<https://github.com/engindemirog/ai-native-engineering-workspace>).

```sh
npx @anewdev/create-anew init        # add ANEW to this project, connect your AI tool
npx @anewdev/create-anew upgrade     # a newer release, on the branch chore/anew-<tag>
npx @anewdev/create-anew status      # the project's own ./scripts/status (any script)
```

Needs Node ≥ 20, git and a POSIX shell — on Windows, [Git for Windows](https://git-scm.com/download/win)
(PowerShell and cmd work; the CLI finds its bash). The CLI only fetches, asks once and runs the
release's own `scripts/adopt`, `scripts/upgrade` and `scripts/init`: nothing is committed.

## Options

| | |
|---|---|
| `init [<folder>]` / `init <tool>` | target folder (default: here, or the git work tree's top); a tool name connects it where ANEW already is (its files are fetched from the project's own release) |
| `--tool <name>` | `claude-code`, `github-copilot`, `cursor`, `codex`, `generic` — default: the one the project already uses |
| `--to <tag>` / `--to latest` | the release (default: the CLI's own version; `latest` = the newest release tag) |
| `--from <git url>` | another source: a mirror, a GitLab copy, a local path |
| `--yes` | no questions — required without a terminal (CI) |

- `npx @anewdev/create-anew@2.2.1 …` pins the CLI and so the release; `npx @anewdev/create-anew@latest`
  is the newest published CLI, `--to latest` the newest release tag.
- Installed globally (`npm i -g @anewdev/create-anew`) the commands are `anew` and `create-anew`.
- Why scoped: npm refused the unscoped name `create-anew` as too close to `create-a-new`.
- PowerShell 5.1 with scripts blocked (`npx.ps1 cannot be loaded`): run `npx.cmd @anewdev/create-anew init`.
- Git Bash on Windows without a terminal for questions: `winpty npx @anewdev/create-anew init`, or `--yes`.
- Without Node: `curl -fsSL https://raw.githubusercontent.com/engindemirog/ai-native-engineering-workspace/<tag>/install.sh | sh -s -- <tag>`.

## Developing and publishing (maintainers)

`npm ci && npm test` — the tests run against a local release source built from this repository
(no network). `npm run pack` builds `dist/anew.cjs` and the tarball; try it with
`npx --package ./anewdev-create-anew-<v>.tgz create-anew init --yes --from <repo path>` (npx runs a bare tarball path as a file, not as a package) in an empty repository.

Publishing is by hand, one npm version per ANEW release tag (the version in `package.json` equals
`.anew-version`), and only after the tag `v<v>` exists — the CLI fetches its own version's tag:
`npm login`, `npm run pack`, look into the tarball (`tar -tzf anewdev-create-anew-<v>.tgz`:
`package/dist/anew.cjs`, `package/README.md`, `package/package.json`), `npm publish` (public by
`publishConfig`). Then check it from the registry: `npx @anewdev/create-anew@<v> --version`.
