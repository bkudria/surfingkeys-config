import type { Site } from '../sites';
import { clickElement } from '../utils';

const roll20: Site = {
  domain: 'app.roll20.net',
  onLoad: () => {
    api.unmap('`', /app.roll20.net/);
    api.mapkey('!rMicrophone', 'Roll20 Toggle Audio', () =>
      clickElement('*[id="player_-M2V74cjR6ybxSEet2kQ"] .av-controls .mute-audio'),
    );
    api.mapkey('!rPower', 'Roll20 Toggle Video', () =>
      clickElement('*[id="player_-M2V74cjR6ybxSEet2kQ"] .av-controls .pause-video'),
    );
  },
};

export default roll20;
