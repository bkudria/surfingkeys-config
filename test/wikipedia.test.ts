import { describe, expect, it } from 'vitest';

import wikipedia from '../src/sites/wikipedia';
import { defaultIcon } from '../src/utils';

type Page = {
  title: string;
  fullurl: string;
  description?: string;
  thumbnail?: { source: string };
};

const acdc: Page = {
  title: 'AC/DC',
  fullurl: 'https://en.wikipedia.org/wiki/AC/DC',
  description: 'Australian rock band',
  thumbnail: { source: 'https://upload.wikimedia.org/acdc.jpg' },
};

// eslint-disable-next-line no-script-url
const scriptUrl = 'javascript:alert(1)';

const suggest = (page: Page) => {
  const text = JSON.stringify({ query: { pages: { 1: page } } });
  const [item] = wikipedia.engines![0].callback!({ text });
  const body = new DOMParser().parseFromString(item.html, 'text/html').body;
  return {
    url: item.props.url,
    lines: Array.from(body.querySelectorAll('.title')).map(
      line => line.textContent
    ),
    images: Array.from(body.querySelectorAll('img')),
  };
};

describe('wikipedia suggestions', () => {
  it('lists a page by title and description, linking to the article', () => {
    const { url, lines, images } = suggest(acdc);

    expect(lines).toEqual(['AC/DC', 'Australian rock band']);
    expect(images.map(image => image.getAttribute('src'))).toEqual([
      'https://upload.wikimedia.org/acdc.jpg',
    ]);
    expect(url).toBe('https://en.wikipedia.org/wiki/AC/DC');
  });

  it('leaves the description blank for a page without one', () => {
    const { lines } = suggest({ ...acdc, description: undefined });

    expect(lines).toEqual(['AC/DC', '']);
  });

  it('shows the default icon for a page without a thumbnail', () => {
    const { images } = suggest({ ...acdc, thumbnail: undefined });

    expect(images.map(image => image.getAttribute('src'))).toEqual([
      defaultIcon,
    ]);
  });

  it.each([scriptUrl, 'http://upload.wikimedia.org/acdc.jpg', 'not a url'])(
    'shows the default icon instead of the thumbnail %s',
    source => {
      const { images } = suggest({ ...acdc, thumbnail: { source } });

      expect(images.map(image => image.getAttribute('src'))).toEqual([
        defaultIcon,
      ]);
    }
  );

  it('shows markup in a description as text', () => {
    const description = '<img src=x onerror=alert(1)>';
    const { lines, images } = suggest({ ...acdc, description });

    expect(lines).toEqual(['AC/DC', description]);
    expect(images.length).toBe(1);
  });

  it('keeps a quote in a title from adding attributes to the thumbnail', () => {
    const title = 'AC" onload="alert(1)';
    const { lines, images } = suggest({ ...acdc, title });

    expect(lines).toEqual([title, 'Australian rock band']);
    expect(images.map(image => image.hasAttribute('onload'))).toEqual([false]);
  });
});
