import type { Site } from '../../src/sites';

// Runs a site's first search engine on a suggestion response and reads the
// item it lists first.
export const readSuggestion = (site: Site, text: string) => {
  const callback = site.engines?.[0]?.callback;
  if (!callback) throw new Error('The site has no suggestion callback');
  const [item] = callback({ text });
  if (typeof item !== 'object') throw new Error('Expected an item built from markup');
  const { body } = new DOMParser().parseFromString(item.html, 'text/html');
  return {
    url: item.props?.url,
    lines: Array.from(body.querySelectorAll('.title')).map((line) => line.textContent),
    images: Array.from(body.querySelectorAll('img')),
  };
};
