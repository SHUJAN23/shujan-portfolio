import { useParams, Link, useNavigate } from "react-router-dom";
import { useState, useCallback, useEffect, useRef, memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Container from "../components/layout/Container";
import { getBreakdownIcon } from "../utils/breakdownIcons";
import projectsData from "../data/projects.json";

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const project = projectsData.find((p) => p.id === id);

  // Navigate back to /games with the project's category pre-selected
  function handleBack() {
    navigate("/games", {
      state: { category: project?.category ?? null },
    });
  }

  if (!project) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6">
        <p className="text-[#686868] font-[Inter]">Project not found.</p>
        <Link to="/games" className="btn btn-primary">← Back to Projects</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24">

      {/* ── Fixed floating back button ── */}
      <div className="fixed top-[72px] left-0 right-0 z-[100] pointer-events-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.button
            onClick={handleBack}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, delay: 0.1 }}
            className="pointer-events-auto inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium font-[Inter] text-[#171717] hover:text-[#C49326] bg-[#F3F2ED]/90 border border-[#DEDCD4] hover:border-[#C49326]/50 backdrop-blur-md shadow-[0_4px_24px_rgba(0,0,0,0.08)] transition-all duration-200 group cursor-pointer"
            aria-label="Back to projects"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg" width="14" height="14"
              viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
              aria-hidden="true"
              className="group-hover:-translate-x-0.5 transition-transform duration-200"
            >
              <path d="M19 12H5M12 5l-7 7 7 7" />
            </svg>
            Back to Projects
          </motion.button>
        </div>
      </div>

      <Container>

        {/* ── Spacer so hero doesn't hide under the fixed button ── */}
        <div className="pt-20" />

        {/* ── Hero image ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-2xl bg-[#E8E7E1] mb-10"
          style={{ height: "420px" }}
        >
          {project.thumbnail && (
            <img
              src={project.thumbnail}
              alt={`${project.title} hero`}
              className="w-full h-full object-cover"
              loading="eager"
              onError={(e) => { e.target.style.display = "none"; }}
            />
          )}
          <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(242,241,236,0.7) 0%, transparent 50%)" }} />
          {/* Category + Status */}
          <div className="absolute top-4 left-4 flex gap-2">
            <span className="px-3 py-1 text-[11px] font-semibold tracking-wider uppercase bg-[#F3F2ED]/90 text-[#191919] border border-[#DEDCD4] rounded-md font-[Inter] backdrop-blur-sm">
              {project.category}
            </span>
            {project.status === "wip" && (
              <span className="px-3 py-1 text-[11px] font-semibold bg-amber-500/20 text-amber-400 border border-amber-500/20 rounded-md font-[Inter] backdrop-blur-sm">
                Work in Progress
              </span>
            )}
          </div>
        </motion.div>

        {/* ── Two-column layout ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

          {/* ── Left: main content ── */}
          <div className="lg:col-span-2 flex flex-col gap-10">

            {/* A. Project Overview */}
            <Section title="Project Overview">
              <h1 className="text-3xl sm:text-4xl font-bold text-[#171717] font-[Space_Grotesk] leading-tight mb-1">
                {project.title}
              </h1>
              {project.subtitle && (
                <p className="text-base text-[#686868] font-[Inter] mb-4">{project.subtitle}</p>
              )}
              <p className="text-base text-[#686868] font-[Inter] leading-[1.8]">
                {project.description}
              </p>
            </Section>

            {/* B. Gallery — skipped when project has a mediaCarousel (unified showcase) */}
            {project.gallery?.length > 0 && !project.mediaCarousel && (
              <Section title="Screenshots">
                <Gallery images={project.gallery} title={project.title} />
              </Section>
            )}

            {/* B2. Media Carousel — video + screenshots combined, only when mediaCarousel data exists */}
            {project.mediaCarousel && (
              <Section title="Gameplay Showcase">
                <MediaCarousel
                  videoId={project.mediaCarousel.videoId}
                  images={project.mediaCarousel.images}
                  title={project.title}
                />
              </Section>
            )}

            {/* B3. Asset Breakdown — per-project, only when assetBreakdown.assets exists */}
            {project.assetBreakdown?.assets?.length > 0 && (
              <AssetBreakdownSection data={project.assetBreakdown} projectTitle={project.title} />
            )}

            {/* C. My Contributions */}
            {project.contribution && (
              <Section title="My Contributions">
                <p className="text-base text-[#686868] font-[Inter] leading-[1.8]">
                  {project.contribution}
                </p>
              </Section>
            )}

            {/* D. Technical Breakdown */}
            {project.breakdown?.length > 0 && (
              <Section title="Behind the Build">
                <BreakdownPanel breakdown={project.breakdown} />
              </Section>
            )}

            {/* E. Video — skipped when project uses a mediaCarousel (video is already in carousel) */}
            {project.video?.youtubeId && !project.mediaCarousel && (
              <Section title="Gameplay Showcase">
                <YoutubeEmbed youtubeId={project.video.youtubeId} title={project.title} />
              </Section>
            )}
          </div>

          {/* ── Right: sidebar ── */}
          <div className="flex flex-col gap-6">

            {/* Project info card */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bg-[#E8E7E1] border border-[rgba(23,23,23,0.1)] rounded-2xl p-5 flex flex-col gap-4"
            >
              <h3 className="text-xs font-semibold tracking-[0.15em] uppercase text-[#171717] font-[Inter]">
                Project Info
              </h3>
              <InfoRow label="Category" value={project.category} />
              <InfoRow label="Engine" value={project.engine} />
              <InfoRow label="Status" value={project.status === "wip" ? "Work in Progress" : "Complete"} />
            </motion.div>

            {/* Technologies */}
            {project.technologies?.length > 0 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="bg-[#E8E7E1] border border-[rgba(23,23,23,0.1)] rounded-2xl p-5 flex flex-col gap-3"
              >
                <h3 className="text-xs font-semibold tracking-[0.15em] uppercase text-[#171717] font-[Inter]">
                  Technologies
                </h3>
                <div className="flex flex-wrap gap-2">
                  {project.technologies.map((t) => (
                    <span key={t} className="px-2.5 py-1 text-[11px] font-medium text-[#686868] bg-[rgba(23,23,23,0.04)] border border-[rgba(23,23,23,0.1)] rounded-md font-[Inter]">
                      {t}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Links */}
            {(project.links?.gameplay || project.links?.live || project.links?.github) && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="flex flex-col gap-2"
              >
                {project.links.gameplay && (
                  <a href={project.links.gameplay} target="_blank" rel="noopener noreferrer" className="btn btn-outline w-full">
                    <PlayIcon /> Watch Gameplay
                  </a>
                )}
                {project.links.live && (
                  <a href={project.links.live} target="_blank" rel="noopener noreferrer" className="btn btn-primary w-full">
                    Play Live ↗
                  </a>
                )}
                {project.links.github && (
                  <a href={project.links.github} target="_blank" rel="noopener noreferrer" className="btn btn-outline w-full">
                    View Source ↗
                  </a>
                )}
              </motion.div>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function Section({ title, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45 }}
      className="flex flex-col gap-4"
    >
      <div className="flex items-center gap-3">
        <h2 className="text-xs font-semibold tracking-[0.18em] uppercase text-[#171717] font-[Inter]">{title}</h2>
        <div className="flex-1 h-px bg-[rgba(23,23,23,0.1)]" />
      </div>
      {children}
    </motion.div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-xs text-[#686868] font-[Inter]">{label}</span>
      <span className="text-sm text-[#171717] font-[Inter]">{value}</span>
    </div>
  );
}

function Gallery({ images, title }) {
  // null = closed; number = index of open image
  const [lightboxIndex, setLightboxIndex] = useState(null);
  // track slide direction for the transition: +1 = going right, -1 = going left
  const directionRef = useRef(0);

  const isOpen = lightboxIndex !== null;

  const openAt = useCallback((i) => {
    directionRef.current = 0;
    setLightboxIndex(i);
  }, []);

  const close = useCallback(() => setLightboxIndex(null), []);

  const goTo = useCallback((nextIndex) => {
    setLightboxIndex((prev) => {
      directionRef.current = nextIndex > prev ? 1 : -1;
      return nextIndex;
    });
  }, []);

  const goPrev = useCallback(() => {
    setLightboxIndex((prev) => {
      directionRef.current = -1;
      return (prev - 1 + images.length) % images.length;
    });
  }, [images.length]);

  const goNext = useCallback(() => {
    setLightboxIndex((prev) => {
      directionRef.current = 1;
      return (prev + 1) % images.length;
    });
  }, [images.length]);

  // Keyboard navigation + scroll lock
  useEffect(() => {
    if (!isOpen) return;

    const saved = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKey(e) {
      if (e.key === "Escape")      close();
      if (e.key === "ArrowLeft")   goPrev();
      if (e.key === "ArrowRight")  goNext();
    }
    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = saved;
    };
  }, [isOpen, close, goPrev, goNext]);

  // Slide variants — direction drives enter/exit x offset
  const slideVariants = {
    enter: (dir) => ({ opacity: 0, x: dir >= 0 ? 60 : -60 }),
    center:       { opacity: 1, x: 0 },
    exit:  (dir) => ({ opacity: 0, x: dir >= 0 ? -60 : 60 }),
  };

  return (
    <>
      {/* ── Thumbnail grid ── */}
      <div className={`grid gap-3 ${images.length === 1 ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"}`}>
        {images.map((src, i) => (
          <button
            key={i}
            onClick={() => openAt(i)}
            aria-label={`Open ${title} screenshot ${i + 1} of ${images.length}`}
            className="group relative overflow-hidden rounded-xl cursor-zoom-in"
            style={{ height: "220px" }}
          >
            <img
              src={src}
              alt={`${title} screenshot ${i + 1}`}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              onError={(e) => { e.target.parentElement.style.background = "#E8E7E1"; }}
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center">
              <span className="opacity-0 group-hover:opacity-100 transition-opacity w-8 h-8 flex items-center justify-center rounded-full bg-[#171717]/60 border border-amber-400/30 text-amber-400">
                <ExpandIcon />
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* ── Lightbox / slideshow ── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="lightbox-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-[#F3F2ED]/95 backdrop-blur-md"
            onClick={close}
            role="dialog"
            aria-modal="true"
            aria-label={`${title} screenshots slideshow`}
          >

            {/* ── Image area (stops backdrop click) ── */}
            <div
              className="relative flex items-center justify-center w-full h-full px-16 sm:px-24"
              onClick={(e) => e.stopPropagation()}
            >
              <AnimatePresence
                mode="wait"
                custom={directionRef.current}
                initial={false}
              >
                <motion.img
                  key={lightboxIndex}
                  custom={directionRef.current}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  src={images[lightboxIndex]}
                  alt={`${title} screenshot ${lightboxIndex + 1} of ${images.length}`}
                  draggable={false}
                  className="max-w-full max-h-[82vh] object-contain rounded-xl select-none"
                />
              </AnimatePresence>
            </div>

            {/* ── Left arrow ── */}
            {images.length > 1 && (
              <button
                onClick={(e) => { e.stopPropagation(); goPrev(); }}
                aria-label="Previous screenshot"
                className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center rounded-full bg-[#FFFFFF] border border-[#DEDCD4] text-[#191919] hover:border-[#C49326] hover:text-[#C49326] shadow-[0_2px_8px_rgba(0,0,0,0.08)] transition-all duration-200 backdrop-blur-sm z-10"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" strokeWidth="2"
                  strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M15 18l-6-6 6-6" />
                </svg>
              </button>
            )}

            {/* ── Right arrow ── */}
            {images.length > 1 && (
              <button
                onClick={(e) => { e.stopPropagation(); goNext(); }}
                aria-label="Next screenshot"
                className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center rounded-full bg-[#FFFFFF] border border-[#DEDCD4] text-[#191919] hover:border-[#C49326] hover:text-[#C49326] shadow-[0_2px_8px_rgba(0,0,0,0.08)] transition-all duration-200 backdrop-blur-sm z-10"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" strokeWidth="2"
                  strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </button>
            )}

            {/* ── Close button ── */}
            <button
              onClick={(e) => { e.stopPropagation(); close(); }}
              aria-label="Close lightbox"
              className="absolute top-4 right-4 sm:top-6 sm:right-6 w-11 h-11 flex items-center justify-center rounded-full bg-[#FFFFFF] border border-[#DEDCD4] text-[#191919] hover:border-[#C49326] hover:text-[#C49326] shadow-[0_2px_8px_rgba(0,0,0,0.08)] transition-all duration-200 z-10"
            >
              <CloseIcon />
            </button>

            {/* ── Counter ── */}
            {images.length > 1 && (
              <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-3 px-4 py-2 rounded-full bg-[#FFFFFF] border border-[#DEDCD4] shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
                {/* Dot strip */}
                <div className="flex items-center gap-1.5" role="tablist" aria-label="Screenshot position">
                  {images.map((_, i) => (
                    <button
                      key={i}
                      role="tab"
                      aria-selected={i === lightboxIndex}
                      aria-label={`Go to screenshot ${i + 1}`}
                      onClick={(e) => { e.stopPropagation(); goTo(i); }}
                      className={`rounded-full transition-all duration-200 ${
                        i === lightboxIndex
                          ? "w-5 h-1.5 bg-[#B58B42]/80"
                          : "w-1.5 h-1.5 bg-[rgba(23,23,23,0.15)] hover:bg-[rgba(23,23,23,0.3)]"
                      }`}
                    />
                  ))}
                </div>
                {/* Numeric counter */}
                <span className="text-[11px] font-mono text-[#686868] tabular-nums">
                  {lightboxIndex + 1} / {images.length}
                </span>
              </div>
            )}

          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// ── AssetBreakdownSection + Slideshow ────────────────────────────────────────
// Rendered only when project.assetBreakdown.assets exists and has entries.
// Each asset: { id, name, description, software, category, render, envShot? }

function AssetBreakdownSection({ data, projectTitle }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45 }}
      className="flex flex-col gap-6"
    >
      {/* ── Section eyebrow + divider ── */}
      <div className="flex items-center gap-3">
        <h2 className="text-xs font-semibold tracking-[0.18em] uppercase text-[#171717] font-[Inter] whitespace-nowrap">
          Asset Breakdown
        </h2>
        <div className="flex-1 h-px bg-[rgba(23,23,23,0.1)]" />
      </div>

      {/* ── Section intro copy ── */}
      <div className="flex flex-col gap-1.5">
        <h3 className="text-2xl sm:text-3xl font-bold text-[#171717] font-[Space_Grotesk] leading-tight">
          {data.heading}
        </h3>
        {data.description && (
          <p className="text-sm text-[#686868] font-[Inter] leading-relaxed max-w-[60ch]">
            {data.description}
          </p>
        )}
      </div>

      {/* ── Slideshow ── */}
      <AssetBreakdownSlideshow assets={data.assets} projectTitle={projectTitle} />
    </motion.div>
  );
}

function AssetBreakdownSlideshow({ assets, projectTitle }) {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const touchStartX = useRef(null);
  const total = assets.length;

  const goTo = useCallback((next, dir) => {
    setDirection(dir);
    setCurrent(next);
  }, []);

  const goPrev = useCallback(() => {
    goTo((current - 1 + total) % total, -1);
  }, [current, total, goTo]);

  const goNext = useCallback(() => {
    goTo((current + 1) % total, 1);
  }, [current, total, goTo]);

  // Keyboard navigation
  useEffect(() => {
    if (lightboxIndex !== null) return; // lightbox handles its own keys
    function onKey(e) {
      if (e.key === "ArrowLeft")  goPrev();
      if (e.key === "ArrowRight") goNext();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goPrev, goNext, lightboxIndex]);

  // Scroll lock when lightbox open
  useEffect(() => {
    if (lightboxIndex === null) return;
    const saved = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e) {
      if (e.key === "Escape")     setLightboxIndex(null);
      if (e.key === "ArrowLeft")  setLightboxIndex((i) => (i - 1 + total) % total);
      if (e.key === "ArrowRight") setLightboxIndex((i) => (i + 1) % total);
    }
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = saved;
    };
  }, [lightboxIndex, total]);

  // Touch/swipe
  const onTouchStart = (e) => { touchStartX.current = e.touches[0].clientX; };
  const onTouchEnd   = (e) => {
    if (touchStartX.current === null) return;
    const delta = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(delta) > 40) delta > 0 ? goNext() : goPrev();
    touchStartX.current = null;
  };

  const slideVariants = {
    enter: (dir) => ({ opacity: 0, x: dir >= 0 ? 48 : -48 }),
    center:        { opacity: 1, x: 0 },
    exit:  (dir) => ({ opacity: 0, x: dir >= 0 ? -48 : 48 }),
  };

  const asset = assets[current];

  // zero-padded counter e.g. "01 / 07"
  const pad = (n) => String(n).padStart(2, "0");

  return (
    <>
      {/* ══ Main slideshow card ══ */}
      <div
        className="relative bg-[#FFFFFF] border border-[#DEDCD4] rounded-2xl overflow-hidden select-none shadow-[0_2px_12px_rgba(0,0,0,0.06)]"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {/* ── Image area — 16:9 aspect ratio, no fixed height stretching ── */}
        <div
          className="relative w-full overflow-hidden cursor-zoom-in group bg-[#F3F2ED]"
          style={{ aspectRatio: "16/9" }}
          onClick={() => setLightboxIndex(current)}
          aria-label={`View ${asset.name} full size`}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === "Enter") setLightboxIndex(current); }}
        >
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.img
              key={asset.id}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              src={asset.render}
              alt={`${asset.name}`}
              loading="lazy"
              draggable={false}
              className="absolute inset-0 w-full h-full object-contain p-3"
              onError={(e) => { e.target.style.opacity = "0"; }}
            />
          </AnimatePresence>

          {/* Zoom hint */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 w-9 h-9 flex items-center justify-center rounded-full bg-[#FFFFFF]/80 border border-[#C49326]/40 text-[#C49326]">
              <ExpandIcon />
            </span>
          </div>

          {/* Category pill — top left */}
          {asset.category && (
            <span className="absolute top-3 left-3 px-2.5 py-1 text-[10px] font-semibold tracking-wider uppercase bg-[#FFFFFF]/90 text-[#191919] border border-[#DEDCD4] rounded-md font-[Inter] backdrop-blur-sm">
              {asset.category}
            </span>
          )}

          {/* Counter — top right */}
          <span className="absolute top-3 right-3 px-2.5 py-1 text-[10px] font-mono text-[#686868] bg-[#FFFFFF]/90 border border-[#DEDCD4] rounded-full backdrop-blur-sm tabular-nums">
            {pad(current + 1)} / {pad(total)}
          </span>
        </div>

        {/* ── Info bar below image ── */}
        <div className="px-5 py-4 flex flex-col gap-1 border-t border-[#DEDCD4]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={asset.id + "-info"}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="flex items-start justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#191919] font-[Space_Grotesk] leading-snug">
                  {asset.name}
                </p>
                <p className="text-xs text-[#686868] font-[Inter] leading-relaxed mt-1 max-w-[56ch]">
                  {asset.description}
                </p>
              </div>
              <span className="flex-shrink-0 text-[10px] px-2 py-0.5 rounded border border-[#DEDCD4] text-[#686868] font-[Inter] whitespace-nowrap mt-0.5">
                {asset.software}
              </span>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* ── Prev / Next arrows — centred on image area ── */}
        {total > 1 && (
          <>
            <button
              onClick={goPrev}
              aria-label="Previous asset"
              className="absolute left-2 top-[calc(50%-30px)] -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-full bg-[#FFFFFF] border border-[#DEDCD4] text-[#191919] hover:border-[#C49326] hover:text-[#C49326] shadow-[0_2px_8px_rgba(0,0,0,0.08)] transition-all duration-200 z-10"
              style={{ top: "calc((100% - 60px) / 2 * 9/16)" }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
            </button>
            <button
              onClick={goNext}
              aria-label="Next asset"
              className="absolute right-2 w-9 h-9 flex items-center justify-center rounded-full bg-[#FFFFFF] border border-[#DEDCD4] text-[#191919] hover:border-[#C49326] hover:text-[#C49326] shadow-[0_2px_8px_rgba(0,0,0,0.08)] transition-all duration-200 z-10"
              style={{ top: "calc((100% - 60px) / 2 * 9/16)" }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6" /></svg>
            </button>
          </>
        )}
      </div>

      {/* ══ Thumbnail strip ══ */}
      {total > 1 && (
        <div
          className="flex gap-2 overflow-x-auto pb-1 scrollbar-none"
          role="tablist"
          aria-label="Asset navigation thumbnails"
        >
          {assets.map((a, i) => (
            <button
              key={a.id}
              role="tab"
              aria-selected={i === current}
              aria-label={`Go to ${a.name}`}
              onClick={() => goTo(i, i > current ? 1 : -1)}
              className={`relative flex-shrink-0 rounded-xl overflow-hidden transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49326]/60 ${
                i === current
                  ? "ring-2 ring-[#C49326]/70 opacity-100"
                  : "ring-1 ring-[rgba(23,23,23,0.1)] opacity-55 hover:opacity-85 hover:ring-[rgba(23,23,23,0.2)]"
              }`}
              style={{ width: "72px", height: "52px" }}
            >
              <img
                src={a.render}
                alt={a.name}
                loading="lazy"
                className="w-full h-full object-contain bg-[#E8E7E1]"
              />
            </button>
          ))}
        </div>
      )}

      {/* ══ Dot pagination ══ */}
      {total > 1 && (
        <div className="flex items-center justify-center gap-2" role="tablist" aria-label="Asset pagination">
          {assets.map((_, i) => (
            <button
              key={i}
              role="tab"
              aria-selected={i === current}
              aria-label={`Asset ${i + 1}`}
              onClick={() => goTo(i, i > current ? 1 : -1)}
              className={`rounded-full transition-all duration-200 ${
                i === current
                  ? "w-6 h-1.5 bg-[#B58B42]"
                  : "w-1.5 h-1.5 bg-[rgba(23,23,23,0.15)] hover:bg-[rgba(23,23,23,0.35)]"
              }`}
            />
          ))}
        </div>
      )}

      {/* ══ Lightbox ══ */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div
            key="asset-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-[#F3F2ED]/95 backdrop-blur-md"
            onClick={() => setLightboxIndex(null)}
            role="dialog"
            aria-modal="true"
            aria-label={`${assets[lightboxIndex].name} full view`}
          >
            {/* image wrapper — stops backdrop click */}
            <div
              className="relative flex items-center justify-center w-full h-full px-14 sm:px-20"
              onClick={(e) => e.stopPropagation()}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.img
                  key={"lb-" + lightboxIndex}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.22 }}
                  src={assets[lightboxIndex].render}
                  alt={assets[lightboxIndex].name}
                  draggable={false}
                  className="max-w-full max-h-[84vh] object-contain rounded-xl select-none"
                />
              </AnimatePresence>

              {/* Asset name overlay */}
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-[#FFFFFF] border border-[#DEDCD4] shadow-[0_2px_8px_rgba(0,0,0,0.08)] flex items-center gap-3">
                <span className="text-xs font-semibold text-[#191919] font-[Space_Grotesk]">
                  {assets[lightboxIndex].name}
                </span>
                <span className="text-[11px] font-mono text-[#686868] tabular-nums">
                  {pad(lightboxIndex + 1)} / {pad(total)}
                </span>
              </div>
            </div>

            {/* Prev */}
            {total > 1 && (
              <button
                onClick={(e) => { e.stopPropagation(); setLightboxIndex((i) => (i - 1 + total) % total); }}
                aria-label="Previous asset"
                className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center rounded-full bg-[#FFFFFF] border border-[#DEDCD4] text-[#191919] hover:border-[#C49326] hover:text-[#C49326] shadow-[0_2px_8px_rgba(0,0,0,0.08)] transition-all duration-200 backdrop-blur-sm z-10"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
              </button>
            )}

            {/* Next */}
            {total > 1 && (
              <button
                onClick={(e) => { e.stopPropagation(); setLightboxIndex((i) => (i + 1) % total); }}
                aria-label="Next asset"
                className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center rounded-full bg-[#FFFFFF] border border-[#DEDCD4] text-[#191919] hover:border-[#C49326] hover:text-[#C49326] shadow-[0_2px_8px_rgba(0,0,0,0.08)] transition-all duration-200 backdrop-blur-sm z-10"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6" /></svg>
              </button>
            )}

            {/* Close */}
            <button
              onClick={(e) => { e.stopPropagation(); setLightboxIndex(null); }}
              aria-label="Close"
              className="absolute top-4 right-4 sm:top-6 sm:right-6 w-11 h-11 flex items-center justify-center rounded-full bg-[#FFFFFF] border border-[#DEDCD4] text-[#191919] hover:border-[#C49326] hover:text-[#C49326] shadow-[0_2px_8px_rgba(0,0,0,0.08)] transition-all duration-200 z-10"
            >
              <CloseIcon />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// ── MediaCarousel ─────────────────────────────────────────────────────────────
// Combines a YouTube video (item 0) + image screenshots into one carousel.
// Used when project.mediaCarousel exists; reusable by any future project.

function MediaCarousel({ videoId, images, title }) {
  // Build a flat list of items: [{type:'video'}, {type:'image', src}, ...]
  const items = [
    { type: "video", id: "carousel-video" },
    ...images.map((src, i) => ({ type: "image", id: `carousel-img-${i}`, src })),
  ];
  const total = items.length;

  const [current, setCurrent] = useState(0);
  const directionRef = useRef(0);
  const [videoActive, setVideoActive] = useState(false); // iframe mounted for video item
  const [lightboxIndex, setLightboxIndex] = useState(null); // only for image items
  const touchStartX = useRef(null);

  // When we leave the video slide, reset the iframe so it stops playing
  const prevCurrent = useRef(current);
  useEffect(() => {
    if (prevCurrent.current === 0 && current !== 0) {
      setVideoActive(false);
    }
    prevCurrent.current = current;
  }, [current]);

  const goTo = useCallback((next, dir) => {
    directionRef.current = dir;
    setCurrent(next);
  }, []);

  const goPrev = useCallback(() => {
    const next = (current - 1 + total) % total;
    goTo(next, -1);
  }, [current, total, goTo]);

  const goNext = useCallback(() => {
    const next = (current + 1) % total;
    goTo(next, 1);
  }, [current, total, goTo]);

  // Keyboard — only when no lightbox open and active item is not the video
  useEffect(() => {
    if (lightboxIndex !== null) return;
    function onKey(e) {
      if (e.key === "ArrowLeft")  goPrev();
      if (e.key === "ArrowRight") goNext();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goPrev, goNext, lightboxIndex]);

  // Scroll lock + keyboard when lightbox open
  useEffect(() => {
    if (lightboxIndex === null) return;
    const saved = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e) {
      if (e.key === "Escape") { setLightboxIndex(null); return; }
      // navigate through images only (skip video at index 0)
      if (e.key === "ArrowLeft") {
        setLightboxIndex((i) => { const next = i - 1; return next < 0 ? images.length - 1 : next; });
      }
      if (e.key === "ArrowRight") {
        setLightboxIndex((i) => (i + 1) % images.length);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = saved; };
  }, [lightboxIndex, images.length]);

  // Touch / swipe
  const onTouchStart = (e) => { touchStartX.current = e.touches[0].clientX; };
  const onTouchEnd   = (e) => {
    if (touchStartX.current === null) return;
    const delta = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(delta) > 44) delta > 0 ? goNext() : goPrev();
    touchStartX.current = null;
  };

  const slideVariants = {
    enter:  (dir) => ({ opacity: 0, x: dir >= 0 ?  56 : -56 }),
    center:          { opacity: 1, x: 0 },
    exit:   (dir) => ({ opacity: 0, x: dir >= 0 ? -56 :  56 }),
  };

  const item = items[current];
  const ytPoster = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

  // For the thumbnail strip, images only (video gets a special play icon tile)
  const pad = (n) => String(n + 1).padStart(2, "0");

  return (
    <>
      <div
        className="relative bg-[#F3F2ED] border border-[#DEDCD4] rounded-2xl overflow-hidden select-none"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {/* ── Main display area ── */}
        <div className="relative overflow-hidden" style={{ aspectRatio: "16/9" }}>
          <AnimatePresence mode="wait" custom={directionRef.current} initial={false}>
            {item.type === "video" ? (
              <motion.div
                key="carousel-video"
                custom={directionRef.current}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 bg-[#F3F2ED]"
              >
                {videoActive ? (
                  <iframe
                    src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`}
                    title={`${title} gameplay video`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="absolute inset-0 w-full h-full border-0"
                  />
                ) : (
                  <button
                    onClick={() => setVideoActive(true)}
                    className="group absolute inset-0 w-full h-full"
                    aria-label={`Play ${title} gameplay video`}
                  >
                    <img
                      src={ytPoster}
                      alt={`${title} video thumbnail`}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/35 group-hover:bg-black/50 transition-colors flex items-center justify-center">
                      <span className="w-16 h-16 flex items-center justify-center rounded-full bg-[#191919]/90 group-hover:bg-[#191919] transition-colors shadow-xl">
                        <PlayIcon color="#F3F2ED" />
                      </span>
                    </div>
                    {/* Video label */}
                    <span className="absolute bottom-4 left-4 px-3 py-1 text-[10px] font-semibold tracking-wider uppercase bg-[#171717]/70 text-amber-400/80 border border-amber-400/20 rounded-md font-[Inter] backdrop-blur-sm">
                      Gameplay Video
                    </span>
                  </button>
                )}
              </motion.div>
            ) : (
              <motion.div
                key={item.id}
                custom={directionRef.current}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 cursor-zoom-in group"
                onClick={() => setLightboxIndex(current - 1)} // -1 because video is index 0
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === "Enter") setLightboxIndex(current - 1); }}
                aria-label={`View screenshot ${current} of ${images.length} full size`}
              >
                <img
                  src={item.src}
                  alt={`${title} screenshot ${current}`}
                  loading="lazy"
                  draggable={false}
                  className="absolute inset-0 w-full h-full object-cover"
                  onError={(e) => { e.target.style.opacity = "0"; }}
                />
                {/* Hover zoom hint */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/18 transition-colors flex items-center justify-center pointer-events-none">
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity w-9 h-9 flex items-center justify-center rounded-full bg-[#171717]/60 border border-amber-400/30 text-amber-400">
                    <ExpandIcon />
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Counter — top right */}
          <span className="absolute top-3 right-3 px-3 py-1 text-[11px] font-mono text-[#686868] bg-[#F2F1EC]/80 border border-[rgba(23,23,23,0.1)] rounded-full backdrop-blur-sm tabular-nums z-10 pointer-events-none">
            {current + 1} / {total}
          </span>
        </div>

        {/* ── Prev arrow ── */}
        <button
          onClick={goPrev}
          aria-label="Previous item"
          className="absolute left-3 top-[calc(50%-32px)] -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full bg-[#171717]/85 border border-amber-400/25 text-amber-400 hover:bg-[#E8E7E1] hover:border-amber-400/55 transition-all duration-200 backdrop-blur-sm z-10"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>
        </button>

        {/* ── Next arrow ── */}
        <button
          onClick={goNext}
          aria-label="Next item"
          className="absolute right-3 top-[calc(50%-32px)] -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full bg-[#171717]/85 border border-amber-400/25 text-amber-400 hover:bg-[#E8E7E1] hover:border-amber-400/55 transition-all duration-200 backdrop-blur-sm z-10"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>
        </button>
      </div>

      {/* ── Thumbnail strip ── */}
      <div
        className="flex gap-2 overflow-x-auto pb-1"
        style={{ scrollbarWidth: "none" }}
        role="tablist"
        aria-label="Carousel navigation"
      >
        {items.map((it, i) => (
          <button
            key={it.id}
            role="tab"
            aria-selected={i === current}
            aria-label={it.type === "video" ? "Gameplay video" : `Screenshot ${i}`}
            onClick={() => goTo(i, i > current ? 1 : -1)}
            className={`relative flex-shrink-0 rounded-xl overflow-hidden transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/60 ${
              i === current
                ? "ring-2 ring-amber-400/70 opacity-100"
                : "ring-1 ring-[rgba(225,220,201,0.08)] opacity-45 hover:opacity-75 hover:ring-[rgba(225,220,201,0.2)]"
            }`}
            style={{ width: "80px", height: "52px", flexShrink: 0 }}
          >
            {it.type === "video" ? (
              <>
                <img src={ytPoster} alt="Video thumbnail" className="w-full h-full object-cover bg-[#F3F2ED]" />
                {/* Play icon overlay on video thumb */}
                <div className="absolute inset-0 flex items-center justify-center bg-[#171717]/30">
                  <span className="w-6 h-6 flex items-center justify-center rounded-full bg-[#191919]/80">
                    <PlayIcon color="#F3F2ED" />
                  </span>
                </div>
              </>
            ) : (
              <img src={it.src} alt={`Screenshot ${i}`} loading="lazy" className="w-full h-full object-cover bg-[#F3F2ED]" />
            )}
          </button>
        ))}
      </div>

      {/* ── Dot pagination ── */}
      <div className="flex items-center justify-center gap-2" role="tablist" aria-label="Carousel position">
        {items.map((_, i) => (
          <button
            key={i}
            role="tab"
            aria-selected={i === current}
            aria-label={`Item ${i + 1}`}
            onClick={() => goTo(i, i > current ? 1 : -1)}
            className={`rounded-full transition-all duration-200 ${
              i === current
                ? "w-6 h-1.5 bg-[#B58B42]"
                : "w-1.5 h-1.5 bg-[rgba(23,23,23,0.15)] hover:bg-[rgba(23,23,23,0.35)]"
            }`}
          />
        ))}
      </div>

      {/* ── Image lightbox (images only, video excluded) ── */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div
            key="mc-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-[#F3F2ED]/95 backdrop-blur-md"
            onClick={() => setLightboxIndex(null)}
            role="dialog"
            aria-modal="true"
            aria-label={`${title} screenshot full view`}
          >
            <div
              className="relative flex items-center justify-center w-full h-full px-14 sm:px-20"
              onClick={(e) => e.stopPropagation()}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.img
                  key={"lb-" + lightboxIndex}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  src={images[lightboxIndex]}
                  alt={`${title} screenshot ${lightboxIndex + 1}`}
                  draggable={false}
                  className="max-w-full max-h-[84vh] object-contain rounded-xl select-none"
                />
              </AnimatePresence>

              {/* Counter */}
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-[#FFFFFF] border border-[#DEDCD4] shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
                <span className="text-[11px] font-mono text-[#191919] tabular-nums">
                  {pad(lightboxIndex)} / {pad(images.length - 1)}
                </span>
              </div>
            </div>

            {/* Prev */}
            {images.length > 1 && (
              <button
                onClick={(e) => { e.stopPropagation(); setLightboxIndex((i) => i <= 0 ? images.length - 1 : i - 1); }}
                aria-label="Previous screenshot"
                className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center rounded-full bg-[#FFFFFF] border border-[#DEDCD4] text-[#191919] hover:border-[#C49326] hover:text-[#C49326] shadow-[0_2px_8px_rgba(0,0,0,0.08)] transition-all duration-200 backdrop-blur-sm z-10"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>
              </button>
            )}

            {/* Next */}
            {images.length > 1 && (
              <button
                onClick={(e) => { e.stopPropagation(); setLightboxIndex((i) => (i + 1) % images.length); }}
                aria-label="Next screenshot"
                className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center rounded-full bg-[#FFFFFF] border border-[#DEDCD4] text-[#191919] hover:border-[#C49326] hover:text-[#C49326] shadow-[0_2px_8px_rgba(0,0,0,0.08)] transition-all duration-200 backdrop-blur-sm z-10"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>
              </button>
            )}

            {/* Close */}
            <button
              onClick={(e) => { e.stopPropagation(); setLightboxIndex(null); }}
              aria-label="Close lightbox"
              className="absolute top-4 right-4 sm:top-6 sm:right-6 w-11 h-11 flex items-center justify-center rounded-full bg-[#FFFFFF] border border-[#DEDCD4] text-[#191919] hover:border-[#C49326] hover:text-[#C49326] shadow-[0_2px_8px_rgba(0,0,0,0.08)] transition-all duration-200 z-10"
            >
              <CloseIcon />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function YoutubeEmbed({ youtubeId, title }) {
  const [active, setActive] = useState(false);
  const ytPoster = `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`;

  return (
    <div className="relative overflow-hidden rounded-xl aspect-video bg-[#E8E7E1]">
      {active ? (
        <iframe
          src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 w-full h-full border-0"
        />
      ) : (
        <button onClick={() => setActive(true)} className="group absolute inset-0 w-full h-full" aria-label={`Play ${title} video`}>
          <img src={ytPoster} alt={`${title} video thumbnail`} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/30 group-hover:bg-black/50 transition-colors flex items-center justify-center">
            <span className="w-16 h-16 flex items-center justify-center rounded-full bg-[#191919]/90 group-hover:bg-[#191919] transition-colors shadow-lg">
              <PlayIcon color="#F3F2ED" />
            </span>
          </div>
        </button>
      )}
    </div>
  );
}

const BreakdownPanel = memo(function BreakdownPanel({ breakdown }) {
  const [openItem, setOpenItem] = useState(null);
  const handleToggle = useCallback((id) => setOpenItem((prev) => (prev === id ? null : id)), []);

  return (
    <div className="flex flex-col gap-2">
      {breakdown.map((item, i) => (
        <BreakdownItem key={item.id} item={item} index={i} isOpen={openItem === item.id} onToggle={handleToggle} />
      ))}
    </div>
  );
});

const BreakdownItem = memo(function BreakdownItem({ item, index, isOpen, onToggle }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
      className={`border rounded-xl overflow-hidden transition-colors duration-200 ${
        isOpen ? "border-[#C49326]/30 bg-[#FFFFFF]" : "border-[#DEDCD4] bg-[#FFFFFF] hover:border-[rgba(23,23,23,0.18)]"
      }`}
    >
      <button
        onClick={() => onToggle(item.id)}
        aria-expanded={isOpen}
        className="w-full flex items-center gap-3 px-4 py-3 text-left cursor-pointer group"
      >
        <span className={`flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center border transition-colors duration-200 ${
          isOpen ? "bg-[#FFFFFF] border-[#C49326]/30 text-[#C49326]" : "bg-[#F3F2ED] border-[#DEDCD4] text-[#77736B] group-hover:text-[#C49326]"
        }`}>
          {getBreakdownIcon(item.icon)}
        </span>
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-semibold font-[Space_Grotesk] transition-colors ${isOpen ? "text-[#191919]" : "text-[#77736B]"}`}>{item.label}</p>
          {!isOpen && <p className="text-xs text-[#686868] font-[Inter] truncate mt-0.5">{item.summary}</p>}
        </div>
        <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }} className={`flex-shrink-0 ${isOpen ? "text-[#77736B]" : "text-[#DEDCD4]"}`} aria-hidden="true">
          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 pt-0">
              <div className="w-full h-px bg-[rgba(23,23,23,0.07)] mb-3" />
              <p className="text-sm text-[#686868] font-[Inter] leading-relaxed">{item.details}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
});

function PlayIcon({ color = "currentColor" }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill={color} stroke="none" aria-hidden="true">
      <polygon points="5 3 19 12 5 21 5 3" />
    </svg>
  );
}

function ExpandIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}
