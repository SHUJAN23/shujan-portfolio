import { lazy, Suspense } from "react";

const HeroScene = lazy(() => import("../../scenes/HeroScene"));

export default function HeroCanvas() {
  return (
    <Suspense fallback={<HeroSceneFallback />}>
      <HeroScene />
    </Suspense>
  );
}

function HeroSceneFallback() {
  return (
    <div aria-hidden="true" className="absolute inset-0 flex flex-col items-center justify-center gap-4">
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 rounded-full border border-[rgba(23,23,23,0.06)] animate-ping" />
        <div className="absolute inset-0 rounded-full border border-[rgba(23,23,23,0.1)]" />
        <div className="absolute inset-[6px] rounded-full border border-[rgba(23,23,23,0.05)]" />
      </div>
      <span className="text-[10px] tracking-[0.25em] uppercase text-[rgba(23,23,23,0.25)] font-[Inter]">
        Loading scene
      </span>
    </div>
  );
}
