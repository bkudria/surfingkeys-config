import type { Site } from '../sites';

const hulu: Site = {
  domain: 'www.hulu.com',
  onLoad: () => api.unmap('<Space>'),
};

export default hulu;
