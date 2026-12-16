export interface Language {
  code: string;
  name: string;
  flag: string;
  native?: string; // the language's own name, e.g. Español
  locale: string; // for device text-to-speech
  romanize?: boolean; // show pronunciation for non-Latin scripts
}

export const LANGUAGES: Language[] = [
  { code: 'en', native: 'English', name: 'English', flag: '🇬🇧', locale: 'en-US' },
  { code: 'es', native: 'Español', name: 'Spanish', flag: '🇪🇸', locale: 'es-ES' },
  { code: 'fr', native: 'Français', name: 'French', flag: '🇫🇷', locale: 'fr-FR' },
  { code: 'de', native: 'Deutsch', name: 'German', flag: '🇩🇪', locale: 'de-DE' },
  { code: 'it', native: 'Italiano', name: 'Italian', flag: '🇮🇹', locale: 'it-IT' },
  { code: 'pt', native: 'Português', name: 'Portuguese', flag: '🇵🇹', locale: 'pt-PT' },
  { code: 'nl', native: 'Nederlands', name: 'Dutch', flag: '🇳🇱', locale: 'nl-NL' },
  { code: 'th', native: 'ไทย', name: 'Thai', flag: '🇹🇭', locale: 'th-TH', romanize: true },
  { code: 'ja', native: '日本語', name: 'Japanese', flag: '🇯🇵', locale: 'ja-JP', romanize: true },
  { code: 'ko', native: '한국어', name: 'Korean', flag: '🇰🇷', locale: 'ko-KR', romanize: true },
  { code: 'zh', native: '中文', name: 'Chinese (Mandarin)', flag: '🇨🇳', locale: 'zh-CN', romanize: true },
  { code: 'vi', native: 'Tiếng Việt', name: 'Vietnamese', flag: '🇻🇳', locale: 'vi-VN' },
  { code: 'id', native: 'Bahasa Indonesia', name: 'Indonesian', flag: '🇮🇩', locale: 'id-ID' },
  { code: 'tr', native: 'Türkçe', name: 'Turkish', flag: '🇹🇷', locale: 'tr-TR' },
  { code: 'ar', native: 'العربية', name: 'Arabic', flag: '🇸🇦', locale: 'ar-SA', romanize: true },
  { code: 'hi', native: 'हिन्दी', name: 'Hindi', flag: '🇮🇳', locale: 'hi-IN', romanize: true },
  { code: 'ru', native: 'Русский', name: 'Russian', flag: '🇷🇺', locale: 'ru-RU', romanize: true },
  { code: 'pl', native: 'Polski', name: 'Polish', flag: '🇵🇱', locale: 'pl-PL' },
];

/** "Tap and speak" in each language, shown to the other person in live mode. */
export const TAP_TO_SPEAK: Record<string, string> = {
  en: "Tap and speak",
  es: "Toca y habla",
  fr: "Touchez et parlez",
  de: "Tippen und sprechen",
  it: "Tocca e parla",
  pt: "Toque e fale",
  nl: "Tik en spreek",
  th: "แตะแล้วพูด",
  ja: "タップして話してください",
  ko: "탭하고 말하세요",
  zh: "点击后说话",
  vi: "Chạm và nói",
  id: "Ketuk lalu bicara",
  tr: "Dokunun ve konuşun",
  ar: "اضغط وتحدث",
  hi: "टैप करें और बोलें",
  ru: "Нажмите и говорите",
  pl: "Dotknij i mów"
};

export function lang(code: string): Language {
  return LANGUAGES.find(l => l.code === code) ?? { code, name: code.toUpperCase(), flag: '🌐', locale: code };
}

export const STARTER_LISTS = [
  { title: 'Getting around', emoji: '🚉' },
  { title: 'Café & food', emoji: '☕' },
  { title: 'Shopping', emoji: '🛒' },
  { title: 'Small talk', emoji: '👋' },
];
