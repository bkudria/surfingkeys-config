import { afterEach, describe, expect, it, vi } from 'vitest';

import { applyCurrentSiteSettings, matchesHostname } from '../src/sites';
import { recordCalls } from './support/recordCalls';

describe('matchesHostname', () => {
  it('matches a site with a single domain', () => {
    const site = { domain: 'example.com' };
    expect(matchesHostname(site, 'example.com')).toBe(true);
    expect(matchesHostname(site, 'www.example.com')).toBe(false);
  });

  it('matches any domain of a site with several', () => {
    const site = { domain: ['a.example', 'b.example'] };
    expect(matchesHostname(site, 'a.example')).toBe(true);
    expect(matchesHostname(site, 'b.example')).toBe(true);
    expect(matchesHostname(site, 'c.example')).toBe(false);
  });
});

describe('applyCurrentSiteSettings', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    document.head.replaceChildren();
  });

  it.each([
    'smile.amazon.com',
    'archive.today',
    'www.disneyplus.com',
    'mail.google.com',
    'news.ycombinator.com',
    'play.hbomax.com',
    'hckrnews.com',
    'www.hulu.com',
    'imgur.com',
    'kagi.com',
    'lobste.rs',
    'www.netflix.com',
    'app.roll20.net',
    'twitter.com',
    'en.m.wikipedia.org',
  ])('sets up %s', (hostname) => {
    jsdom.reconfigure({ url: `https://${hostname}/` });
    const { api, calls } = recordCalls();
    vi.stubGlobal('api', api);

    applyCurrentSiteSettings();

    const styles = Array.from(document.head.querySelectorAll('style'));
    expect({ calls, styles: styles.map((style) => style.id) }).toMatchSnapshot();
  });

  it('leaves other sites alone', () => {
    jsdom.reconfigure({ url: 'https://example.com/' });
    const { api, calls } = recordCalls();
    vi.stubGlobal('api', api);

    applyCurrentSiteSettings();

    expect(calls).toEqual([]);
    expect(document.head.querySelectorAll('style').length).toBe(0);
  });
});
