import { chars } from './utils';

type Engine = {
  name: string;
  alias: string;
  single?: string;
  search: string;
  completion?: string;
  callback?: (response: { text: string }) => SurfingkeysSuggestion[];
};

type Mapping = {
  path: RegExp;
  keys: string;
  description: string;
  fn: () => void;
};

export type Site = {
  domain: string | string[];
  engines?: Engine[];
  stylesheet?: string;
  onLoad?: () => void;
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

const domains = ({ domain }: Site) => ([] as string[]).concat(domain);

const matchesHostname = (site: Site, hostname: string) => domains(site).includes(hostname);

const stylesheetId = (site: Site) => {
  const [first = ''] = domains(site);
  return `surfingkeys-site-${first}`;
};

const addStylesheet = (id: string, css: string) => {
  if (document.getElementById(id)) return;
  const style = document.createElement('style');
  style.id = id;
  style.textContent = css;
  document.head.appendChild(style);
};

const applyCurrentSiteSettings = () => {
  sites.forEach((site) => {
    if (matchesHostname(site, window.location.hostname)) {
      if (site.stylesheet) addStylesheet(stylesheetId(site), site.stylesheet);

      site.mappings?.forEach((mapping) => {
        if (window.location.pathname.slice(1).match(mapping.path)) {
          api.mapkey(mapping.keys, mapping.description, mapping.fn);
        }
      });

      site.onLoad?.();
    }
  });
};

export { applyGlobalSiteSettings, applyCurrentSiteSettings, matchesHostname };
