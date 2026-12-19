import { chars } from './utils';

declare var api: any;

type Engine = {
  name: string;
  alias: string;
  single?: string;
  search: string;
  completion?: string;
  callback?: (response: { text: string }) => any;
};

type Mapping = {
  path: RegExp;
  keys: string;
  description: string;
  fn: () => any;
};

export type Site = {
  domain: string | string[];
  engines?: Engine[];
  onLoad?: () => any;
  mappings?: Mapping[];
};

const sites = Object.values(
  import.meta.glob<Site>('./sites/*.ts', { eager: true, import: 'default' }),
);

const applyGlobalSiteSettings = () => {
  // Remove default engines
  chars`bdghwyse`.forEach((searchAlias) => {
    api.removeSearchAlias(searchAlias, 's');
    api.removeSearchAlias(searchAlias, 'o');
  });

  sites.forEach((site) => {
    site.engines?.forEach((engine) => {
      api.addSearchAlias(
        engine.alias,
        engine.name,
        engine.search,
        's',
        engine.completion,
        engine.callback,
      );
    });
  });
};

const matchesHostname = ({ domain }: Site, hostname: string) =>
  ([] as string[]).concat(domain).includes(hostname);

const applyCurrentSiteSettings = () => {
  sites.forEach((site) => {
    if (matchesHostname(site, window.location.hostname)) {
      site.mappings?.forEach((mapping) => {
        if (window.location.pathname.slice(1).match(mapping.path)) {
          api.mapkey(mapping.keys, mapping.description, mapping.fn);
        }
      });

      site.onLoad && site.onLoad();
    }
  });
};

export { applyGlobalSiteSettings, applyCurrentSiteSettings, matchesHostname };
