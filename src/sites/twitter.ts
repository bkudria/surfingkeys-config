import type { Site } from '../sites';

const twitter: Site = {
  domain: 'twitter.com',
  onLoad: () => {
    api.mapkey(
      ',n',
      'Nitter',
      () => (window.location.href = window.location.href.replace('twitter.com', 'nitter.net')),
    );
    api.mapkey(
      ',t',
      'Threadreader',
      () => (window.location.href = `https://threadreaderapp.com/search?q=${window.location.href}`),
    );
  },
};

export default twitter;
