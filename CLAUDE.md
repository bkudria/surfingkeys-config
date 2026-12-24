# CLAUDE.md

Guidance for Claude Code when working in this repository.

## What this is

A personal [Surfingkeys](https://github.com/brookhong/Surfingkeys) configuration, written in TypeScript and built into the one settings script the extension loads from disk. It is published for reference and has no users besides its owner. `README.md` covers installing and using it.

## Authoritative documents

- `GOALS.md` says why the repo exists and why it is shaped this way.
- `SPEC.md` says how the config behaves.
- `src/` and `test/` are the mechanism and its verification.

They must agree. A change to one means checking the others, and a conflict between them is a question for the owner, not something to settle silently.

## Commands

```bash
npm run build          # src/ → dist/surfingkeys.js (Vite)
npm run dev            # rebuild on save
npm test               # all tests (Vitest, jsdom)
npm run test:coverage  # tests, failing below the coverage floor
npm run typecheck      # tsc over src/ and test/
npm run lint           # ESLint
npm run format         # Prettier
npx vitest run test/sites.test.ts -t "name"   # one test
```

CI runs typecheck, lint, format check, coverage and build. Run them before pushing.

## What to know before changing code

- **The bundle is a function body.** Surfingkeys pastes the settings file into `(api, settings) => { … }`. The build must stay one script with no `import` or `export` statement; `test/bundle.test.ts` enforces this.
- **`api` and `settings` are globals**, declared in `src/surfingkeys.d.ts`. Declare a part of the Surfingkeys API there, from its [API docs](https://github.com/brookhong/Surfingkeys/blob/master/docs/API.md), before using it.
- **A site is one module** in `src/sites/`, default-exporting a `Site`. The registry in `src/sites.ts` globs the folder. Search engines are registered on every page; `stylesheet`, `mappings` and `onLoad` apply only when the hostname equals the site's `domain` exactly, so they need no domain check of their own.
- **Import a site's CSS file with `?inline`**, which gives its text. A plain CSS import makes the build write a second file, and `test/bundle.test.ts` fails.
- **Remote text is untrusted.** Build suggestion items with `createSuggestionItem`, which adds remote strings as text, and pass addresses through `httpsUrl`.
- **Snapshots are the record of behaviour.** `test/__snapshots__/` holds every call the script makes at startup and what each site sets up. Update one only for a change you intend (`npx vitest run -u`), and say in the commit what changed.
- **TypeScript stays on 6.x** until typescript-eslint accepts TypeScript 7; Dependabot skips TypeScript majors for the same reason.

## Workflow

- Commits follow [Conventional Commits](https://www.conventionalcommits.org/); a commit-msg hook runs commitlint.
- Commit in place on `main`: no task branch, worktree or pull request unless the owner asks for one.
- Push to `main` when a task is done and the checks CI runs pass locally, without asking first. This authorizes ordinary pushes only; `main` rejects force pushes, so fix a pushed mistake with a new commit.
- Dependabot's pull requests are squash-merged, so the pull request's title becomes the commit subject on `main`.
- `project.yaml` declares the standards profiles the repo is held to, and gives a reason for each standard it disables.
- `BACKLOG.md` lists known gaps and undecided changes. Remove an item in the change that resolves it.
