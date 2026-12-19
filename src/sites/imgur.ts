import type { Site } from '../sites';
import { clickElement } from '../utils';

const imgur: Site = {
  domain: 'imgur.com',
  onLoad: () => {
    api.mapkey('!rRight', 'Imgur Next Item', () => clickElement('a.Navigation-next'), {
      domain: /imgur\.com/,
    });
  },
};

export default imgur;
