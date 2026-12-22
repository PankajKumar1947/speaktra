"use client";

import { useEffect, useState } from "react";
import { Volume2, Square } from "lucide-react";
import {
  pronounce,
  stopPronounce,
  isPronounceSupported,
} from "@/lib/pronounce";
import { cn } from "@/lib/utils";

interface PronounceButtonProps {
  text: string;
  className?: string;
}

export function PronounceButton({ text, className }: PronounceButtonProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const supported = isPronounceSupported();

  useEffect(() => {
    return () => stopPronounce();
  }, []);

  const handleClick = () => {
    if (!supported) return;
    if (isSpeaking) {
      stopPronounce();
      setIsSpeaking(false);
      return;
    }
    const started = pronounce(text, {
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
    setIsSpeaking(started);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={!supported}
      aria-label={isSpeaking ? "Stop pronunciation" : `Pronounce: ${text}`}
      title={
        supported ? undefined : "Pronunciation not supported in this browser"
      }
      className={cn(
        "inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:no-underline",
        className,
      )}
    >
      {isSpeaking ? (
        <Square className="size-4" />
      ) : (
        <Volume2 className="size-4" />
      )}
      {isSpeaking ? "Stop" : "Pronounce"}
    </button>
  );
}
