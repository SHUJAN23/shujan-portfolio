import { motion } from "framer-motion";
import SectionTitle from "../common/SectionTitle";
import Container from "../layout/Container";
import GameVideo from "../game/GameVideo";
import gamesData from "../../data/games.json";

const videoGames = gamesData.filter((g) => g.video);

export default function GameplayVideos() {
  if (videoGames.length === 0) return null;

  return (
    <section id="gameplay" aria-labelledby="gameplay-heading" className="py-20 lg:py-32 bg-[#F3F2ED]">
      <div aria-hidden="true" className="w-full border-t border-[rgba(23,23,23,0.08)] mb-20 lg:mb-32" />
      <Container>
        <motion.div
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.5 }}
          className="mb-12"
        >
          <SectionTitle label="Gameplay Showcase" title="In Action"
            subtitle="Hover a card to preview. Click for full playback controls." align="left" />
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {videoGames.map((game) => (
            <GameVideo key={game.id} game={game} />
          ))}
        </div>

        <motion.p
          initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}
          viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-8 text-[10px] text-[#DEDCD4] font-[Inter] tracking-wide"
        >
          Videos hosted on Cloudinary · Loaded on demand
        </motion.p>
      </Container>
    </section>
  );
}
