import { createSuggestionItem } from '../utils';
import type { Site } from '../sites';

type wikipediaSearchResult = {
  thumbnail?: { source: string };
  description?: string;
  title: string;
  fullurl: string;
};

type wikipediaResponse = { query: { pages: Record<string, wikipediaSearchResult> } };

const wikipediaCallback = (response: { text: string }) =>
  Object.values((JSON.parse(response.text) as wikipediaResponse).query.pages).map((p) =>
    createSuggestionItem({
      title: p.title,
      description: p.description,
      image: p.thumbnail?.source,
      imageWidth: 60,
      url: p.fullurl,
    }),
  );

const wikipedia: Site = {
  domain: 'en.m.wikipedia.org',
  engines: [
    {
      name: 'Wikipedia',
      alias: 'e',
      search: 'https://en.wikipedia.org/w/index.php?search=',

      completion: `https://en.wikipedia.org/w/api.php?action=query&format=json
                   &generator=prefixsearch&prop=info|pageprops%7Cpageimages%7Cdescription
                   &redirects=&ppprop=displaytitle&piprop=thumbnail&pithumbsize=100&pilimit=6
                   &inprop=url&gpssearch=`.replace(/\s+/g, ''),

      callback: wikipediaCallback,
    },
  ],
};
export default wikipedia;
