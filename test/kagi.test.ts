import { describe, expect, it } from 'vitest';

import kagi from '../src/sites/kagi';
import { defaultIcon } from '../src/utils';

type Suggestion = {
  t: string;
  txt: string | null;
  goto: string | null;
  img: string | null;
};

const query: Suggestion = {
  t: 'github status',
  txt: null,
  goto: null,
  img: null,
};

const site: Suggestion = {
  t: 'GitHub',
  txt: 'github.com',
  goto: 'https://github.com/',
  img: '/proxy/favicons?c=abc',
};

// eslint-disable-next-line no-script-url
const scriptUrl = 'javascript:alert(1)';

const suggest = (suggestion: Suggestion) => {
  const text = JSON.stringify([suggestion]);
  const [item] = kagi.engines![0].callback!({ text });
  const body = new DOMParser().parseFromString(item.html, 'text/html').body;
  return {
    url: item.props.url,
    lines: Array.from(body.querySelectorAll('.title')).map(
      line => line.textContent
    ),
    images: Array.from(body.querySelectorAll('img')),
  };
};

describe('kagi suggestions', () => {
  it('searches Kagi for a suggested query', () => {
    const { url, lines, images } = suggest(query);

    expect(lines).toEqual(['github status', '']);
    expect(images.map(image => image.getAttribute('src'))).toEqual([
      defaultIcon,
    ]);
    expect(url).toBe('https://kagi.com/search?q=github+status');
  });

  it('opens a suggested site directly, showing its icon from Kagi', () => {
    const { url, lines, images } = suggest(site);

    expect(lines).toEqual(['GitHub', 'github.com']);
    expect(images.map(image => image.getAttribute('src'))).toEqual([
      'https://kagi.com/proxy/favicons?c=abc',
    ]);
    expect(url).toBe('https://github.com/');
  });

  it.each([scriptUrl, 'http://kagi.com/icon.png', 'https://['])(
    'shows the default icon instead of the image %s',
    img => {
      const { images } = suggest({ ...site, img });

      expect(images.map(image => image.getAttribute('src'))).toEqual([
        defaultIcon,
      ]);
    }
  );

  it.each([scriptUrl, 'http://example.com/', 'not a url'])(
    'searches Kagi instead of opening the suggested address %s',
    goto => {
      const { url } = suggest({ ...site, goto });

      expect(url).toBe('https://kagi.com/search?q=GitHub');
    }
  );

  it('shows markup in a suggestion as text', () => {
    const t = '<b>github</b>';
    const txt = '<img src=x onerror=alert(1)>';
    const { lines, images } = suggest({ ...site, t, txt });

    expect(lines).toEqual([t, txt]);
    expect(images.length).toBe(1);
  });
});
