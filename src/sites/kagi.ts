import { createSuggestionItem, httpsUrl } from '../utils';
import type { Site } from '../sites';

type kagiSearchResult = {
  // thumbnail?: { source: string };
  t: string;
  txt?: string;
  goto: string;
  img?: string;
};

const kagi: Site = {
  domain: 'kagi.com',
  engines: [
    {
      name: 'Kagi',
      alias: 's',
      search: 'https://kagi.com/search?q=',
      completion: 'https://kagi.com/api/autosuggest?q=',
      callback: (response) =>
        (JSON.parse(response.text) as kagiSearchResult[]).map((r) => {
          const search = new URL('https://kagi.com/search');
          search.searchParams.append('q', r.t);
          return createSuggestionItem({
            title: r.t,
            description: r.txt,
            image: httpsUrl(r.img, 'https://kagi.com'),
            imageWidth: 32,
            url: httpsUrl(r.goto) ?? search.href,
          });
        }),
    },
  ],
};
export default kagi;
