import type { Site } from '../sites';

const disneyplus: Site = {
  domain: 'www.disneyplus.com',
  onLoad: () => api.unmap('<Space>'),
};

export default disneyplus;
