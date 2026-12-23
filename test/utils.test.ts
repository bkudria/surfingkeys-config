import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  chars,
  clickElement,
  openLinkBefore,
  openStoryAndComments,
  removeSticky,
  renderGauges,
  widthPercent,
  words,
} from '../src/utils';

const HN_SPEC = {
  rows: 'td.subtext',
  anchor: 'span.subline',
  score: { re: /(\d+)\spoints/, k: 100 },
  comments: { re: /(\d+)\scomments/, k: 30 },
};

const buildHnRow = (subtextLine: string) => {
  while (document.body.firstChild) {
    document.body.removeChild(document.body.firstChild);
  }
  const table = document.createElement('table');
  const tr = document.createElement('tr');
  const td = document.createElement('td');
  td.className = 'subtext';
  const span = document.createElement('span');
  span.className = 'subline';
  span.textContent = subtextLine;
  td.appendChild(span);
  tr.appendChild(td);
  table.appendChild(tr);
  document.body.appendChild(table);
};

describe('chars', () => {
  it('splits a template into its characters', () => {
    expect(chars`ab c`).toEqual(['a', 'b', ' ', 'c']);
  });

  it('gives no characters for an empty template', () => {
    expect(chars``).toEqual([]);
  });
});

describe('words', () => {
  it('splits a template at each space', () => {
    expect(words`ab c`).toEqual(['ab', 'c']);
  });

  it('gives one empty word for an empty template', () => {
    expect(words``).toEqual(['']);
  });
});

describe('widthPercent (Hill scaling)', () => {
  it('returns 0 for value=0', () => {
    expect(widthPercent(0, 10)).toBe(0);
  });

  it('returns exactly 50 when value equals k', () => {
    expect(widthPercent(10, 10)).toBe(50);
    expect(widthPercent(100, 100)).toBe(50);
    expect(widthPercent(1, 1)).toBe(50);
  });

  it('returns ~75 when value is 3x k', () => {
    expect(widthPercent(30, 10)).toBeCloseTo(75, 5);
  });

  it('returns exactly 90 when value is 9x k', () => {
    expect(widthPercent(90, 10)).toBe(90);
  });

  it('clamps negative values to 0', () => {
    expect(widthPercent(-5, 10)).toBe(0);
    expect(widthPercent(-1000, 100)).toBe(0);
  });

  it('asymptotes to but never reaches 100 for very large values', () => {
    const w = widthPercent(1e9, 10);
    expect(w).toBeLessThan(100);
    expect(w).toBeGreaterThan(99.999);
  });

  it('returns 0 when k <= 0', () => {
    expect(widthPercent(5, 0)).toBe(0);
    expect(widthPercent(5, -1)).toBe(0);
  });

  it('is monotonically non-decreasing in value', () => {
    const k = 50;
    let prev = widthPercent(0, k);
    for (const v of [1, 10, 25, 50, 100, 500, 5000]) {
      const cur = widthPercent(v, k);
      expect(cur).toBeGreaterThanOrEqual(prev);
      prev = cur;
    }
  });
});

describe('renderGauges readiness guard', () => {
  let readyStateValue: DocumentReadyState = 'complete';
  let originalDescriptor: PropertyDescriptor | undefined;

  beforeAll(() => {
    originalDescriptor = Object.getOwnPropertyDescriptor(Document.prototype, 'readyState');
    Object.defineProperty(document, 'readyState', {
      configurable: true,
      get: () => readyStateValue,
    });
  });

  afterAll(() => {
    if (originalDescriptor) {
      Object.defineProperty(Document.prototype, 'readyState', originalDescriptor);
    }
  });

  beforeEach(() => {
    buildHnRow('86 points 14 comments');
    document.getElementById('surfingkeys-gauges')?.remove();
  });

  it('defers rendering when document is still loading', () => {
    readyStateValue = 'loading';

    renderGauges(HN_SPEC);

    expect(document.querySelectorAll('.gauge').length).toBe(0);

    document.dispatchEvent(new Event('DOMContentLoaded'));

    expect(document.querySelectorAll('.gauge').length).toBe(2);
  });

  it('renders immediately when document is interactive', () => {
    readyStateValue = 'interactive';

    renderGauges(HN_SPEC);

    expect(document.querySelectorAll('.gauge').length).toBe(2);
  });

  it('renders immediately when document is complete', () => {
    readyStateValue = 'complete';

    renderGauges(HN_SPEC);

    expect(document.querySelectorAll('.gauge').length).toBe(2);
  });
});

describe('removeSticky', () => {
  beforeEach(() => {
    document.body.replaceChildren();
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const add = (style: string, parent: ParentNode = document.body) => {
    const element = document.createElement('div');
    element.style.cssText = style;
    parent.append(element);
    return element;
  };

  const sized = (element: HTMLElement, width: number, height: number) => {
    element.getBoundingClientRect = () => new DOMRect(0, 0, width, height);
    return element;
  };

  it('removes fixed and sticky elements, and leaves the rest', () => {
    const fixed = add('position: fixed');
    const sticky = add('position: sticky');
    const relative = add('position: relative');

    removeSticky({ root: document, nice: false });

    expect([fixed, sticky, relative].map((element) => element.isConnected)).toEqual([
      false,
      false,
      true,
    ]);
  });

  it("leaves Surfingkeys' own interface in place", () => {
    const ui = add('position: fixed');
    ui.className = 'sk_ui';

    removeSticky({ root: document, nice: false });

    expect(ui.isConnected).toBe(true);
  });

  it('removes fixed elements inside a shadow root', () => {
    const host = add('');
    const inside = add('position: fixed', host.attachShadow({ mode: 'open' }));

    removeSticky({ root: document, nice: false });

    expect(inside.isConnected).toBe(false);
  });

  it('when nice, unpins wide elements where they are', () => {
    const fixed = sized(add('position: fixed; top: 10px'), 300, 10);
    const sticky = sized(add('position: sticky'), 300, 10);

    removeSticky({ root: document, nice: true });

    expect([fixed.isConnected, fixed.style.position, fixed.style.top]).toEqual([
      true,
      'absolute',
      '0px',
    ]);
    expect([sticky.isConnected, sticky.style.position]).toEqual([true, 'relative']);
  });

  it('when nice, leaves tall elements pinned', () => {
    const sidebar = sized(add('position: fixed; top: 10px'), 10, 300);

    removeSticky({ root: document, nice: true });

    expect([sidebar.isConnected, sidebar.style.position, sidebar.style.top]).toEqual([
      true,
      'fixed',
      '10px',
    ]);
  });
});

describe('openStoryAndComments', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.replaceChildren();
  });

  const addLink = (parent: Element, className: string) => {
    const link = document.createElement('a');
    link.className = className;
    parent.append(link);
    return link;
  };

  it('opens the link and the comments of the story a hint picks', () => {
    const story = document.createElement('div');
    story.id = 'story-1';
    story.className = 'story';
    document.body.append(story);
    const link = addLink(story, 'link');
    const comments = addLink(story, 'comments');
    const hints: unknown[][] = [];
    const clicked: Element[] = [];
    vi.stubGlobal('api', {
      getClickableElements: (selector: string) => Array.from(document.querySelectorAll(selector)),
      Hints: {
        create: (...args: unknown[]) => hints.push(args),
        dispatchMouseClick: (element: Element) => clicked.push(element),
      },
    });

    openStoryAndComments({ story: '.story', link: '.link', comments: '.comments' });

    const [[target, onHintKey, attrs] = []] = hints;
    expect([target, attrs]).toEqual([
      '.story',
      { active: false, tabbed: true, multipleHits: false },
    ]);
    (onHintKey as (element: Element) => void)(story);
    expect(clicked).toEqual([link, comments]);
  });
});

describe('openLinkBefore', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('opens the link a hint picks in an active tab placed left, then restores the placement', () => {
    const link = document.createElement('a');
    link.href = 'https://example.com/page';
    const hints: unknown[][] = [];
    const sent: unknown[][] = [];
    vi.stubGlobal('api', {
      RUNTIME: (...args: unknown[]) => sent.push(args),
      Hints: { create: (...args: unknown[]) => hints.push(args) },
    });

    openLinkBefore();

    const [[target, onHintKey] = []] = hints;
    expect(target).toBe('a[href]');
    expect(sent).toEqual([]);
    (onHintKey as (element: Element) => void)(link);
    expect(sent).toEqual([
      ['updateSettings', { scope: 'snippets', settings: { newTabPosition: 'left' } }],
      ['openLink', { tab: { tabbed: true, active: true }, url: 'https://example.com/page' }],
      ['updateSettings', { scope: 'snippets', settings: { newTabPosition: 'default' } }],
    ]);
  });
});

describe('openLinkBefore on an address that is not a web page', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it.each(['chrome://settings/', 'file:///etc/hosts', 'data:text/html,x', 'javascript:void 0'])(
    'sends nothing for %s',
    (href) => {
      const link = document.createElement('a');
      link.href = href;
      const sent: unknown[][] = [];
      vi.stubGlobal('api', {
        RUNTIME: (...args: unknown[]) => sent.push(args),
        Hints: { create: (_target: string, pick: (element: Element) => void) => pick(link) },
      });

      openLinkBefore();

      expect(sent).toEqual([]);
    },
  );
});

describe('clickElement', () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  it('clicks the first element the selector matches', () => {
    const clicked: string[] = [];
    for (const id of ['first', 'second']) {
      const button = document.createElement('button');
      button.className = 'target';
      button.addEventListener('click', () => clicked.push(id));
      document.body.append(button);
    }

    clickElement('.target');

    expect(clicked).toEqual(['first']);
  });

  it('throws a TypeError naming the selector when nothing matches', () => {
    expect(() => {
      clickElement('.missing');
    }).toThrow(new TypeError('No element matches .missing'));
  });
});
