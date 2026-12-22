# Running ANEW's verification on any CI — or none

`./scripts/ci` is the whole verification: `doctor --strict`, `selftest`, and `check` (full; skipped
until bootstrap writes `scripts/check.conf`). It is the same command on GitHub, GitLab, Bitbucket,
Azure DevOps, Gitea, Jenkins, a pre-push hook or a terminal. Exit 0 = green.

**The selftest runs when what it tests changed** (specs 0024, 0032). It proves ANEW's own scripts, so ci
runs it only when a file it copies or reads (`./scripts/selftest --input`: `scripts/`, `docs/`,
`workflows/`, `prompts/`, `adapters/`, `AGENTS.md`, `.anew-version`, …) changed against the
comparison base below — committed or not. Otherwise its line reads
`ci: selftest skipped (ANEW files unchanged since <base>)`, which counts as green. A feature or fix
in your application code skips it; an ANEW upgrade runs it. When the base cannot be read (no git,
no remote, a shallow clone, a ref that is not a commit) it runs, and the line says why. To run it
whatever changed: `ANEW_SELFTEST=always` (any other value is refused), or `./scripts/selftest` itself.

**Your own files do not start it** (spec 0032). In an adopted project the files that are yours —
`README.md`, `CHANGELOG.md`, `specs/backlog.md`, `scripts/check.conf`, the six docs
(`docs/architecture.md`, `domain.md`, `conventions.md`, `testing.md`, `security.md`, `git.md`) and
your ADRs in `docs/decisions/` — are left out of the comparison (the second section of
`--input`). ANEW's ADRs (`docs/decisions/anew/`), `docs/decisions/README.md` and `TEMPLATE.md` still
count. The selftest's fixtures hold a fixed stand-in for each of your files, so their content
changes no result.

**An input that ran green does not run again** (spec 0032). After a green selftest through ci, ci
records its input under the clone's git directory (`.git/anew-selftest-green`, never committed):
the machine kind (`uname -sr`), the OS release (`/etc/os-release`), `git --version`, the index
entries of the input and every modified or untracked input file with its mode and content. The
next ci with the same input skips it: `ci: selftest skipped (green for this input @<commit>)`,
green. Any other input, machine, OS release or git version runs it; so does a file that changed
during the run (nothing is recorded), and a red run removes the record. On a CI host (`CI`,
`JENKINS_URL` or `TF_BUILD` set) the record is neither read nor written: a host that keeps `.git`
between pipelines (GitLab's fetch strategy, a Jenkins workspace) could carry it across images.
Delete the file to forget it.

## What doctor compares with

The number and immutability checks compare this branch with a **comparison branch**:

1. `ANEW_TARGET_REF` (or `./scripts/ci --base <ref>`), if set;
2. else the pull or merge request's target on the shared remote, read from the host's variable:
   `GITHUB_BASE_REF`, `CI_MERGE_REQUEST_TARGET_BRANCH_NAME` (GitLab),
   `BITBUCKET_PR_DESTINATION_BRANCH`, `SYSTEM_PULLREQUEST_TARGETBRANCH` (Azure DevOps);
3. else the shared remote's default branch (`origin/HEAD`, `origin/main`, `origin/master`).

The base is the merge-base with that branch; on the branch itself, its previous commit (`HEAD^`).
`ANEW_BASE_REF` sets the base directly. The remote is `origin`, else the only remote.

**A check that cannot compare is never reported as passed.** With a remote, under `--strict`
(which `scripts/ci` always uses), it is a FAIL that says what to do. Without any remote it is a
WARN: there is nothing shared to compare with.

## Wiring a CI: one line, two conditions

```sh
./scripts/ci
```

1. **Full history.** A shallow clone (depth 1) has no merge-base and no previous commit: fetch
   everything (GitHub `fetch-depth: 0`, GitLab `GIT_DEPTH: 0`, Azure `fetchDepth: 0`, Bitbucket
   `clone: depth: full`, Jenkins: no shallow clone).
2. **The target branch fetched.** Many CIs fetch only the built branch: fetch the target too, e.g.
   `git fetch origin +refs/heads/main:refs/remotes/origin/main`. A host without a target variable
   (Jenkins, Gitea, Bitbucket push builds): `./scripts/ci --base origin/<target>`.

Tags `spec/**` and `adr/**` are number reservations (`scripts/number`), not releases: leave them
out of tag pipelines. Pass the request description, when the host gives it, as a file:
`./scripts/ci --description <file>` (it is read for fast output cited as evidence).

Examples: GitHub — `.github/workflows/check.yml`; GitLab — [`gitlab-ci.yml`](gitlab-ci.yml).

## No CI at all: a pre-push hook, or by hand

```sh
h=$(git rev-parse --git-path hooks) && cp docs/ci/pre-push "$h/pre-push" && chmod +x "$h/pre-push"
```

Every `git push` then runs `./scripts/ci` first and is refused when it is red. It judges the
checked-out tree, not the branch being pushed: push from the branch you mean. A workspace in a
subfolder of the repository is found (the one folder whose tracked `scripts/ci` sits next to
`scripts/doctor` and `AGENTS.md`; none or several: the hook refuses and names them). Lighter: edit the
hook's last line to `./scripts/ci doctor` (the selftest already runs only when ANEW's files changed, and not again once green in this clone). The first
push of a new repository has no remote-tracking branch yet: push once before installing the hook,
or run `./scripts/ci --base <ref>` by hand. In a linked worktree git hands hooks `GIT_DIR`; the
hook clears it (and `scripts/selftest` does too) so nothing runs against the wrong repository.

Before a merge with no host at all: `./scripts/ci --base <default branch>` on the branch, green.
Merging locally with fast-forward, only the last commit is judged on the default branch afterwards:
use `--no-ff`, or run `./scripts/ci --base <default branch>` before merging.

## In a container (no CI service)

Clone form — a clean checkout, nothing of yours touched:

```sh
docker run --rm node:24 sh -c 'git clone <repository url> /w && cd /w && ./scripts/ci'
```

Mount form — your working tree as it is. The files belong to another user inside the container,
so git refuses the tree ("dubious ownership"); declare it safe first, or doctor fails with that
reason:

```sh
docker run --rm -v "$PWD":/w -w /w node:24 sh -c 'git config --global --add safe.directory /w && ./scripts/ci'
```

Any image with `sh` and `git` works; add the project's toolchain for `scripts/check`.
