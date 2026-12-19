# Backlog

Known gaps and undecided changes. Remove an item in the change that resolves it. Larger directions are in [GOALS.md](GOALS.md).

## Behaviour

- **The Imgur and Roll20 keys throw when their control is missing.** `clickElement` in `src/utils.ts` throws a `TypeError` when its selector matches nothing, so pressing one of these keys on a page without the control raises an error. They could do nothing instead. `SPEC.md` specifies the throw, so changing it means changing the spec too.
- **`openStoryAndComments` can click `undefined`.** When a story has no link, or no comments link, that Surfingkeys counts as clickable, `getElement` in `src/utils.ts` returns `undefined`, which is passed to `Hints.dispatchMouseClick`.
- **The scroll indicator never shows.** `withScrollingIndicator` in `src/utils.ts` removes the indicator line it has just added, before the scroll starts.
- **A Wikipedia suggestion's address is not checked.** `src/sites/wikipedia.ts` opens the `fullurl` the API returned as it is, while a Kagi suggestion's address must be `https:`. Passing it through `httpsUrl` would close the gap, and needs a fallback for an address that fails the check.

## Standards

An audit against `project.yaml` reports nine unmet suggestions.

Worth considering:

- **`base/code-quality`:** add a complexity check to the lint run.
- **`public/license-current-year`:** `LICENSE` gives 2020 as its only copyright year.
- **`public/readme-badges`:** add a CI status badge to the README.

These six assume users or releases, so they are candidates to disable in `project.yaml` with a reason, like the eight already disabled:

- `public/comparison`
- `public/docs`
- `public/readme-references`
- `public/release-automation`
- `public/support`
- `public/visual-demo`
