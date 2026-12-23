// Surfingkeys runs the settings file as the body of `(api, settings) => { … }`,
// so both names are in scope everywhere. Only the parts this config uses are
// declared. https://github.com/brookhong/Surfingkeys/blob/master/docs/API.md

type SurfingkeysSuggestion = string | { html: string; props?: { url?: string } };

type SurfingkeysTabPosition = 'left' | 'right' | 'first' | 'last' | 'default';

type SurfingkeysApi = {
  RUNTIME(
    action: 'openLink',
    args: { tab: { tabbed: boolean; active: boolean }; url: string },
  ): void;
  RUNTIME(
    action: 'updateSettings',
    args: { scope: 'snippets'; settings: { newTabPosition: SurfingkeysTabPosition } },
  ): void;
  map(newKeystroke: string, oldKeystroke: string, domain?: RegExp, annotation?: string): void;
  mapkey(
    keys: string,
    annotation: string,
    action: (nextKey: string) => void,
    options?: { domain?: RegExp },
  ): void;
  unmap(keystroke: string, domain?: RegExp): void;
  iunmap(keystroke: string, domain?: RegExp): void;
  unmapAllExcept(keystrokes: string[], domain?: RegExp): void;
  addSearchAlias(
    alias: string,
    prompt: string,
    searchUrl: string,
    searchLeaderKey?: string,
    suggestionUrl?: string,
    parseSuggestions?: (response: { text: string }) => SurfingkeysSuggestion[],
  ): void;
  removeSearchAlias(alias: string, searchLeaderKey?: string): void;
  getClickableElements(selector: string, pattern?: RegExp): Element[];
  Hints: {
    setCharacters(characters: string): void;
    style(css: string, mode?: string): void;
    create(
      target: string | HTMLElement[],
      onHintKey: (element: HTMLElement) => void,
      attrs?: { active?: boolean; tabbed?: boolean; multipleHits?: boolean },
    ): Promise<number> | false;
    dispatchMouseClick(element: HTMLElement): void;
  };
};

type SurfingkeysSettings = {
  focusFirstCandidate: boolean;
  hintAlign: 'left' | 'center' | 'right';
  scrollStepSize: number;
  tabsThreshold: number;
  theme: string;
  verticalTabs: boolean;
};

declare const api: SurfingkeysApi;
declare const settings: SurfingkeysSettings;
