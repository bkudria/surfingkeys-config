import { chars } from '../utils';
import type { Site } from './types';

const gmail: Site = {
  domain: 'mail.google.com',
  onLoad: () => api.unmapAllExcept(chars`f`, /mail\.google\.com/),
};

export default gmail;
