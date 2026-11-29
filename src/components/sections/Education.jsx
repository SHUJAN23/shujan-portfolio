import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import SectionTitle from "../common/SectionTitle";
import Container from "../layout/Container";

// ── Data ──────────────────────────────────────────────────────────────────────

const education = [
  {
    id: "mca",
    degree: "Master of Computer Applications (MCA)",
    institution: "NMAMIT Nitte College",
    period: "2024 — Present",
  },
  {
    id: "bca",
    degree: "Bachelor of Computer Applications (BCA)",
    institution: "SDM College, Mangalore",
    period: "2021 — 2024",
  },
];

const certifications = [
  {
    id: "cert-0",
    title: "Unreal Engine 5 — Open World Landscapes",
    issuer: "Udemy",
    file: "/assets/images/certificates/Certifacate for competing Unreal Engine 5 - Open World Landscapes.pdf",
    type: "pdf",
  },
  {
    id: "cert-1",
    title: "Low Poly Character Modeling and Animation in Blender Certificate",
    issuer: "Udemy",
    file: "/assets/images/certificates/CharacterRigging.pdf",
    type: "pdf",
  },
  {
    id: "cert-2",
    title: "Unity 3D Game Development Internship Certificate",
    issuer: "Abhima Technologies",
    file: "/assets/images/certificates/Internship Certificate - Shujan.pdf",
    type: "pdf",
  },
  {
    id: "cert-3",
    title: "C# Unity 3D Mobile Car Racing Game Development",
    issuer: "Udemy",
    file: "/assets/images/certificates/Unity 3d Car Racing Game.pdf",
    type: "pdf",
  },
  {
    id: "cert-4",
    title: "Game Development for Beginners: 3D Car Game in Unity",
    issuer: "Udemy",
    file: "/assets/images/certificates/Unity 3d Car game.pdf",
    type: "pdf",
  },
];

// ── Animation ─────────────────────────────────────────────────────────────────

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] },
  }),
};

// ── Main component ────────────────────────────────────────────────────────────

export default function Education() {
  const [activeCert, setActiveCert] = useState(null);

  return (
    <>
      <section
        id="education"
        aria-labelledby="education-heading"
        className="border-t border-[rgba(225,220,201,0.08)] pt-8 pb-8 lg:pt-10 lg:pb-10 bg-[#000000]"
      >
        <Container>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5 }}
            className="mb-8 lg:mb-10"
          >
            <SectionTitle
              label="Background"
              title="Education & Certifications"
              subtitle="Academic foundations and professional courses that shaped my craft."
            />
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10">

            {/* ── Education timeline ── */}
            <div>
              <ColumnHeading icon={<GraduationIcon />} label="Education" />
              <div className="mt-6 flex flex-col gap-6">
                {education.map((item, i) => (
                  <motion.div
                    key={item.id}
                    custom={i}
                    variants={fadeUp}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-40px" }}
                    className="flex gap-4"
                  >
                    <div className="flex flex-col items-center flex-shrink-0 pt-1">
                      <span
                        aria-hidden="true"
                        className="w-3 h-3 rounded-full bg-[#412D15] border-2 border-[rgba(225,220,201,0.35)] flex-shrink-0"
                      />
                      {i < education.length - 1 && (
                        <div
                          aria-hidden="true"
                          className="flex-1 w-px bg-[rgba(225,220,201,0.08)] mt-2 min-h-[40px]"
                        />
                      )}
                    </div>
                    <div className="flex flex-col gap-1 pb-2">
                      <span className="text-[11px] font-mono text-[#E1DCC9]/30 tracking-wider">
                        {item.period}
                      </span>
                      <h4 className="text-base font-semibold text-[#E1DCC9] font-[Space_Grotesk] leading-snug">
                        {item.degree}
                      </h4>
                      <p className="text-sm text-[#E1DCC9]/45 font-[Inter]">
                        {item.institution}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* ── Certifications list ── */}
            <div>
              <ColumnHeading icon={<CertIcon />} label="Certifications" />
              <div className="mt-6 flex flex-col gap-3">
                {certifications.map((cert, i) => (
                  <CertCard
                    key={cert.id}
                    cert={cert}
                    index={i}
                    onOpen={setActiveCert}
                  />
                ))}
              </div>
            </div>

          </div>
        </Container>
      </section>

      {/* Certificate viewer modal */}
      <AnimatePresence>
        {activeCert && (
          <CertViewer cert={activeCert} onClose={() => setActiveCert(null)} />
        )}
      </AnimatePresence>
    </>
  );
}

// ── CertCard ──────────────────────────────────────────────────────────────────

function CertCard({ cert, index, onOpen }) {
  return (
    <motion.button
      custom={index}
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-40px" }}
      onClick={() => onOpen(cert)}
      aria-label={`View certificate: ${cert.title}`}
      className="group w-full text-left flex items-start gap-4 p-4 rounded-xl bg-[#1F150C] border border-[rgba(225,220,201,0.1)] hover:border-[rgba(225,220,201,0.3)] transition-all duration-200 cursor-pointer"
    >
      <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-[#412D15]/50 border border-[rgba(225,220,201,0.1)] flex items-center justify-center text-[#E1DCC9]/40 mt-0.5 group-hover:text-[#E1DCC9]/70 group-hover:border-[rgba(225,220,201,0.25)] transition-colors">
        <AwardIcon />
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-[#E1DCC9]/80 font-[Inter] leading-snug group-hover:text-[#E1DCC9] transition-colors">
          {cert.title}
        </p>
        <p className="text-xs text-[#E1DCC9]/35 font-[Inter] mt-0.5">
          {cert.issuer}
        </p>
      </div>
      <span className="flex-shrink-0 flex items-center gap-1 text-[10px] font-medium text-[#E1DCC9]/0 group-hover:text-[#E1DCC9]/40 transition-colors font-[Inter] self-center">
        View
        <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24"
          fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      </span>
    </motion.button>
  );
}

// ── CertViewer modal ──────────────────────────────────────────────────────────

const ZOOM_STEPS  = [50, 75, 100, 125, 150, 175, 200];
const DEFAULT_ZOOM_IDX = 2; // 100 %

function CertViewer({ cert, onClose }) {
  const [zoomIdx, setZoomIdx]   = useState(DEFAULT_ZOOM_IDX);
  const [loading, setLoading]   = useState(true);
  const iframeRef               = useRef(null);

  const zoom    = ZOOM_STEPS[zoomIdx];
  const canIn   = zoomIdx < ZOOM_STEPS.length - 1;
  const canOut  = zoomIdx > 0;

  // Build iframe src — hash params suppress browser PDF chrome
  const rawUrl = cert.file
    ? cert.file.split("/").map((seg) => encodeURIComponent(seg)).join("/")
    : null;
  const iframeSrc = rawUrl
    ? `${rawUrl}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`
    : null;

  // Escape key + scroll lock
  useEffect(() => {
    const saved = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e) { if (e.key === "Escape") onClose(); }
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = saved;
    };
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      role="dialog"
      aria-modal="true"
      aria-label={`Certificate: ${cert.title}`}
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/88 backdrop-blur-md"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal panel */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 18 }}
        animate={{ opacity: 1, scale: 1,    y: 0  }}
        exit={{    opacity: 0, scale: 0.96, y: 18 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-4xl flex flex-col rounded-2xl overflow-hidden"
        style={{
          maxHeight: "92vh",
          background: "#130d08",
          border: "1px solid rgba(225,220,201,0.12)",
          boxShadow: "0 32px 80px rgba(0,0,0,0.75), 0 0 0 1px rgba(225,220,201,0.04)",
        }}
        onClick={(e) => e.stopPropagation()}
      >

        {/* ── Header ── */}
        <div className="flex items-start justify-between gap-4 px-5 py-4 flex-shrink-0 border-b border-[rgba(225,220,201,0.07)]">
          <div className="flex items-center gap-3 min-w-0">
            {/* Award icon */}
            <span className="flex-shrink-0 w-9 h-9 rounded-xl bg-[#412D15]/40 border border-[rgba(225,220,201,0.1)] flex items-center justify-center text-amber-400/70">
              <AwardIcon size={16} />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#E1DCC9] font-[Space_Grotesk] leading-snug truncate">
                {cert.title}
              </p>
              <p className="text-xs text-[#E1DCC9]/40 font-[Inter] mt-0.5">{cert.issuer}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close certificate viewer"
            className="flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-xl border border-[rgba(225,220,201,0.1)] text-amber-400 hover:border-amber-400/40 hover:bg-amber-400/8 transition-all duration-200 cursor-pointer"
          >
            <CloseIcon />
          </button>
        </div>

        {/* ── Certificate preview area ── */}
        <div
          className="flex-1 overflow-auto bg-[#1a1310] min-h-0"
          style={{ position: "relative" }}
        >
          {/* Loading shimmer */}
          {loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 z-10 pointer-events-none">
              <div className="w-10 h-10 rounded-full border-2 border-amber-400/20 border-t-amber-400/70 animate-spin" />
              <p className="text-xs text-[#E1DCC9]/30 font-[Inter]">Loading certificate…</p>
            </div>
          )}

          {iframeSrc ? (
            /* Zoom wrapper — scales the iframe while keeping scroll natural */
            <div
              style={{
                width: `${zoom}%`,
                minWidth: zoom <= 100 ? "100%" : `${zoom}%`,
                transformOrigin: "top center",
                margin: "0 auto",
              }}
            >
              <iframe
                ref={iframeRef}
                src={iframeSrc}
                title={cert.title}
                onLoad={() => setLoading(false)}
                className="w-full border-0"
                style={{ height: `calc(92vh - 160px)`, display: "block" }}
              />
            </div>
          ) : (
            <NoCertPlaceholder />
          )}
        </div>

        {/* ── Toolbar ── */}
        <div className="flex-shrink-0 flex items-center justify-between gap-3 px-5 py-3 border-t border-[rgba(225,220,201,0.07)]"
          style={{ background: "#0f0905" }}
        >
          {/* Zoom controls */}
          <div className="flex items-center gap-1">
            {/* Zoom out */}
            <button
              onClick={() => { setZoomIdx((i) => Math.max(0, i - 1)); setLoading(false); }}
              disabled={!canOut}
              aria-label="Zoom out"
              className="w-8 h-8 flex items-center justify-center rounded-lg border border-[rgba(225,220,201,0.1)] text-[#E1DCC9]/40 hover:text-amber-400 hover:border-amber-400/30 disabled:opacity-25 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </button>

            {/* Zoom percentage */}
            <span className="w-14 text-center text-[11px] font-mono text-[#E1DCC9]/50 font-[Inter] tabular-nums select-none">
              {zoom}%
            </span>

            {/* Zoom in */}
            <button
              onClick={() => { setZoomIdx((i) => Math.min(ZOOM_STEPS.length - 1, i + 1)); setLoading(false); }}
              disabled={!canIn}
              aria-label="Zoom in"
              className="w-8 h-8 flex items-center justify-center rounded-lg border border-[rgba(225,220,201,0.1)] text-[#E1DCC9]/40 hover:text-amber-400 hover:border-amber-400/30 disabled:opacity-25 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </button>
          </div>

          {/* Divider */}
          <div className="w-px h-5 bg-[rgba(225,220,201,0.08)] flex-shrink-0" />

          {/* Open + Download */}
          <div className="flex items-center gap-2">
            {/* Open original */}
            <a
              href={cert.file}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open original PDF"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-medium font-[Inter] border border-[rgba(225,220,201,0.1)] text-[#E1DCC9]/45 hover:text-amber-400 hover:border-amber-400/30 transition-all duration-200"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" y1="14" x2="21" y2="3" />
              </svg>
              Open
            </a>

            {/* Download */}
            <a
              href={cert.file}
              download
              aria-label="Download certificate PDF"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-medium font-[Inter] border border-amber-400/25 text-amber-400/80 hover:border-amber-400/55 hover:text-amber-400 bg-amber-400/5 hover:bg-amber-400/10 transition-all duration-200"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Download
            </a>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── Placeholder ───────────────────────────────────────────────────────────────

function NoCertPlaceholder() {
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <div className="w-14 h-14 rounded-xl border border-[rgba(225,220,201,0.1)] flex items-center justify-center text-[#E1DCC9]/20">
        <AwardIcon size={24} />
      </div>
      <p className="text-sm text-[#E1DCC9]/35 font-[Inter]">Certificate file not found</p>
    </div>
  );
}

// ── Icons ─────────────────────────────────────────────────────────────────────

function ColumnHeading({ icon, label }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="w-7 h-7 rounded-lg bg-[#412D15]/50 border border-[rgba(225,220,201,0.12)] flex items-center justify-center text-[#E1DCC9]/45">
        {icon}
      </span>
      <h3 className="text-xs font-semibold tracking-[0.12em] uppercase text-[#E1DCC9]/40 font-[Inter]">
        {label}
      </h3>
    </div>
  );
}

function GraduationIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c3 3 9 3 12 0v-5" />
    </svg>
  );
}

function CertIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8" r="6" />
      <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
    </svg>
  );
}

function AwardIcon({ size = 14 }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}
