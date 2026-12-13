import { useState, useCallback, memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import SectionTitle from "../common/SectionTitle";
import Container from "../layout/Container";
import { getBreakdownIcon } from "../../utils/breakdownIcons";
import gamesData from "../../data/games.json";

const gamesWithBreakdown = gamesData.filter((g) => g.breakdown?.length > 0);

export default function TechnicalBreakdown() {
  const [activeGame, setActiveGame] = useState(gamesWithBreakdown[0]?.id ?? null);
  const [openItem, setOpenItem]     = useState(null);
  const currentGame = gamesWithBreakdown.find((g) => g.id === activeGame);

  const handleTabChange = useCallback((id) => { setActiveGame(id); setOpenItem(null); }, []);
  const handleToggle    = useCallback((id) => { setOpenItem((p) => (p === id ? null : id)); }, []);

  if (gamesWithBreakdown.length === 0) return null;

  return (
    <section id="behind-the-build" aria-labelledby="breakdown-heading" className="py-20 lg:py-32 bg-[#F3F2ED]">
      <div aria-hidden="true" className="w-full border-t border-[rgba(23,23,23,0.08)] mb-20 lg:mb-32" />
      <Container>
        <motion.div
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.5 }}
          className="mb-12"
        >
          <SectionTitle label="Behind the Build" title="Technical Breakdown"
            subtitle="The systems, decisions, and trade-offs behind each project." align="left" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.5, delay: 0.1 }}
          className="flex flex-col lg:flex-row gap-8 lg:gap-12"
        >
          {/* Tabs */}
          <div className="flex flex-row lg:flex-col gap-2 overflow-x-auto pb-1 lg:pb-0 lg:w-56 flex-shrink-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {gamesWithBreakdown.map((game) => (
              <GameTab key={game.id} game={game} isActive={activeGame === game.id} onClick={handleTabChange} />
            ))}
          </div>

          {/* Accordion */}
          <div className="flex-1 min-w-0">
            <AnimatePresence mode="wait">
              {currentGame && (
                <motion.div
                  key={currentGame.id}
                  initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.25, ease: "easeOut" }}
                  className="flex flex-col gap-3" role="list"
                  aria-label={`Technical breakdown for ${currentGame.title}`}
                >
                  {currentGame.breakdown.map((item, index) => (
                    <AccordionItem key={item.id} item={item} index={index}
                      isOpen={openItem === item.id} onToggle={handleToggle} />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </Container>
    </section>
  );
}

const GameTab = memo(function GameTab({ game, isActive, onClick }) {
  return (
    <button
      onClick={() => onClick(game.id)} aria-pressed={isActive}
      className={`relative flex-shrink-0 px-4 py-3 rounded-xl text-left text-sm font-medium font-[Inter] border transition-all duration-200 cursor-pointer lg:w-full ${
        isActive
          ? "bg-[#FFFFFF] border-[#C49326]/30 text-[#191919] shadow-[0_2px_8px_rgba(0,0,0,0.06)]"
          : "border-[#DEDCD4] text-[#77736B] hover:text-[#191919] hover:border-[rgba(23,23,23,0.2)]"
      }`}
    >
      {isActive && (
        <motion.span layoutId="activeTabBar"
          className="absolute left-0 top-3 bottom-3 w-0.5 bg-[#C49326] rounded-full"
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        />
      )}
      <span className="pl-1">{game.title}</span>
      <span className={`block text-[10px] font-normal mt-0.5 pl-1 font-[Inter] ${isActive ? "text-[#77736B]" : "text-[#DEDCD4]"}`}>
        {game.breakdown.length} systems
      </span>
    </button>
  );
});

const AccordionItem = memo(function AccordionItem({ item, index, isOpen, onToggle }) {
  return (
    <motion.div
      role="listitem"
      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.06 }}
      className={`border rounded-xl overflow-hidden transition-colors duration-200 ${
        isOpen
          ? "border-[#C49326]/25 bg-[#FFFFFF]"
          : "border-[#DEDCD4] bg-[#FFFFFF] hover:border-[rgba(23,23,23,0.18)]"
      }`}
    >
      <button
        onClick={() => onToggle(item.id)} aria-expanded={isOpen}
        aria-controls={`breakdown-panel-${item.id}`} id={`breakdown-trigger-${item.id}`}
        className="w-full flex items-center gap-4 px-5 py-4 text-left cursor-pointer group"
      >
        <span className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center border transition-colors duration-200 ${
          isOpen
            ? "bg-[#C49326]/10 border-[#C49326]/25 text-[#C49326]"
            : "bg-[#F3F2ED] border-[#DEDCD4] text-[#77736B] group-hover:text-[#C49326]"
        }`}>
          {getBreakdownIcon(item.icon)}
        </span>
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-semibold font-[Space_Grotesk] transition-colors ${isOpen ? "text-[#191919]" : "text-[#77736B]"}`}>
            {item.label}
          </p>
          {!isOpen && <p className="text-xs text-[#77736B] font-[Inter] mt-0.5 truncate">{item.summary}</p>}
        </div>
        <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2, ease: "easeInOut" }}
          className={`flex-shrink-0 transition-colors ${isOpen ? "text-[#77736B]" : "text-[#DEDCD4]"}`} aria-hidden="true">
          <ChevronIcon />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={`breakdown-panel-${item.id}`} role="region" aria-labelledby={`breakdown-trigger-${item.id}`}
            initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 pt-1">
              <div className="w-full h-px bg-[#DEDCD4] mb-4" />
              <p className="text-sm text-[#77736B] font-[Inter] leading-relaxed">{item.details}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
});

function ChevronIcon() {
  return <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>;
}
