# Specification

How the config works. [GOALS.md](GOALS.md) says why it is built this way.

The settings, keys, colours and sites themselves are data, and live only in `src/`. This document specifies the rules around them.

## The settings script

- The build produces exactly one file, `dist/surfingkeys.js`.
- Surfingkeys runs a settings file as the body of a function that receives `api` and `settings`. The file is therefore a classic script: it contains no `import` or `export` statement, and it reaches Surfingkeys only through those two names.
- Running the script configures Surfingkeys in a fixed order: options, theme, key mappings, search engines, then the current site. A later step can undo or replace what an earlier one set up, which is how a site removes a general key or switches the theme.

## General configuration

- `src/settings.ts` sets Surfingkeys' options and the characters used for hints.
- `src/theme.ts` styles hints and Surfingkeys' own interface with gruvbox dark colours. A light variant exists for sites that ask for it.
- `src/mappings.ts` remaps, removes and adds keys. The keys it adds do the following:
  - **Scrolling** moves the page smoothly by a fraction of the window's height.
  - **Remove Sticky** deletes every element positioned `fixed` or `sticky`, including those inside shadow roots, and leaves Surfingkeys' own interface in place.
  - **Archived Page** opens the newest archive.vn snapshot of the current address.
  - **Stay Here** makes the browser ask before the page is left.
  - **Open Before** starts hints over the page's links, opens the chosen one in a new tab placed just before the current tab, and switches to it. A link whose address is not `http:` or `https:` is not opened. Other new tabs keep their usual placement.

## Sites

A site is a module in `src/sites/` whose default export is a `Site`:

| Field        | Meaning                                             |
| ------------ | --------------------------------------------------- |
| `domain`     | One hostname, or a list of them                     |
| `engines`    | Search engines the site contributes (optional)      |
| `stylesheet` | CSS added to the site's pages (optional)            |
| `mappings`   | Keys limited to paths matching a pattern (optional) |
| `onLoad`     | A function to run on the site's pages (optional)    |

- Every `.ts` file in `src/sites/` is a site. No list of sites is kept anywhere else.
- A site's stylesheet is text. It is written in the site's module, or kept in a `.css` file beside it that the build puts into the settings script.
- **Search engines are global.** Every site's engines are registered on every page, whatever its hostname. Surfingkeys' default search aliases are removed first.
- **Everything else is local.** A site's `stylesheet`, `mappings` and `onLoad` apply only when the page's hostname equals one of the site's domains exactly. A subdomain does not match: `imgur.com` does not cover `i.imgur.com`.
- On a matching page the stylesheet is added as one style element in the document's head, and each mapping whose `path` matches the page's path (without its leading slash) is mapped. Then `onLoad` runs.
- A stylesheet is added once, however often the script runs.
- Surfingkeys starts the settings script some time after a page begins to load, so a page can be drawn in its own styles before the stylesheet applies.
- A key that clicks a control on the page throws a `TypeError` naming the selector when the control is missing.

## Search suggestions

An engine may name a completion address and a callback that turns the response into suggestions. A suggestion is either a plain string or an item with a title, a description, an image and the address it opens.

- An item is built from DOM elements, with remote titles and descriptions added as text nodes. Remote text can therefore never add an element or an attribute.
- An image is shown only when its address parses as an `https:` URL. Otherwise a built-in placeholder icon is shown.
- A Kagi suggestion that carries an `https:` address opens that address. Any other Kagi suggestion opens a Kagi search for its title.
- A Wikipedia suggestion opens the page address the API returned.

## Story lists

Hacker News, hckrnews and Lobsters list stories that each have a link and a comments page.

- On their listing pages, one key starts hints over the stories. Choosing a story asks Surfingkeys to open both its link and its comments in new tabs, without switching to them.
- On Hacker News and Lobsters, each story gets two bars above its byline, one for its score and one for its comment count. A bar's width is `100 × v / (v + k)` percent, where `v` is the value and `k`, set per site, is the value that gives a half-width bar. A negative value counts as zero.
- A story is given its bars once, however often the script runs. If the document is still loading, the bars wait until it has loaded.
- The bars take their colours from the theme, which has a pair for dark mode and a pair for light.
- When Dark Reader's stylesheet is present on Hacker News, the config switches to the light theme.
- On Hacker News, a stylesheet restyles the site in gruvbox colours, light or dark by the system's colour scheme.

## Other sites

- On the video sites and on smile.amazon.com, Space is unmapped so that the site's own player or page receives it.
- On Gmail, every Surfingkeys key but one is unmapped.
- On the archive.today mirrors, a stylesheet lets a snapshot reflow when the window is narrower than the snapshot's fixed width.
- On Twitter, two keys send the current tab to the same page on nitter.net, or to a threadreaderapp.com search for the current address.

## What the tests hold fixed

- `test/bundle.test.ts` builds the script, checks that the build is one file, runs it the way Surfingkeys does, and records every call it makes on a page that matches no site.
- `test/sites.test.ts` records what each site sets up on its own hostname.
- A change to either record is made on purpose: update it with `npx vitest run -u` and review the diff.
- The test run fails when coverage drops below the floor in `vite.config.ts`.
