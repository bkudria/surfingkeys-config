# Goals

Why this repo exists and why it is shaped the way it is. [SPEC.md](SPEC.md) says how it works.

## Why it exists

This is the Surfingkeys configuration I use in Chrome on my own machine. It was extracted from my [dotfiles](https://github.com/bkudria/dotfiles) into a repo of its own so that it can evolve as a project of its own.

## Mine, published for the record

The config is public because the dotfiles it came from are. It is not a starting point, a template or a distribution: it has no options, and I don't expect anyone else to run it. Every choice in it suits one person's browsing.

That decides what the repo leaves out. It has no releases, changelog, contribution guide or security policy, because each of those serves users it doesn't have.

## One script, built from typed modules

Surfingkeys loads one settings script. Here that script is built from small TypeScript modules, and the parts of the Surfingkeys API they use are declared as types, so that a misspelt setting or a call with the wrong arguments is caught by the type-checker before it reaches the browser.

## A site is one module

Much of the config is per-site: a search engine, a few keys, a stylesheet. Each site is one module that says which hostnames it applies to and what it adds there, and every module in the folder is picked up. A stylesheet too long to read as a string is a CSS file beside its module. Adding or dropping a site means adding or deleting its files.

## Tests stand in for a reviewer

Nobody reviews this config but me, and a key that quietly stops working is easy to miss. So the tests record what the built script asks of Surfingkeys at startup and what each site sets up, and a change to either shows up as a diff to approve.

## Remote text is not trusted

Search suggestions arrive from other people's servers and are drawn inside Surfingkeys' own interface. The config builds its suggestion items from text, never from markup, and shows an image only when its address is HTTPS.

## Current, maintained tools

The build, tests, lint, formatting, commit convention and CI are the current, maintained tools my other TypeScript repos use, and automated updates keep them current.

## Where it is headed

- Fewer keybindings: unmapping the Surfingkeys features I don't use.
- More search engines.
