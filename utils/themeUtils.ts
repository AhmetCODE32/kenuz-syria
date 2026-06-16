export interface CityTheme {
  primary: string;
  secondary: string;
  accent: string;
  gradient: string;
  cardBg: string;
  text: string;
  button: string;
}

export const themes: Record<string, CityTheme> = {
  'Damascus': {
    primary: 'emerald-600',
    secondary: 'emerald-50',
    accent: 'emerald-400',
    gradient: 'from-emerald-900 via-emerald-800 to-stone-900',
    cardBg: 'bg-emerald-50/60',
    text: 'text-emerald-950',
    button: 'bg-emerald-600 hover:bg-emerald-700'
  },
  'Şam': { // Turkish support
    primary: 'emerald-600',
    secondary: 'emerald-50',
    accent: 'emerald-400',
    gradient: 'from-emerald-900 via-emerald-800 to-stone-900',
    cardBg: 'bg-emerald-50/60',
    text: 'text-emerald-950',
    button: 'bg-emerald-600 hover:bg-emerald-700'
  },
  'Aleppo': {
    primary: 'stone-700',
    secondary: 'stone-100',
    accent: 'teal-600',
    gradient: 'from-stone-900 via-stone-800 to-teal-900',
    cardBg: 'bg-stone-100/60',
    text: 'text-stone-950',
    button: 'bg-stone-800 hover:bg-stone-900'
  },
  'Halep': {
    primary: 'stone-700',
    secondary: 'stone-100',
    accent: 'teal-600',
    gradient: 'from-stone-900 via-stone-800 to-teal-900',
    cardBg: 'bg-stone-100/60',
    text: 'text-stone-950',
    button: 'bg-stone-800 hover:bg-stone-900'
  },
  'Palmyra': {
    primary: 'amber-600',
    secondary: 'amber-50',
    accent: 'orange-500',
    gradient: 'from-amber-900 via-orange-900 to-stone-900',
    cardBg: 'bg-amber-50/60',
    text: 'text-amber-950',
    button: 'bg-amber-600 hover:bg-amber-700'
  },
  'Tedmür': {
    primary: 'amber-600',
    secondary: 'amber-50',
    accent: 'orange-500',
    gradient: 'from-amber-900 via-orange-900 to-stone-900',
    cardBg: 'bg-amber-50/60',
    text: 'text-amber-950',
    button: 'bg-amber-600 hover:bg-amber-700'
  },
  'Latakia': {
    primary: 'blue-600',
    secondary: 'blue-50',
    accent: 'cyan-500',
    gradient: 'from-blue-900 via-cyan-900 to-stone-900',
    cardBg: 'bg-blue-50/60',
    text: 'text-blue-950',
    button: 'bg-blue-600 hover:bg-blue-700'
  },
  'Lazkiye': {
    primary: 'blue-600',
    secondary: 'blue-50',
    accent: 'cyan-500',
    gradient: 'from-blue-900 via-cyan-900 to-stone-900',
    cardBg: 'bg-blue-50/60',
    text: 'text-blue-950',
    button: 'bg-blue-600 hover:bg-blue-700'
  },
  'Tartus': {
    primary: 'sky-600',
    secondary: 'sky-50',
    accent: 'blue-400',
    gradient: 'from-sky-900 via-blue-900 to-stone-900',
    cardBg: 'bg-sky-50/60',
    text: 'text-sky-950',
    button: 'bg-sky-600 hover:bg-sky-700'
  }
};

export const getCityTheme = (location: string): CityTheme => {
  return themes[location] || themes['Damascus']; // Default to Damascus theme
};
