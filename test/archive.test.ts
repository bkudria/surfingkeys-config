import { afterEach, describe, expect, it } from 'vitest';

import archive from '../src/sites/archive';
import { applyCurrentSiteSettings, matchesHostname } from '../src/sites';

describe('archive', () => {
  afterEach(() => {
    document.head.replaceChildren();
  });

  it.each([
    'archive.today',
    'archive.ph',
    'archive.is',
    'archive.li',
    'archive.md',
    'archive.fo',
    'archive.vn',
  ])('applies to %s', (hostname) => {
    expect(matchesHostname(archive, hostname)).toBe(true);
  });

  it('releases the snapshot width only when the window is narrower than it', () => {
    jsdom.reconfigure({ url: 'https://archive.today/' });

    applyCurrentSiteSettings();

    const rules = Array.from(document.head.querySelectorAll('style')).flatMap((style) =>
      Array.from(style.sheet?.cssRules ?? []),
    );
    expect(
      rules.map((rule) => (rule instanceof CSSMediaRule ? rule.media.mediaText : rule.cssText)),
    ).toEqual(['(max-width: 1027px)']);
  });
});
