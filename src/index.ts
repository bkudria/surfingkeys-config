import { setSettings } from './settings';
import { applyTheme } from './theme';
import { applyMappings } from './mappings';
import { applyGlobalSiteSettings, applyCurrentSiteSettings } from './sites';

setSettings();
applyTheme();
applyMappings();
applyGlobalSiteSettings();
applyCurrentSiteSettings();
