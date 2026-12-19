import { readFileSync } from 'node:fs';

import { afterEach, describe, expect, it, vi } from 'vitest';

import { applyCurrentSiteSettings, applyGlobalSiteSettings, matchesHostname } from '../src/sites';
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

describe('applyGlobalSiteSettings', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const setUpGlobally = () => {
    jsdom.reconfigure({ url: 'https://example.com/' });
    const { api, calls } = recordCalls();
    vi.stubGlobal('api', api);
    applyGlobalSiteSettings();
    return calls;
  };

  it("registers a site's search engine on another site's page", () => {
    expect(setUpGlobally()).toContainEqual([
      'api.addSearchAlias',
      'hn',
      'HN',
      expect.stringContaining('hn.algolia.com'),
      's',
      undefined,
      undefined,
    ]);
  });

  it('removes the default search aliases before adding any engine', () => {
    const members = setUpGlobally().map(([member]) => member);

    expect(members).toContain('api.removeSearchAlias');
    expect(members.lastIndexOf('api.removeSearchAlias')).toBeLessThan(
      members.indexOf('api.addSearchAlias'),
    );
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

  it.each([
    ['a darkreader class', { className: 'darkreader' }],
    ['the dark-reader-style id', { id: 'dark-reader-style' }],
  ])('uses the light theme on Hacker News under Dark Reader, seen by %s', (_mark, attributes) => {
    jsdom.reconfigure({ url: 'https://news.ycombinator.com/' });
    document.head.append(Object.assign(document.createElement('style'), attributes));
    const { api, calls } = recordCalls();
    const settings = { theme: '' };
    vi.stubGlobal('api', api);
    vi.stubGlobal('settings', settings);

    applyCurrentSiteSettings();

    expect(calls.map(([member]) => member)).toContain('api.Hints.style');
    expect(settings.theme).toContain('background: #fbf1c7');
    expect(document.getElementById('surfingkeys-theme-vars')?.textContent).toContain('#b57614');
  });

  const addButton = (parent: Element, className: string) => {
    const button = document.createElement('a');
    button.className = className;
    const clicks = vi.fn((event: Event) => {
      event.preventDefault();
    });
    button.addEventListener('click', clicks);
    parent.append(button);
    return clicks;
  };

  const setUp = (hostname: string) => {
    jsdom.reconfigure({ url: `https://${hostname}/` });
    const recorded = recordCalls();
    vi.stubGlobal('api', recorded.api);
    applyCurrentSiteSettings();
    return recorded;
  };

  const styleTexts = () =>
    Array.from(document.head.querySelectorAll('style'), (style) => style.textContent);

  it('adds the Hacker News stylesheet to its pages', () => {
    const stylesheet = readFileSync('src/sites/hackernews.css', 'utf8');

    setUp('news.ycombinator.com');

    expect(styleTexts().includes(stylesheet)).toBe(true);
  });

  it('adds a stylesheet once, however often the site is set up', () => {
    const stylesheet = readFileSync('src/sites/hackernews.css', 'utf8');

    setUp('news.ycombinator.com');
    applyCurrentSiteSettings();

    expect(styleTexts().filter((text) => text === stylesheet)).toHaveLength(1);
  });

  describe('on Imgur', () => {
    afterEach(() => {
      document.body.replaceChildren();
    });

    it('clicks the next-item link on !rRight', () => {
      const clicks = addButton(document.body, 'Navigation-next');

      setUp('imgur.com').press('!rRight');

      expect(clicks).toHaveBeenCalledOnce();
    });

    it('throws on !rRight when there is no next-item link', () => {
      const { press } = setUp('imgur.com');

      expect(() => {
        press('!rRight');
      }).toThrow(TypeError);
    });
  });

  describe('on Roll20', () => {
    const addPlayerControls = () => {
      const player = document.createElement('div');
      player.id = 'player_-M2V74cjR6ybxSEet2kQ';
      const controls = document.createElement('div');
      controls.className = 'av-controls';
      player.append(controls);
      document.body.append(player);
      return controls;
    };

    afterEach(() => {
      document.body.replaceChildren();
    });

    it.each([
      ['!rMicrophone', 'mute-audio'],
      ['!rPower', 'pause-video'],
    ])('clicks on %s the %s control of the player', (keys, control) => {
      const clicks = addButton(addPlayerControls(), control);

      setUp('app.roll20.net').press(keys);

      expect(clicks).toHaveBeenCalledOnce();
    });

    it.each(['!rMicrophone', '!rPower'])('throws on %s when the player is missing', (keys) => {
      const { press } = setUp('app.roll20.net');

      expect(() => {
        press(keys);
      }).toThrow(TypeError);
    });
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
