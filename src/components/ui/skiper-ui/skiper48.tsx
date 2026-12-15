"use client";

/**
 * Skiper 48 Carousel_002 — React + Swiper (EffectCards)
 * Inspired by and adapted from Skiper UI (skiper-ui.com/v1/skiper48)
 */

import { motion } from "framer-motion";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import React, { useMemo } from "react";
import { Autoplay, EffectCards, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/effect-cards";
import "swiper/css/navigation";
import "swiper/css/pagination";

import { cn } from "@/lib/utils";

const CARD_FILES = [
  "card-01.jpg",
  "card-02.jpg",
  "card-03.jpg",
  "card-04.jpg",
  "card-05.jpg",
  "card-06.jpg",
  "card-07.jpg",
  "card-08.jpg",
  "card-09.jpg",
  "card-10.jpg",
];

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
  hint = "Swipe or drag through the card deck",
  showPagination = true,
  showNavigation = true,
  autoplay = false,
}: Skiper48Props) => {
  const images = useMemo(() => {
    const prefix =
      typeof window !== "undefined" && window.location.pathname.startsWith("/work/")
        ? "../assets/snaptalk"
        : "./assets/snaptalk";
    return CARD_FILES.map((file, idx) => ({
      src: `${prefix}/${file}`,
      alt: `SnapTalk generated flashcard ${idx + 1}`,
    }));
  }, []);

  return (
    <div className={cn("my-10 w-full", className)}>
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
        <p className="label !m-0">{label}</p>
        <span className="font-[var(--mono)] text-xs text-[var(--muted)]">{hint}</span>
      </div>
      <div className="flex w-full items-center justify-center overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface-strong)]/60 py-10 px-4">
        <Carousel_002
          images={images}
          loop
          showPagination={showPagination}
          showNavigation={showNavigation}
          autoplay={autoplay}
        />
      </div>
    </div>
  );
};

export { Skiper48 };

const Carousel_002 = ({
  images,
  className,
  showPagination = false,
  showNavigation = false,
  loop = true,
  autoplay = false,
  spaceBetween = 40,
}: {
  images: { src: string; alt: string }[];
  className?: string;
  showPagination?: boolean;
  showNavigation?: boolean;
  loop?: boolean;
  autoplay?: boolean;
  spaceBetween?: number;
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, translateY: 20 }}
      whileInView={{ opacity: 1, translateY: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: 0.35,
        ease: "easeOut",
      }}
      className={cn("relative flex w-full max-w-3xl items-center justify-center", className)}
    >
      <Swiper
        spaceBetween={spaceBetween}
        autoplay={
          autoplay
            ? {
                delay: 2200,
                disableOnInteraction: false,
              }
            : false
        }
        effect="cards"
        cardsEffect={{
          perSlideOffset: 8,
          perSlideRotate: 2,
          rotate: true,
          slideShadows: true,
        }}
        grabCursor={true}
        loop={loop}
        pagination={
          showPagination
            ? {
                clickable: true,
              }
            : false
        }
        navigation={
          showNavigation
            ? {
                nextEl: ".skiper48-next",
                prevEl: ".skiper48-prev",
              }
            : false
        }
        className="Carousal_002 h-[360px] w-[270px] sm:h-[420px] sm:w-[315px]"
        modules={[EffectCards, Autoplay, Pagination, Navigation]}
      >
        {images.map((image, index) => (
          <SwiperSlide
            key={index}
            className="overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--surface)] shadow-lg"
          >
            <img
              className="pointer-events-none h-full w-full select-none object-cover"
              src={image.src}
              alt={image.alt}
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
            className="skiper48-prev absolute left-1 sm:left-8 top-1/2 z-20 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)]/90 text-[var(--text)] shadow-sm backdrop-blur-sm transition hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
          >
            <ChevronLeftIcon className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Next flashcard"
            className="skiper48-next absolute right-1 sm:right-8 top-1/2 z-20 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)]/90 text-[var(--text)] shadow-sm backdrop-blur-sm transition hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
          >
            <ChevronRightIcon className="h-5 w-5" />
          </button>
        </>
      )}
    </motion.div>
  );
};

export { Carousel_002 };
export default Skiper48;
