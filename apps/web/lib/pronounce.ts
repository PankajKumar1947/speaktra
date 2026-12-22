export interface PronounceOptions {
  rate?: number;
  pitch?: number;
  onEnd?: () => void;
  onError?: () => void;
}

export function isPronounceSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

const PREFERRED_VOICE_NAMES = [
  "google us english",
  "microsoft jenny online",
  "microsoft aria online",
  "microsoft guy online",
  "microsoft sonia online",
  "google uk english female",
  "samantha",
  "alex",
  "daniel",
  "karen",
  "moira",
];

let cachedVoices: SpeechSynthesisVoice[] = [];

function refreshVoices() {
  if (!isPronounceSupported()) return;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) cachedVoices = voices;
}

if (isPronounceSupported()) {
  refreshVoices();
  window.speechSynthesis.addEventListener("voiceschanged", refreshVoices);
}

function pickVoice(): SpeechSynthesisVoice | undefined {
  refreshVoices();
  const voices = cachedVoices;
  if (voices.length === 0) return undefined;

  const preferred = PREFERRED_VOICE_NAMES.map((name) =>
    voices.find((voice) => voice.name.toLowerCase().includes(name)),
  ).find(Boolean);
  if (preferred) return preferred;

  return (
    voices.find((voice) => voice.lang.toLowerCase() === "en-us") ??
    voices.find((voice) => voice.lang.toLowerCase().startsWith("en-")) ??
    voices.find((voice) => voice.lang.toLowerCase().startsWith("en"))
  );
}

export function pronounce(text: string, options?: PronounceOptions): boolean {
  if (!isPronounceSupported() || !text.trim()) return false;

  const synth = window.speechSynthesis;
  synth.cancel();

  const utterance = new SpeechSynthesisUtterance(text.trim());
  utterance.rate = options?.rate ?? 0.92;
  utterance.pitch = options?.pitch ?? 1;
  const voice = pickVoice();
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang;
  } else {
    utterance.lang = "en-US";
  }

  utterance.onend = () => options?.onEnd?.();
  utterance.onerror = () => options?.onError?.();

  synth.speak(utterance);
  return true;
}

export function stopPronounce() {
  if (isPronounceSupported()) window.speechSynthesis.cancel();
}
