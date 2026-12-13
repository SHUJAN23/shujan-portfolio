import { useState, useMemo, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Container from "../components/layout/Container";
import projectsData from "../data/projects.json";

// ── Category definitions ──────────────────────────────────────────────────────

const CATEGORIES = [
  {
    id: "Environment Art",
    title: "Environment Art",
    index: "01",
    subtitle: "Landscapes · Architecture · Foliage",
    // collage images are derived dynamically from projectsData thumbnails — see EnvCollage
  },
  {
    id: "Game Development",
    title: "Games Created",
    index: "02",
    subtitle: "",
    // 4 equal thumbnails in a horizontal strip
    strip: [
      "/assets/images/models/ScrapWars.png",
      "/assets/images/models/HellDrive.png",
      "/assets/images/models/Abb1.png",
      "/assets/images/models/COC.png",
    ],
  },
];

// ── Project-card animation ─────────────────────────────────────────────────────

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] },
  }),
};

// ── Page ──────────────────────────────────────────────────────────────────────

export default function Projects() {
  const location = useLocation();
  const [selectedCategory, setSelectedCategory] = useState(null);

  // When navigating back from a project detail page, the category is passed
  // as router state so we restore the selection automatically.
  useEffect(() => {
    const incoming = location.state?.category;
    if (incoming) {
      setSelectedCategory(incoming);
      // Clear the state so a manual refresh doesn't re-apply it
      window.history.replaceState({}, "");
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const filtered = useMemo(
    () =>
      selectedCategory
        ? projectsData.filter((p) => p.category === selectedCategory)
        : [],
    [selectedCategory]
  );

  const otherCategory = CATEGORIES.find((c) => c.id !== selectedCategory);

  return (
    <div className="min-h-screen pb-24">
      <Container>

        {/* ── Page header ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="pt-12 pb-10 border-b border-[rgba(23,23,23,0.08)]"
        >
          <span className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#686868] font-[Inter]">
            Projects
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold text-[#171717] font-[Space_Grotesk] mt-2 leading-tight">
            Projects &amp; Creative Work
          </h1>
          <p className="text-base text-[#686868] font-[Inter] mt-3 max-w-[52ch] leading-[1.75]">
            A collection of my environment art, 3D assets and game development work.
          </p>
        </motion.div>

        {/* ── Category cards ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="grid grid-cols-1 sm:grid-cols-2 gap-5 py-8"
        >
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            const count = projectsData.filter((p) => p.category === cat.id).length;
            return (
              <CategoryCard
                key={cat.id}
                cat={cat}
                isActive={isActive}
                count={count}
                onClick={() =>
                  setSelectedCategory((prev) => (prev === cat.id ? null : cat.id))
                }
              />
            );
          })}
        </motion.div>

        {/* ── Selected category section ── */}
        <AnimatePresence mode="wait">
          {selectedCategory && (
            <motion.div
              key={selectedCategory}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Section header row */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[rgba(23,23,23,0.08)]">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono text-amber-400/70">
                    {CATEGORIES.find((c) => c.id === selectedCategory)?.index}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#171717] font-[Space_Grotesk]">
                    {CATEGORIES.find((c) => c.id === selectedCategory)?.title ?? selectedCategory}
                  </h2>
                  <span className="text-sm text-[#686868] font-[Inter]">
                    {filtered.length} {filtered.length === 1 ? "project" : "projects"}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  {otherCategory && (
                    <button
                      onClick={() => setSelectedCategory(otherCategory.id)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium font-[Inter] border border-[rgba(23,23,23,0.15)] text-[#686868] hover:border-[rgba(23,23,23,0.35)] hover:text-[#171717] transition-all duration-200 cursor-pointer"
                    >
                      View {otherCategory.title}
                      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13"
                        viewBox="0 0 24 24" fill="none" stroke="currentColor"
                        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                        aria-hidden="true">
                        <path d="M5 12h14M12 5l7 7-7 7" />
                      </svg>
                    </button>
                  )}
                  <button
                    onClick={() => setSelectedCategory(null)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium font-[Inter] text-[#686868] hover:text-[#171717] transition-colors duration-200 cursor-pointer"
                    aria-label="Deselect category"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12"
                      viewBox="0 0 24 24" fill="none" stroke="currentColor"
                      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                      aria-hidden="true">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                    Clear
                  </button>
                </div>
              </div>

              {/* Project grid */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25, delay: 0.1 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-8"
              >
                {filtered.map((project, i) => (
                  <ProjectCard key={project.id} project={project} index={i} />
                ))}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Landing prompt ── */}
        <AnimatePresence>
          {!selectedCategory && (
            <motion.p
              key="prompt"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, delay: 0.25 }}
              className="text-center text-sm text-[#686868] font-[Inter] pb-10 mt-2"
            >
              Select a category above to explore projects.
            </motion.p>
          )}
        </AnimatePresence>

      </Container>
    </div>
  );
}

// ── CategoryCard ──────────────────────────────────────────────────────────────

function CategoryCard({ cat, isActive, count, onClick }) {
  const isEnv = cat.id === "Environment Art";

  // Dynamically pull the first 3 Environment Art project thumbnails.
  // This always reflects the actual project data — no hardcoded paths.
  const envThumbnails = useMemo(() => {
    return projectsData
      .filter((p) => p.category === "Environment Art" && p.thumbnail)
      .slice(0, 3)
      .map((p) => p.thumbnail);
  }, []);

  return (
    <motion.button
      onClick={onClick}
      whileHover="hover"
      initial="rest"
      animate="rest"
      aria-pressed={isActive}
      className={`group relative text-left w-full rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-[#B58B42]/60 bg-[#E8E7E1] flex flex-col ${
        isActive
          ? "ring-2 ring-[#B58B42]/60 shadow-[0_0_40px_rgba(181,139,66,0.1)]"
          : "ring-1 ring-[rgba(23,23,23,0.1)] hover:ring-[rgba(23,23,23,0.22)]"
      }`}
    >
      {/* ── Image area — fixed 240 px on both cards ── */}
      <div className="relative w-full overflow-hidden shrink-0" style={{ height: "240px" }}>
        {isEnv ? (
          <EnvCollage images={envThumbnails} isActive={isActive} />
        ) : (
          <GameStrip images={cat.strip} isActive={isActive} />
        )}
      </div>

      {/* ── Footer — identical height and padding on both cards ── */}
      <div
        className={`flex items-center justify-between gap-3 px-5 py-[14px] border-t shrink-0 transition-colors duration-300 ${
          isActive
            ? "border-[rgba(181,139,66,0.2)] bg-[#F2F1EC]"
            : "border-[rgba(23,23,23,0.08)] bg-[#E8E7E1] group-hover:bg-[#F2F1EC]"
        }`}
      >
        {/* Left: index / title / subtitle */}
        <div className="flex flex-col gap-[3px] min-w-0">
          <div className="flex items-center gap-[7px]">
            <span
              className={`text-[10px] font-mono font-semibold shrink-0 transition-colors duration-200 ${
                isActive ? "text-[#B58B42]" : "text-[#686868] group-hover:text-[#B58B42]/70"
              }`}
            >
              {cat.index}
            </span>
            <span className="text-[10px] text-[#686868] font-[Inter] shrink-0">/</span>
            <h3 className="text-[13px] font-bold text-[#171717] font-[Space_Grotesk] leading-none truncate">
              {cat.title}
            </h3>
          </div>
          <p className="text-[11px] text-[#686868] font-[Inter] group-hover:text-[#171717] transition-colors duration-200 truncate pl-[calc(10px+7px+9px)]">
            {cat.subtitle}
          </p>
        </div>

        {/* Right: count badge + arrow */}
        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`text-[9px] font-semibold tracking-[0.1em] uppercase px-2.5 py-[5px] rounded-full border font-[Inter] transition-all duration-200 ${
              isActive
                ? "border-[#B58B42]/28 text-[#B58B42] bg-[#B58B42]/5"
                : "border-[rgba(23,23,23,0.1)] text-[#686868] group-hover:border-[rgba(23,23,23,0.2)] group-hover:text-[#171717]"
            }`}
          >
            {count} {count === 1 ? "project" : "projects"}
          </span>

          <motion.div
            variants={{ rest: { x: 0 }, hover: { x: 2 } }}
            transition={{ duration: 0.2 }}
            className={`w-[30px] h-[30px] flex items-center justify-center rounded-full border shrink-0 transition-all duration-300 ${
              isActive
                ? "bg-[#B58B42]/12 border-[#B58B42]/35 text-[#B58B42]"
                : "bg-[rgba(23,23,23,0.04)] border-[rgba(23,23,23,0.1)] text-[#686868] group-hover:border-[rgba(23,23,23,0.32)] group-hover:text-[#171717]"
            }`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg" width="12" height="12"
              viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </motion.div>
        </div>
      </div>

      {/* Active amber left accent bar */}
      <div
        className={`absolute left-0 top-0 bottom-0 w-[3px] rounded-l-2xl pointer-events-none transition-opacity duration-300 ${
          isActive ? "opacity-100" : "opacity-0"
        }`}
        style={{ background: "linear-gradient(to bottom, #B58B4280, #96722060)" }}
      />
    </motion.button>
  );
}

// ── Environment Art: 1 large left + 2 stacked right ──────────────────────────
// Fills its parent exactly — parent is 240 px tall.
// Images have sharp edges; the outer card's overflow:hidden + border-radius
// clips the corners into a unified mosaic composition.

function EnvCollage({ images, isActive }) {
  const [large, topRight, bottomRight] = images;
  if (!large) return <div className="absolute inset-0 bg-[#E8E7E1]" />;
  return (
    <div className="absolute inset-0 flex gap-[3px] bg-[#E8E7E1]">
      {/* Large left — takes ~60 % width, no padding, no rounded corners */}
      <div className="relative overflow-hidden" style={{ flex: "1.65" }}>
        <motion.img
          src={large}
          alt=""
          aria-hidden="true"
          loading="eager"
          variants={{ rest: { scale: 1 }, hover: { scale: 1.05 } }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className={`w-full h-full object-cover object-center transition-[filter] duration-300 ${
            isActive ? "brightness-[0.95]" : "brightness-[0.72] group-hover:brightness-[0.90]"
          }`}
        />
      </div>

      {/* Two stacked right — takes ~40 % width, no rounded corners */}
      <div className="flex flex-col gap-[3px]" style={{ flex: "1" }}>
        {[topRight, bottomRight].filter(Boolean).map((src, i) => (
          <div key={i} className="relative overflow-hidden" style={{ flex: 1 }}>
            <motion.img
              src={src}
              alt=""
              aria-hidden="true"
              loading="eager"
              variants={{ rest: { scale: 1 }, hover: { scale: 1.06 } }}
              transition={{ duration: 0.5, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] }}
              className={`w-full h-full object-cover object-center transition-[filter] duration-300 ${
                isActive ? "brightness-[0.90]" : "brightness-[0.68] group-hover:brightness-[0.86]"
              }`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Games: 4 equal thumbnails in a horizontal strip ───────────────────────────
// Fills its parent exactly — parent is 240 px tall.
// No padding, no rounded corners on individual images.

function GameStrip({ images, isActive }) {
  return (
    <div className="absolute inset-0 flex gap-[3px] bg-[#E8E7E1]">
      {images.map((src, i) => (
        <div key={i} className="relative flex-1 overflow-hidden min-w-0">
          <motion.img
            src={src}
            alt=""
            aria-hidden="true"
            loading="eager"
            variants={{ rest: { scale: 1 }, hover: { scale: 1.06 } }}
            transition={{ duration: 0.5, delay: i * 0.03, ease: [0.22, 1, 0.36, 1] }}
            className={`w-full h-full object-cover object-center transition-[filter] duration-300 ${
              isActive ? "brightness-[0.95]" : "brightness-[0.68] group-hover:brightness-[0.90]"
            }`}
          />
        </div>
      ))}
    </div>
  );
}

// ── ProjectCard ───────────────────────────────────────────────────────────────

function ProjectCard({ project, index }) {
  return (
    <motion.div
      custom={index}
      variants={cardVariants}
      initial="hidden"
      animate="visible"
    >
      <Link
        to={`/games/${project.id}`}
        aria-label={`View ${project.title} project`}
        className="group block bg-[#E8E7E1] border border-[rgba(23,23,23,0.1)] rounded-2xl overflow-hidden hover:border-[rgba(23,23,23,0.22)] hover:-translate-y-1 hover:shadow-[0_20px_60px_rgba(0,0,0,0.12)] transition-all duration-300"
      >
        {/* Thumbnail */}
        <div className="relative overflow-hidden bg-[#D6D4CD]" style={{ height: "200px" }}>
          {project.thumbnail ? (
            <img
              src={project.thumbnail}
              alt={`${project.title} screenshot`}
              loading="eager"
              decoding="sync"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-3xl font-bold text-[rgba(23,23,23,0.1)] font-[Space_Grotesk]">
                {project.title.slice(0, 2).toUpperCase()}
              </span>
            </div>
          )}

          {/* Category badge */}
          <span className="absolute top-3 left-3 px-2.5 py-1 text-[10px] font-semibold tracking-wider uppercase bg-[#F2F1EC]/90 text-[#171717] border border-[rgba(23,23,23,0.15)] rounded-md font-[Inter] backdrop-blur-sm">
            {CATEGORIES.find((c) => c.id === project.category)?.title ?? project.category}
          </span>

          {/* WIP badge */}
          {project.status === "wip" && (
            <span className="absolute top-3 right-3 px-2.5 py-1 text-[10px] font-semibold bg-amber-500/20 text-amber-400/80 border border-amber-500/20 rounded-md font-[Inter] backdrop-blur-sm">
              WIP
            </span>
          )}

          {/* Arrow on hover */}
          <div className="absolute bottom-3 right-3 w-8 h-8 flex items-center justify-center rounded-full bg-[#F2F1EC]/90 border border-[rgba(23,23,23,0.15)] text-[#171717] opacity-0 group-hover:opacity-100 transition-opacity duration-300 backdrop-blur-sm">
            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13"
              viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
              aria-hidden="true">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </div>
        </div>

        {/* Content */}
        <div className="p-5">
          <h3 className="text-base font-bold text-[#171717] font-[Space_Grotesk] leading-snug group-hover:text-[#B58B42] transition-colors">
            {project.title}
          </h3>
          <p className="text-xs text-[#686868] font-[Inter] mt-1">
            {project.engine}
          </p>
        </div>
      </Link>
    </motion.div>
  );
}
