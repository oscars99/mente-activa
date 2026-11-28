/**
 * Which language this build is for. Set VITE_LANG=en to build the English site
 * (Active Mind); anything else builds the Spanish one (Mente Activa).
 */
export type Lang = 'es' | 'en';

export const LANG: Lang = import.meta.env.VITE_LANG === 'en' ? 'en' : 'es';

interface LangConfig {
  /** localStorage key. Different per language so both sites can live on one phone without mixing progress. */
  storageKey: string;
  backupPrefix: string;
  /** Voices to try first for read-aloud, best first; then any voice whose language starts with `lang`. */
  voices: string[];
  speechLang: string;
  /** 0 = Sunday, 1 = Monday. */
  weekStartsOn: 0 | 1;
}

const CONFIG: Record<Lang, LangConfig> = {
  es: {
    storageKey: 'mente-activa:v1',
    backupPrefix: 'mente-activa-copia',
    voices: ['es-MX', 'es-US', 'es-419', 'es-CO', 'es-AR'],
    speechLang: 'es-MX',
    weekStartsOn: 1,
  },
  en: {
    storageKey: 'active-mind:v1',
    backupPrefix: 'active-mind-backup',
    voices: ['en-US', 'en-CA', 'en-GB', 'en-AU'],
    speechLang: 'en-US',
    weekStartsOn: 0,
  },
};

export const APP = CONFIG[LANG];
