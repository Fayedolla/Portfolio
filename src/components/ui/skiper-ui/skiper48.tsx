"use client";

/**
 * Skiper 48 Carousel_002 — React + Swiper (EffectCards)
 * Inspired by and adapted from Skiper UI (skiper-ui.com/v1/skiper48)
 */

import { ChevronLeftIcon, ChevronRightIcon, Volume2Icon } from "lucide-react";
import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Autoplay, EffectCards, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperInstance } from "swiper";
import "swiper/css";
import "swiper/css/effect-cards";
import "swiper/css/navigation";
import "swiper/css/pagination";

import { cn } from "../../../lib/utils.js";

type FlashcardData = {
  file: string;
  word: string;
  english: string;
  language: string;
  langCode: string;
  ipa: string;
  respelling: string;
};

const FLASHCARDS: FlashcardData[] = [
  {
    file: "card-01.jpg",
    word: "بطاطس مقلية",
    english: "French Fries",
    language: "Arabic",
    langCode: "ar-SA",
    ipa: "/baˈtˤaːtˤis maqˈlijja/",
    respelling: "ba-TAW-tis maq-LEE-yah",
  },
  {
    file: "card-02.jpg",
    word: "Pizza",
    english: "Pizza",
    language: "Spanish",
    langCode: "es-ES",
    ipa: "/ˈpit.sa/",
    respelling: "PEET-sah",
  },
  {
    file: "card-03.jpg",
    word: "Beignet",
    english: "Donut",
    language: "French",
    langCode: "fr-FR",
    ipa: "/bɛ.ɲɛ/",
    respelling: "beh-NYEH",
  },
  {
    file: "card-04.jpg",
    word: "Pfannkuchen",
    english: "Pancake",
    language: "German",
    langCode: "de-DE",
    ipa: "/ˈpfanˌkuːxn̩/",
    respelling: "PFAN-koo-khen",
  },
  {
    file: "card-05.jpg",
    word: "Cheesecake",
    english: "Cheesecake",
    language: "English",
    langCode: "en-US",
    ipa: "/ˈtʃiːz.keɪk/",
    respelling: "CHEEZ-kayk",
  },
  {
    file: "card-06.jpg",
    word: "Sorvete",
    english: "Ice Cream",
    language: "Portuguese",
    langCode: "pt-BR",
    ipa: "/soʁˈve.tʃi/",
    respelling: "sor-VEH-chee",
  },
  {
    file: "card-07.jpg",
    word: "水饺",
    english: "Dumplings",
    language: "Mandarin",
    langCode: "zh-CN",
    ipa: "/ʂweɪ̯˨˩˦ tɕjaʊ̯˨˩˦/",
    respelling: "shway-jyaow",
  },
  {
    file: "card-08.jpg",
    word: "塔可",
    english: "Taco",
    language: "Mandarin",
    langCode: "zh-CN",
    ipa: "/tʰa˨˩ kʰɤ˨˩˦/",
    respelling: "tah-kuh",
  },
  {
    file: "card-09.jpg",
    word: "Hot Dog",
    english: "Hot Dog",
    language: "English",
    langCode: "en-US",
    ipa: "/ˈhɑːt ˌdɔːɡ/",
    respelling: "HOT-dog",
  },
  {
    file: "card-10.jpg",
    word: "초밥",
    english: "Sushi",
    language: "Korean",
    langCode: "ko-KR",
    ipa: "/tɕʰo.bap̚/",
    respelling: "choh-bap",
  },
];

const SWIPER_MODULES = [EffectCards, Autoplay, Pagination, Navigation];
const CARDS_EFFECT = {
  perSlideOffset: 8,
  perSlideRotate: 2,
  rotate: true,
  slideShadows: false,
};
const PAGINATION_CONFIG = { clickable: true };
const NAVIGATION_CONFIG = { nextEl: ".skiper48-next", prevEl: ".skiper48-prev" };
const AUTOPLAY_CONFIG = { delay: 2200, disableOnInteraction: false };

function pickVoice(voices: SpeechSynthesisVoice[], langCode: string): SpeechSynthesisVoice | undefined {
  const exact = voices.find((v) => v.lang.toLowerCase() === langCode.toLowerCase());
  if (exact) return exact;
  const prefix = langCode.split("-")[0].toLowerCase();
  return voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
}

type Skiper48Props = {
  className?: string;
  label?: string;
  hint?: string;
  showPagination?: boolean;
  showNavigation?: boolean;
  autoplay?: boolean;
};

const Skiper48 = ({
  className = "",
  label = "SNAPTALK FLASHCARDS",
  hint = "Swipe cards and press Listen to hear pronunciation",
  showPagination = true,
  showNavigation = true,
  autoplay = false,
}: Skiper48Props) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const speakingRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSpeechSupported(false);
      return;
    }
    const synth = window.speechSynthesis;
    const loadVoices = () => {
      voicesRef.current = synth.getVoices();
    };
    loadVoices();
    synth.addEventListener?.("voiceschanged", loadVoices);
    return () => {
      synth.removeEventListener?.("voiceschanged", loadVoices);
      if (synth.speaking || synth.pending) synth.cancel();
    };
  }, []);

  const cards = useMemo(() => {
    const prefix =
      typeof window !== "undefined" && window.location.pathname.startsWith("/work/")
        ? "../assets/snaptalk"
        : "./assets/snaptalk";
    return FLASHCARDS.map((card) => ({
      ...card,
      src: `${prefix}/${card.file}`,
      alt: `SnapTalk flashcard: ${card.word} (${card.english} in ${card.language})`,
    }));
  }, []);

  const speakCard = useCallback((card: FlashcardData) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    // Only cancel when actually speaking/queued to avoid Chrome's synchronous TTS stall.
    if (synth.speaking || synth.pending) synth.cancel();

    const utterance = new SpeechSynthesisUtterance(card.word);
    utterance.lang = card.langCode;
    utterance.rate = 0.88;
    const voices = voicesRef.current.length ? voicesRef.current : synth.getVoices();
    const voice = pickVoice(voices, card.langCode);
    if (voice) utterance.voice = voice;

    speakingRef.current = true;
    setIsSpeaking(true);
    utterance.onend = () => {
      speakingRef.current = false;
      setIsSpeaking(false);
    };
    utterance.onerror = () => {
      speakingRef.current = false;
      setIsSpeaking(false);
    };

    synth.speak(utterance);
  }, []);

  const handleSlideChange = useCallback((swiper: SwiperInstance) => {
    setActiveIndex(swiper.realIndex);
    if (speakingRef.current && typeof window !== "undefined" && "speechSynthesis" in window) {
      const synth = window.speechSynthesis;
      if (synth.speaking || synth.pending) synth.cancel();
      speakingRef.current = false;
      setIsSpeaking(false);
    }
  }, []);

  const activeCard = cards[activeIndex] ?? cards[0];

  return (
    <div className={cn("my-10 w-full", className)}>
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
        <p className="label !m-0">{label}</p>
        <span className="font-[var(--mono)] text-xs text-[var(--muted)]">{hint}</span>
      </div>
      <div
        className="flex w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface-strong)]/60 py-10 px-4"
        style={{ contain: "layout style paint" }}
      >
        <Carousel_002
          cards={cards}
          loop
          showPagination={showPagination}
          showNavigation={showNavigation}
          autoplay={autoplay}
          onSlideChange={handleSlideChange}
        />

        {activeCard && (
          <div className="mt-2 flex flex-wrap items-center justify-center gap-3 text-center">
            <button
              type="button"
              onClick={() => speakCard(activeCard)}
              disabled={!speechSupported}
              aria-label={`Pronounce ${activeCard.word} in ${activeCard.language}`}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-4 py-2 font-[var(--mono)] text-xs font-bold transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50",
                isSpeaking
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--ink)]"
                  : "border-[var(--line)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)]",
              )}
            >
              <Volume2Icon className={cn("h-4 w-4", isSpeaking && "animate-pulse")} />
              <span>{isSpeaking ? "Speaking…" : `Listen · ${activeCard.language}`}</span>
            </button>
            <span className="font-[var(--mono)] text-xs text-[var(--muted)]">
              <strong className="text-[var(--text)]">{activeCard.word}</strong> · {activeCard.respelling} ({activeCard.english})
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export { Skiper48 };

type CardItem = FlashcardData & { src: string; alt: string };

const Carousel_002 = memo(function Carousel_002({
  cards,
  className,
  showPagination = false,
  showNavigation = false,
  loop = true,
  autoplay = false,
  spaceBetween = 40,
  onSlideChange,
}: {
  cards: CardItem[];
  className?: string;
  showPagination?: boolean;
  showNavigation?: boolean;
  loop?: boolean;
  autoplay?: boolean;
  spaceBetween?: number;
  onSlideChange?: (swiper: SwiperInstance) => void;
}) {
  return (
    <div className={cn("relative flex w-full max-w-3xl items-center justify-center", className)}>
      <Swiper
        spaceBetween={spaceBetween}
        speed={260}
        autoplay={autoplay ? AUTOPLAY_CONFIG : false}
        effect="cards"
        cardsEffect={CARDS_EFFECT}
        grabCursor={true}
        loop={loop}
        onSlideChange={onSlideChange}
        pagination={showPagination ? PAGINATION_CONFIG : false}
        navigation={showNavigation ? NAVIGATION_CONFIG : false}
        className="Carousal_002 h-[404px] w-[270px] sm:h-[464px] sm:w-[315px]"
        modules={SWIPER_MODULES}
      >
        {cards.map((card, index) => (
          <SwiperSlide
            key={card.file || index}
            className="relative overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--surface)] shadow-md"
            style={{ backfaceVisibility: "hidden" }}
          >
            <img
              className="pointer-events-none h-full w-full select-none object-cover"
              src={card.src}
              alt={card.alt}
              width={600}
              height={800}
              loading="eager"
              decoding="async"
            />
          </SwiperSlide>
        ))}
      </Swiper>

      {showNavigation && (
        <>
          <button
            type="button"
            aria-label="Previous flashcard"
            className="skiper48-prev absolute left-1 sm:left-8 top-1/2 z-20 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--text)] shadow-sm transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
          >
            <ChevronLeftIcon className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Next flashcard"
            className="skiper48-next absolute right-1 sm:right-8 top-1/2 z-20 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--text)] shadow-sm transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
          >
            <ChevronRightIcon className="h-5 w-5" />
          </button>
        </>
      )}
    </div>
  );
});

export { Carousel_002 };
export default Skiper48;
