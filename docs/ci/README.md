# Running ANEW's verification on any CI — or none

`./scripts/ci` is the whole verification: `doctor --strict` and `check` (full; skipped until bootstrap
writes `scripts/check.conf`). It is the same command on GitHub, GitLab, Bitbucket, Azure DevOps,
Gitea, Jenkins, a pre-push hook or a terminal. Exit 0 = green.

**In your project the selftest never starts by itself** (spec 0034). `scripts/selftest` is ANEW's test
of its own scripts: it takes minutes (up to half an hour or more in Git Bash) and says nothing about
your code. ci neither runs nor mentions it, whatever changed and whichever host; `ci doctor selftest`, the
line in `check.yml`, is `doctor` in a project. Did you change one of ANEW's scripts yourself and want to
know whether it still behaves as documented? `./scripts/selftest`, or `ANEW_SELFTEST=always ./scripts/ci`
(any other value is refused).

**In ANEW's own repository** ci runs it as a third step. That repository is told by all of: `.anew-dev/`, the
unconfigured `AGENTS.md`, and an `origin` (without one, any remote) named
`ai-native-engineering-workspace` — so a copy made with "Use this template" and a bootstrapped clone are projects. There:

- it runs when a file it copies or reads (`./scripts/selftest --input`) changed against the comparison
  base below, committed or not (spec 0024); otherwise `ci: selftest skipped (ANEW files unchanged since <base>)`.
  A base that cannot be read (a shallow clone, a ref that is not a commit) runs it, and the line says why;
- an input that ran green does not run again (spec 0032): ci records it under the clone's git directory
  (`.git/anew-selftest-green`, never committed) — `uname -sr`, the OS release, `git --version`, the index
  entries and every modified or untracked input file with its mode and content — and the next ci says
  `ci: selftest skipped (green for this input @<commit>)`. A file changed during the run is not recorded; a red
  run removes the record. On a CI host (`CI`, `JENKINS_URL` or `TF_BUILD` set) it is neither read nor written.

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
hook's last line to `./scripts/ci doctor`. The first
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
