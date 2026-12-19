import type { Site } from '../sites';

const amazon: Site = {
  domain: 'smile.amazon.com',
  onLoad: () => api.unmap('<Space>'),
  engines: [
    {
      name: 'Amazon',
      alias: 'az',
      search: 'https://amazon.com/s/?field-keywords=',
      completion:
        'https://completion.amazon.com/search/complete?method=completion&mkt=1&search-alias=aps&q=',
      callback: (response) => (JSON.parse(response.text) as [string, string[]])[1],
    },
  ],
};

export default amazon;
