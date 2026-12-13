import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import Button from "../common/Button";
import HeroCanvas from "./HeroCanvas";

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};
const fadeUp = {
  hidden:   { opacity: 0, y: 24 },
  visible:  { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};
const fadeIn = {
  hidden:   { opacity: 0 },
  visible:  { opacity: 1, transition: { duration: 0.8, ease: "easeOut" } },
};

const roles = ["Aspiring Technical Artist"];

export default function Hero() {
  return (
    <section
      id="hero"
      aria-label="Hero section"
      className="relative min-h-[calc(100vh-4rem)] w-full flex items-center overflow-hidden bg-[#F2F1EC]"
    >
      {/* Subtle grid pattern */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(23,23,23,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(23,23,23,0.04) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
        }}
      />

      {/* Warm radial glow — behind the 3D model on the right */}
      <div
        aria-hidden="true"
        className="absolute right-0 top-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(circle at 60% 50%, rgba(181,139,66,0.13) 0%, rgba(255,186,112,0.06) 40%, transparent 72%)",
        }}
      />

      {/* Content */}
      <div className="page-container relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center min-h-[calc(100vh-4rem)] py-16 lg:py-24">

          {/* ── Left: Text ── */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="flex flex-col gap-6"
          >
            {/* Available label */}
            <motion.span
              variants={fadeUp}
              className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] uppercase text-[#686868] font-[Inter]"
            >
              <span aria-hidden="true" className="w-8 h-px bg-[rgba(23,23,23,0.2)]" />
              Available for Work
            </motion.span>

            {/* Heading */}
            <motion.div variants={fadeUp} className="flex flex-col gap-2">
              <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold text-[#171717] font-[Space_Grotesk] leading-[1.05] tracking-tight">
                Hi, I'm{" "}
                <span className="text-[#B58B42]">Shujan</span>
              </h1>
            </motion.div>

            {/* Role */}
            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row sm:flex-wrap gap-2">
              {roles.map((role, i) => (
                <span
                  key={role}
                  className="inline-flex items-center gap-2 text-lg font-bold text-[#171717] font-[Space_Grotesk]"
                >
                  {i !== 0 && (
                    <span aria-hidden="true" className="hidden sm:block w-1 h-1 rounded-full bg-[rgba(23,23,23,0.2)]" />
                  )}
                  {role}
                </span>
              ))}
            </motion.div>

            {/* Description */}
            <motion.p
              variants={fadeUp}
              className="text-base sm:text-lg text-[#686868] font-[Inter] leading-relaxed max-w-lg"
            >
              I create game-ready 3D assets in Blender and integrate them into Unity and Unreal Engine, combining 3D art with technical implementation for real-time games.
            </motion.p>

            {/* CTAs — primary Explore + secondary Resume */}
            <motion.div variants={fadeUp} className="flex flex-wrap gap-3 pt-2">
              {/* Primary: Explore My Work */}
              <Link
                to="/games"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#171717] text-[#F2F1EC] text-sm font-semibold font-[Inter] hover:bg-[#2e2e2e] transition-colors duration-200"
              >
                Explore My Work
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                  aria-hidden="true">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </Link>

              {/* Secondary: Download Resume */}
              <Button as="a" href="/assets/SHUJAN_D_M.pdf" variant="outline" size="md" external>
                Download Resume
              </Button>
            </motion.div>

            {/* Tools row */}
            <motion.div
              variants={fadeUp}
              className="flex gap-8 pt-4 border-t border-[rgba(23,23,23,0.1)]"
            >
              <div className="flex flex-col gap-1">
                <span className="text-sm font-bold text-[#171717] font-[Space_Grotesk]">
                  Tools &amp; Technologies
                </span>
                <span className="text-xs text-[#686868] font-[Inter] tracking-wide flex flex-wrap items-center gap-x-2 gap-y-1">
                  Blender
                  <span aria-hidden="true" className="w-1 h-1 rounded-full bg-[rgba(23,23,23,0.2)] inline-block" />
                  Unity
                  <span aria-hidden="true" className="w-1 h-1 rounded-full bg-[rgba(23,23,23,0.2)] inline-block" />
                  Unreal Engine
                </span>
              </div>
            </motion.div>
          </motion.div>

          {/* ── Right: 3D Scene — seamless, no box/border/shadow ── */}
          <motion.div
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            className="relative h-[260px] sm:h-[340px] lg:h-full lg:min-h-[560px] flex items-center justify-center"
          >
            {/*
              The canvas is fully transparent (alpha: true in HeroScene).
              No background, border or shadow — the model floats directly
              over the warm page background and the radial glow above.
            */}
            <div className="relative w-full h-full min-h-[400px] overflow-hidden">
              <HeroCanvas />
            </div>
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.8 }}
        aria-hidden="true"
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <span className="text-[10px] tracking-[0.2em] uppercase text-[#686868] font-[Inter]">
          Scroll
        </span>
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          className="w-px h-8 bg-gradient-to-b from-[rgba(23,23,23,0.25)] to-transparent"
        />
      </motion.div>
    </section>
  );
}
