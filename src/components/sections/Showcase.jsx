import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import Container from "../layout/Container";

// ── Slide data ─────────────────────────────────────────────────────────────
const SLIDES = [
  { id: "wooden-house", name: "Medieval Wooden House",   category: "Architecture", src: "/assets/images/models/WoodenHouse1/S1.webp" },
  { id: "ambassador",   name: "Ambassador",              category: "Vehicle",      src: "/assets/images/models/Ambassdor.webp"        },
  { id: "books",        name: "Medieval Book Collection", category: "Props",        src: "/assets/images/models/Books/Books1.webp"     },
  { id: "scrolls",      name: "Medieval Scrolls",        category: "Props",        src: "/assets/images/models/Scroll/Scroll1.webp"   },
];

const INTERVAL_MS   = 4000;
const TRANSITION_MS = 500;

export default function Showcase() {
  const [current, setCurrent] = useState(0);
  const [dir,     setDir]     = useState(1);

  // ── Autoplay state ─────────────────────────────────────────────────────
  // isInView  — true when the image container is ≥ 25 % visible
  // userPaused — toggled by the pause/play button
  const [isInView,    setIsInView]   = useState(false);
  const [userPaused,  setUserPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  // Refs
  const imageStageRef = useRef(null); // observe THIS element (the image container)
  const intervalRef   = useRef(null);
  // navGeneration bumps on every manual nav so the interval resets
  const navGen        = useRef(0);

  // ── prefers-reduced-motion ─────────────────────────────────────────────
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = (e) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // ── Navigation helpers ─────────────────────────────────────────────────
  const go = useCallback((next, explicitDir) => {
    const d = explicitDir ?? (next > current ? 1 : -1);
    setDir(d);
    setCurrent(next);
  }, [current]);

  const goPrev = useCallback(() => go((current - 1 + SLIDES.length) % SLIDES.length, -1), [current, go]);
  const goNext = useCallback(() => go((current + 1) % SLIDES.length,  1), [current, go]);

  // Manual navigation — resets the interval timer
  const handleManualNav = useCallback((fn) => {
    fn();
    navGen.current += 1; // triggers interval useEffect to restart
  }, []);

  // ── Intersection Observer — 25 % threshold on the image container ──────
  useEffect(() => {
    const el = imageStageRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting && entry.intersectionRatio >= 0.25),
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // ── setInterval autoplay ───────────────────────────────────────────────
  // Runs only when: in-view AND not user-paused AND reduced-motion is off.
  // navGen.current in the dep array ensures a fresh interval on manual nav.
  useEffect(() => {
    const shouldPlay = isInView && !userPaused && !reducedMotion;

    clearInterval(intervalRef.current);
    intervalRef.current = null;
    if (!shouldPlay) return;

    intervalRef.current = setInterval(() => {
      setCurrent((prev) => (prev + 1) % SLIDES.length);
      setDir(1);
    }, INTERVAL_MS);

    return () => {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    };
  // navGen.current is intentionally included via a snapshot value so the
  // linter doesn't complain about a ref in deps — we read it as a signal.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInView, userPaused, reducedMotion, navGen.current]);

  // ── Slide variants ─────────────────────────────────────────────────────
  const slideDuration = reducedMotion ? 0 : TRANSITION_MS / 1000;

  const slideVariants = {
    enter:  (d) => ({ opacity: 0, x: reducedMotion ? 0 : (d > 0 ? 32 : -32) }),
    center: { opacity: 1, x: 0 },
    exit:   (d) => ({ opacity: 0, x: reducedMotion ? 0 : (d > 0 ? -32 : 32) }),
  };

  const captionVariants = {
    enter:  { opacity: 0, y: reducedMotion ? 0 : 6  },
    center: { opacity: 1, y: 0 },
    exit:   { opacity: 0, y: reducedMotion ? 0 : -4 },
  };

  const slide = SLIDES[current];

  return (
    <section
      id="asset-library"
      aria-label="3D Asset Showcase"
      className="border-t border-[rgba(23,23,23,0.08)] pt-8 pb-16 lg:pt-10 lg:pb-24 bg-[#F2F1EC]"
    >
      <Container>

        {/* ── Section header ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <span className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#686868] font-[Inter]">
            Asset Library
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-[#171717] font-[Space_Grotesk] leading-[1.1] mt-2">
            3D Assets
          </h2>
          <p className="text-base text-[#686868] font-[Inter] mt-3 max-w-[44ch] leading-[1.75]">
            Game-ready assets crafted in Blender.
          </p>
        </motion.div>

        {/* ── Main image stage — observed by IntersectionObserver ── */}
        <motion.div
          ref={imageStageRef}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-2xl bg-[#E8E7E1] border border-[rgba(23,23,23,0.08)] shadow-[0_4px_32px_rgba(0,0,0,0.06)]"
          style={{ aspectRatio: "16/9" }}
          role="region"
          aria-label={`Slide ${current + 1} of ${SLIDES.length}: ${slide.name}`}
          aria-live="polite"
          aria-atomic="true"
        >
          <AnimatePresence custom={dir} mode="wait">
            <motion.img
              key={slide.id}
              custom={dir}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: slideDuration, ease: [0.22, 1, 0.36, 1] }}
              src={slide.src}
              alt={slide.name}
              className="absolute inset-0 w-full h-full object-contain"
              loading="lazy"
              decoding="async"
            />
          </AnimatePresence>

          {/* Prev arrow */}
          <button
            onClick={() => handleManualNav(goPrev)}
            aria-label="Previous asset"
            className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full bg-[#FFFFFF]/90 border border-[#DEDCD4] text-[#191919] hover:border-[#B58B42] hover:text-[#B58B42] shadow-[0_2px_8px_rgba(0,0,0,0.08)] transition-all duration-200 backdrop-blur-sm z-10"
          >
            <ChevronLeft />
          </button>

          {/* Next arrow */}
          <button
            onClick={() => handleManualNav(goNext)}
            aria-label="Next asset"
            className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full bg-[#FFFFFF]/90 border border-[#DEDCD4] text-[#191919] hover:border-[#B58B42] hover:text-[#B58B42] shadow-[0_2px_8px_rgba(0,0,0,0.08)] transition-all duration-200 backdrop-blur-sm z-10"
          >
            <ChevronRight />
          </button>
        </motion.div>

        {/* ── Compact caption — below image ── */}
        <div className="mt-3 flex items-center gap-2 min-h-[28px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.id + "-caption"}
              variants={captionVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: reducedMotion ? 0 : 0.22 }}
              className="flex items-center gap-2"
            >
              <span className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#686868] font-[Inter]">
                {slide.category}
              </span>
              <span aria-hidden="true" className="w-px h-3 bg-[rgba(23,23,23,0.18)]" />
              <span className="text-sm font-semibold text-[#171717] font-[Space_Grotesk]">
                {slide.name}
              </span>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* ── Navigation bar ── */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">

          {/* Left: dots + counter + pause/play */}
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="flex gap-1 sm:gap-1.5" role="tablist" aria-label="Slide navigation">
              {SLIDES.map((s, i) => (
                <button
                  key={s.id}
                  role="tab"
                  aria-selected={i === current}
                  aria-label={`Go to ${s.name}`}
                  onClick={() => handleManualNav(() => go(i, i > current ? 1 : -1))}
                  className={`h-0.5 rounded-full transition-all duration-300 ${
                    i === current
                      ? "w-6 bg-[#B58B42]"
                      : "w-3 bg-[rgba(23,23,23,0.18)] hover:bg-[rgba(23,23,23,0.35)]"
                  }`}
                />
              ))}
            </div>

            <span className="text-xs font-mono text-[#686868] tracking-widest tabular-nums">
              {String(current + 1).padStart(2, "0")} / {String(SLIDES.length).padStart(2, "0")}
            </span>

            {/* Pause / play toggle */}
            <button
              onClick={() => setUserPaused((p) => !p)}
              aria-label={userPaused ? "Play slideshow" : "Pause slideshow"}
              aria-pressed={userPaused}
              className="w-7 h-7 flex items-center justify-center rounded-full border border-[#DEDCD4] text-[#686868] hover:border-[#B58B42] hover:text-[#B58B42] transition-all duration-200"
            >
              {userPaused ? <PlayIcon /> : <PauseIcon />}
            </button>
          </div>

          {/* Right: CTA */}
          <Link to="/models" className="btn btn-primary group flex-shrink-0">
            Explore Asset Library
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24"
              fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
              strokeLinejoin="round" aria-hidden="true"
              className="group-hover:translate-x-0.5 transition-transform">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        </div>

      </Container>
    </section>
  );
}

// ── Icons ──────────────────────────────────────────────────────────────────

function ChevronLeft() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"
      strokeLinejoin="round" aria-hidden="true">
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}
function ChevronRight() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"
      strokeLinejoin="round" aria-hidden="true">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}
function PauseIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24"
      fill="currentColor" stroke="none" aria-hidden="true">
      <rect x="6"  y="4" width="4" height="16" rx="1" />
      <rect x="14" y="4" width="4" height="16" rx="1" />
    </svg>
  );
}
function PlayIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24"
      fill="currentColor" stroke="none" aria-hidden="true">
      <polygon points="5 3 19 12 5 21 5 3" />
    </svg>
  );
}
