import { APP } from '../config';

export function canSpeak(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

/** Prefer the configured regional voices (e.g. Latin American Spanish), then any voice in the app's language. */
function pickVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  for (const lang of APP.voices) {
    const v = voices.find((voice) => voice.lang.replace('_', '-') === lang);
    if (v) return v;
  }
  return voices.find((voice) => voice.lang.startsWith(APP.speechLang.slice(0, 2)));
}

export function speak(text: string): void {
  if (!canSpeak()) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = APP.speechLang;
  u.rate = 0.9;
  const voice = pickVoice();
  if (voice) u.voice = voice;
  window.speechSynthesis.speak(u);
}

export function stopSpeaking(): void {
  if (canSpeak()) window.speechSynthesis.cancel();
}
