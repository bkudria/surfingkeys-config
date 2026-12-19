import { chars } from '../utils';
import type { Site } from '../sites';

const gmail: Site = {
  domain: 'mail.google.com',
  onLoad: () => api.unmapAllExcept(chars`f`, /mail\.google\.com/),
};

export default gmail;
