import { motion } from "framer-motion";
import SectionTitle from "../common/SectionTitle";
import Container from "../layout/Container";

const profilePhoto = "/assets/images/ShujanDP.jpeg";

// ── Skill categories ───────────────────────────────────────────────────────
const expertise = [
  {
    num:      "01",
    category: "3D Art & Modeling",
    items: [
      "Hard-Surface Modeling",
      "Modular Asset Creation",
      "UV Mapping & Texturing",
      "Texture Painting",
    ],
  },
  {
    num:      "02",
    category: "Environment Art",
    items: [
      "Landscape Design (Unity & Unreal Engine)",
      "Foliage Creation",
      "Lighting & Atmosphere",
      "Scene Composition",
    ],
  },
  {
    num:      "03",
    category: "Technical Art",
    items: [
      "Game Asset Integration",
      "Material & Shader Setup",
      "Collider & Physics Setup",
      "C# & Gameplay Systems",
    ],
  },
];

const fadeUp = {
  hidden:  { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

export default function About() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative pt-10 pb-8 lg:pt-14 lg:pb-10 overflow-hidden"
    >
      {/* ── Background layer — image at ~15% opacity so text stays readable ── */}
      {/* Using a separate absolute div means changing opacity here never         */}
      {/* affects the foreground content.                                          */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:    "url('/assets/images/BackGroundImages/HomeHeader1/b1.png')",
          backgroundSize:     "cover",
          backgroundPosition: "center",
          backgroundRepeat:   "no-repeat",
          opacity:            0.35,     // ← tune this (0.08–0.20) for image visibility
        }}
      />

      {/* Warm grayish-white base tint — sits between the image and content */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-[#F2F1EC]/70"
      />

      {/* Top fade — blends into the section above */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-16 pointer-events-none"
        style={{ background: "linear-gradient(to bottom, #F2F1EC 0%, transparent 100%)" }}
      />

      {/* Bottom fade — blends into the section below */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-16 pointer-events-none"
        style={{ background: "linear-gradient(to top, #F2F1EC 0%, transparent 100%)" }}
      />

      {/* ── Foreground content ── */}
      <Container>
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-start">

          {/* ── Left: profile + bio ── */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={{ visible: { transition: { staggerChildren: 0.15 } } }}
            className="flex flex-col gap-6"
          >
            {/* Profile Photo */}
            <motion.div variants={fadeUp} className="flex justify-center lg:justify-start">
              <div className="relative">
                {/* Rotating dashed ring */}
                <div
                  aria-hidden="true"
                  className="absolute -inset-3 rounded-full border border-dashed border-[rgba(181,139,66,0.3)] animate-spin-slow"
                />
                {/* Static gradient ring */}
                <div
                  aria-hidden="true"
                  className="absolute -inset-[6px] rounded-full"
                  style={{
                    background:         "conic-gradient(from 0deg, rgba(181,139,66,0.5), rgba(214,212,205,0.8), rgba(181,139,66,0.1), rgba(214,212,205,0.6), rgba(181,139,66,0.5))",
                    padding:            "1.5px",
                    WebkitMask:         "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                    WebkitMaskComposite: "xor",
                    maskComposite:      "exclude",
                  }}
                />
                {/* Photo */}
                <div className="relative w-52 h-52 rounded-full overflow-hidden ring-2 ring-[rgba(23,23,23,0.1)] ring-offset-2 ring-offset-[#F2F1EC]">
                  <img
                    src={profilePhoto}
                    alt="Shujan — Unity Game Developer & Technical Artist"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-top scale-105"
                  />
                </div>
                {/* Status dot */}
                <span className="absolute bottom-2 right-2 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F2F1EC]/90 border border-[rgba(23,23,23,0.12)] backdrop-blur-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                </span>
              </div>
            </motion.div>

            <motion.div variants={fadeUp}>
              <SectionTitle label="Introduction" title="About Me" align="left" />
            </motion.div>

            <motion.div variants={fadeUp} className="flex flex-col gap-4 text-base text-[#686868] font-[Inter] leading-relaxed">
              <p>
                I'm an <strong className="text-[#171717]">MCA graduate</strong> and aspiring{" "}
                <strong className="text-[#171717]">Technical Artist</strong> passionate about game
                development. I'm interested in bridging the gap between art and engineering to create
                optimized, visually compelling interactive experiences.
              </p>
              <p>
                My journey started with <strong className="text-[#171717]">Unity</strong> and{" "}
                <strong className="text-[#171717]">C#</strong>, and I later expanded into{" "}
                <strong className="text-[#171717]">3D art</strong> with Blender, where I create
                game-ready assets and integrate them into game engines.
              </p>
            </motion.div>
          </motion.div>

          {/* ── Right: three skill cards stacked vertically ── */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={{ visible: { transition: { staggerChildren: 0.1, delayChildren: 0.2 } } }}
            className="flex flex-col gap-3"
          >
            {expertise.map((cat) => (
              <motion.div
                key={cat.num}
                variants={fadeUp}
                className="bg-[#FFFFFF]/80 border border-[rgba(23,23,23,0.1)] rounded-xl px-5 py-4 hover:border-[rgba(23,23,23,0.2)] hover:shadow-[0_2px_16px_rgba(0,0,0,0.05)] transition-all duration-200 backdrop-blur-sm"
              >
                {/* Category heading with golden number accent */}
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-[11px] font-bold font-mono text-[#B58B42] leading-none select-none">
                    {cat.num}
                  </span>
                  <h3 className="text-sm font-semibold tracking-[0.06em] uppercase text-[#171717] font-[Inter] leading-none">
                    {cat.category}
                  </h3>
                </div>

                {/* Skill list — two columns on wider screens */}
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
                  {cat.items.map((item) => (
                    <li key={item} className="flex items-center gap-2 text-[13px] text-[#686868] font-[Inter]">
                      <span aria-hidden="true" className="w-1 h-1 rounded-full bg-[#B58B42] flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </motion.div>

        </div>
      </Container>
    </section>
  );
}
