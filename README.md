# surfingkeys-config

My [Surfingkeys](https://github.com/brookhong/Surfingkeys) configuration, written in TypeScript and built into the one settings script the extension loads.

It sets a gruvbox theme, remaps keys, replaces the default search engines, and adds keys and styles for particular sites. It is published as it is, for reference; it is my own setup, not a starting point with options.

[GOALS.md](GOALS.md) says why it is built this way, and [SPEC.md](SPEC.md) says how it behaves.

## Installation

Building needs Node 26 or later.

```bash
git clone https://github.com/bkudria/surfingkeys-config.git
cd surfingkeys-config
npm install
npm run build
```

The build writes `dist/surfingkeys.js`.

## Usage

Point Surfingkeys at the built file:

1. In `chrome://extensions/`, open Surfingkeys' details and turn on "Allow access to file URLs".
2. In Surfingkeys' settings, turn on "Advanced mode".
3. Set "Load settings from" to the file's location, such as `file:///path/to/surfingkeys-config/dist/surfingkeys.js`, and save.

## Privacy

The config collects nothing, stores nothing and has no telemetry. It sends data over the network only when a key asks for it:

- **Searches.** Searching with an alias sends the query to that engine. While you type, Surfingkeys also sends what you have typed to the engine's completion address, for the engines that have one: Amazon, Kagi and Wikipedia. Thumbnails in their suggestions are loaded from the addresses those engines return.
- **Page addresses.** The "Archived Page" key sends the current page's address to archive.vn, and the Twitter keys send it to nitter.net or threadreaderapp.com.

## Development

| Command                 | What it does                                 |
| ----------------------- | -------------------------------------------- |
| `npm run dev`           | Rebuilds `dist/surfingkeys.js` on each save  |
| `npm test`              | Runs the tests                               |
| `npm run test:coverage` | Runs the tests and checks the coverage floor |
| `npm run typecheck`     | Type-checks the source and the tests         |
| `npm run lint`          | Lints with ESLint                            |
| `npm run format`        | Formats with Prettier                        |

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/); a hook checks them.

### Layout

- `src/index.ts` runs the pieces in order: settings, theme, mappings, sites.
- `src/sites/` holds one module per site. Each default-exports a `Site`: its domains, and any search engines, stylesheet, key mappings and `onLoad` it needs. Every module in the folder is picked up, so adding a site means adding a file. A long stylesheet is a `.css` file beside its module.
- `src/surfingkeys.d.ts` declares the parts of the Surfingkeys API this config uses.
- `test/bundle.test.ts` builds the script and runs it the way Surfingkeys does, recording every call it makes at startup. A change to settings, mappings or search engines shows up there; update the record with `npx vitest run -u`.

Surfingkeys pastes the settings file into the body of a function, so the build is a single script with no `import` or `export` statements.

## License

[MIT](LICENSE)
