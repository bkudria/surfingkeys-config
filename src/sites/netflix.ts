import type { Site } from '../sites';

const netflix: Site = {
  domain: 'www.netflix.com',
  onLoad: () => api.unmap('<Space>'),
};

export default netflix;
