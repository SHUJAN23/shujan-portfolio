import { Suspense, lazy, useState } from "react";

const ModelScene = lazy(() => import("./ModelScene"));

function normalizeImgPath(src) {
  if (!src) return "";
  if (src.startsWith("http://") || src.startsWith("https://") || src.startsWith("/")) return src;
  return `/${src}`;
}

function getModelImages(model) {
  if (!model) return [];
  const list = [];
  if (Array.isArray(model.images))   list.push(...model.images);
  if (Array.isArray(model.previews)) list.push(...model.previews);
  ["preview","preview2","preview3","preview4","preview5"].forEach((k) => {
    if (model[k] && !list.includes(model[k])) list.push(model[k]);
  });
  return list.filter(Boolean).map(normalizeImgPath);
}

function getTechnicalSpecs(model) {
  if (!model) return [];
  const specs = [];

  const rawSoftware = model.software || model.tools || model.softwareList;
  if (rawSoftware) {
    const val = Array.isArray(rawSoftware) ? rawSoftware.filter(Boolean).join(" · ") : String(rawSoftware).trim();
    if (val) specs.push({ label: "SOFTWARE", value: val });
  }

  const rawGeometry = model.geometry || model.polycount || model.polygonCount || model.triangles || model.tris;
  if (rawGeometry && String(rawGeometry).trim()) specs.push({ label: "GEOMETRY", value: String(rawGeometry).trim() });

  const rawTextures = model.textures || model.textureResolution || model.textureInfo || model.texture;
  let texVal = null;
  if (rawTextures) {
    texVal = Array.isArray(rawTextures) ? rawTextures.filter(Boolean).join(" · ") : String(rawTextures).trim();
  } else if (Array.isArray(model.tags)) {
    const pbrTag = model.tags.find((t) => /pbr|texture|res|\b\d+k\b/i.test(t));
    if (pbrTag) texVal = pbrTag;
  }
  if (texVal && String(texVal).trim()) specs.push({ label: "TEXTURES", value: String(texVal).trim() });

  let uvVal = null;
  if (model.uv !== undefined) uvVal = typeof model.uv === "boolean" ? (model.uv ? "Yes" : "No") : String(model.uv).trim();
  else if (model.uvUnwrapped !== undefined) uvVal = typeof model.uvUnwrapped === "boolean" ? (model.uvUnwrapped ? "Yes" : "No") : String(model.uvUnwrapped).trim();
  else if (Array.isArray(model.tags) && model.tags.some((t) => /^uv\b|unwrapped/i.test(t))) uvVal = "Yes";
  if (uvVal && String(uvVal).trim()) specs.push({ label: "UV", value: String(uvVal).trim() });

  let grVal = null;
  if (model.gameReady !== undefined) grVal = typeof model.gameReady === "boolean" ? (model.gameReady ? "Yes" : "No") : String(model.gameReady).trim();
  else if (Array.isArray(model.tags) && model.tags.some((t) => /game ready/i.test(t))) grVal = "Yes";
  if (grVal && String(grVal).trim()) specs.push({ label: "GAME READY", value: String(grVal).trim() });

  return specs;
}

export default function ModelViewer({ model, onClose }) {
  if (!model) return null;

  const specs  = getTechnicalSpecs(model);
  const images = getModelImages(model);

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [activeView, setActiveView] = useState(model.model ? "3d" : "image");

  const hasMultipleImages = images.length > 1;
  const currentImage = images[activeImageIndex] || images[0];

  const handlePrevImage = () => setActiveImageIndex((p) => (p - 1 + images.length) % images.length);
  const handleNextImage = () => setActiveImageIndex((p) => (p + 1) % images.length);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`3D Asset Details: ${model.title}`}
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#171717]/60 backdrop-blur-md"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal panel */}
      <div className="relative w-full max-w-5xl bg-[#F3F2ED] border border-[#DEDCD4] rounded-2xl sm:rounded-3xl shadow-[0_24px_64px_rgba(0,0,0,0.18)] overflow-hidden my-auto flex flex-col z-10 max-h-[92vh]">

        {/* ── Header ── */}
        <div className="flex items-center justify-between px-5 sm:px-7 py-4 border-b border-[#DEDCD4] bg-[#FFFFFF] flex-shrink-0">
          <div className="flex items-center gap-3 min-w-0 pr-4">
            <h2 className="text-lg sm:text-xl font-bold text-[#191919] font-[Space_Grotesk] truncate">
              {model.title}
            </h2>
            {model.category && (
              <span className="hidden sm:inline-flex px-2.5 py-0.5 text-[10px] font-semibold tracking-widest uppercase bg-[rgba(23,23,23,0.06)] text-[#77736B] border border-[#DEDCD4] rounded-md font-[Inter] flex-shrink-0">
                {model.category}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#F3F2ED] border border-[#DEDCD4] text-[#77736B] hover:text-[#191919] hover:border-[rgba(23,23,23,0.3)] hover:bg-[#FFFFFF] transition-all cursor-pointer flex-shrink-0"
            aria-label="Close modal"
          >
            <CloseIcon />
          </button>
        </div>

        {/* ── Body ── */}
        <div className="overflow-y-auto p-5 sm:p-7">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

            {/* Left: Viewport */}
            <div className="lg:col-span-7 flex flex-col gap-3">

              {/* Main stage */}
              <div className="relative w-full aspect-video sm:aspect-[4/3] lg:aspect-auto lg:h-[390px] bg-[#FFFFFF] border border-[#DEDCD4] rounded-2xl overflow-hidden flex items-center justify-center group shadow-[0_2px_12px_rgba(0,0,0,0.06)]">

                {activeView === "3d" && model.model ? (
                  <>
                    <Suspense fallback={<ViewerLoader />}>
                      <ModelScene modelUrl={model.model} />
                    </Suspense>
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-center pointer-events-none">
                      <span className="px-3 py-1 rounded-full bg-[#F3F2ED]/90 border border-[#DEDCD4] text-[10px] tracking-wider text-[#77736B] font-[Inter] backdrop-blur-sm text-center">
                        Drag to rotate · Scroll to zoom · Right-click to pan
                      </span>
                    </div>
                  </>
                ) : currentImage ? (
                  <>
                    <img
                      key={currentImage}
                      src={currentImage}
                      alt={`${model.title} render ${activeImageIndex + 1}`}
                      className="w-full h-full object-contain p-4 transition-opacity duration-300"
                    />
                    {hasMultipleImages && (
                      <>
                        <button
                          type="button"
                          onClick={handlePrevImage}
                          aria-label="Previous image"
                          className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#F3F2ED]/90 border border-[#DEDCD4] text-[#77736B] hover:text-[#191919] hover:bg-[#FFFFFF] hover:scale-105 transition-all flex items-center justify-center backdrop-blur-sm cursor-pointer"
                        >
                          <ChevronLeftIcon />
                        </button>
                        <button
                          type="button"
                          onClick={handleNextImage}
                          aria-label="Next image"
                          className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#F3F2ED]/90 border border-[#DEDCD4] text-[#77736B] hover:text-[#191919] hover:bg-[#FFFFFF] hover:scale-105 transition-all flex items-center justify-center backdrop-blur-sm cursor-pointer"
                        >
                          <ChevronRightIcon />
                        </button>
                        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-[#F3F2ED]/90 border border-[#DEDCD4] text-[10px] font-mono text-[#77736B] backdrop-blur-sm">
                          {activeImageIndex + 1} / {images.length}
                        </span>
                      </>
                    )}
                  </>
                ) : (
                  <ViewerComingSoon />
                )}
              </div>

              {/* Thumbnail strip */}
              {(model.model || hasMultipleImages) && (
                <div className="flex items-center gap-2.5 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
                  {model.model && (
                    <button
                      type="button"
                      onClick={() => setActiveView("3d")}
                      className={`relative flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                        activeView === "3d"
                          ? "border-[#C49326] bg-[rgba(196,147,38,0.08)] shadow-[0_0_12px_rgba(196,147,38,0.15)]"
                          : "border-[#DEDCD4] bg-[#FFFFFF] hover:border-[#C49326]/50"
                      }`}
                      aria-label="View interactive 3D model"
                    >
                      <span className={activeView === "3d" ? "text-[#C49326]" : "text-[#77736B]"}><CubeIcon /></span>
                      <span className={`text-[9px] font-semibold tracking-wider uppercase font-[Inter] ${activeView === "3d" ? "text-[#C49326]" : "text-[#77736B]"}`}>
                        3D View
                      </span>
                    </button>
                  )}
                  {images.map((imgSrc, idx) => (
                    <button
                      key={imgSrc + idx}
                      type="button"
                      onClick={() => { setActiveView("image"); setActiveImageIndex(idx); }}
                      className={`relative flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border transition-all cursor-pointer bg-[#F3F2ED] ${
                        activeView === "image" && activeImageIndex === idx
                          ? "border-[#C49326] ring-2 ring-[#C49326]/30 shadow-[0_0_12px_rgba(196,147,38,0.15)]"
                          : "border-[#DEDCD4] opacity-70 hover:opacity-100 hover:border-[#C49326]/50"
                      }`}
                      aria-label={`View image ${idx + 1}`}
                    >
                      <img src={imgSrc} alt={`${model.title} thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Overview + Specs */}
            <div className="lg:col-span-5 flex flex-col gap-6">

              <div>
                <h3 className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#77736B] font-[Inter] mb-2.5">
                  Project Overview
                </h3>
                <p className="text-sm text-[#77736B] font-[Inter] leading-relaxed">
                  {model.description || "Low poly, game-ready 3D asset crafted in Blender. Optimised with clean topology and efficient material setups for real-time game engines."}
                </p>
                {model.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {model.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-0.5 text-[10px] font-medium text-[#77736B] bg-[rgba(23,23,23,0.04)] border border-[#DEDCD4] rounded-md font-[Inter]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {specs.length > 0 && (
                <div>
                  <h3 className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#77736B] font-[Inter] mb-3">
                    Technical Specifications
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {specs.map((spec) => (
                      <SpecCard key={spec.label} label={spec.label} value={spec.value} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function SpecCard({ label, value }) {
  if (!value) return null;
  return (
    <div className="flex flex-col justify-center p-3.5 sm:p-4 rounded-xl bg-[#FFFFFF] border border-[#DEDCD4] hover:border-[rgba(23,23,23,0.2)] hover:shadow-[0_2px_8px_rgba(0,0,0,0.06)] transition-all duration-200">
      <span className="text-[10px] font-semibold tracking-wider uppercase text-[#77736B] font-[Inter] mb-1">
        {label}
      </span>
      <span className="text-sm font-semibold text-[#191919] font-[Space_Grotesk] leading-snug">
        {value}
      </span>
    </div>
  );
}

function ViewerLoader() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[#F3F2ED]">
      <div className="relative w-10 h-10">
        <div className="absolute inset-0 rounded-full border-2 border-[#DEDCD4]" />
        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#C49326] animate-spin" />
      </div>
      <span className="text-[10px] tracking-[0.25em] uppercase text-[#77736B] font-[Inter]">Loading model</span>
    </div>
  );
}

function ViewerComingSoon() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[#F3F2ED]">
      <div aria-hidden="true" className="w-16 h-16 rounded-xl border border-[#DEDCD4] flex items-center justify-center">
        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24"
          fill="none" stroke="#DEDCD4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
          <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
          <line x1="12" y1="22.08" x2="12" y2="12" />
        </svg>
      </div>
      <div className="text-center">
        <p className="text-sm text-[#77736B] font-[Inter]">Interactive viewer coming soon</p>
        <p className="text-[11px] text-[#DEDCD4] font-[Inter] mt-1">GLB model not yet uploaded</p>
      </div>
    </div>
  );
}

function CloseIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}
function ChevronLeftIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}
function ChevronRightIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}
function CubeIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  );
}
