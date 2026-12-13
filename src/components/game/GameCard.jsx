import { memo } from "react";
import { Link, useLocation } from "react-router-dom";

function GameCard({ game, featured = false }) {
  const { title, description, thumbnail, engine, technologies, links } = game;
  const { pathname } = useLocation();
  const hasGameplay    = Boolean(links?.gameplay);
  const showViewProject = links?.details && pathname !== "/games" && pathname !== "/";

  return (
    <article className={`group relative flex flex-col bg-[#FFFFFF] border border-[#DEDCD4] rounded-2xl overflow-hidden transition-all duration-300 hover:border-[rgba(23,23,23,0.22)] hover:shadow-[0_16px_48px_rgba(0,0,0,0.08)] hover:-translate-y-1 ${featured ? "lg:flex-row" : ""}`}>

      <div className={`relative bg-[#F3F2ED] overflow-hidden flex-shrink-0 ${featured ? "lg:w-1/2 aspect-video lg:aspect-auto lg:h-full" : "aspect-video"}`}>
        {thumbnail ? (
          <img src={thumbnail} alt={`${title} thumbnail`} loading="lazy" decoding="async"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <ThumbnailPlaceholder title={title} />
        )}
      </div>

      <div className="flex flex-col flex-1 p-6 gap-4 justify-between">
        <div className="flex flex-col gap-3">
          <h3 className={`font-bold text-[#191919] font-[Space_Grotesk] leading-tight ${featured ? "text-2xl lg:text-3xl" : "text-xl"}`}>
            {title}
          </h3>
          <p className="text-sm text-[#77736B] font-[Inter] leading-relaxed line-clamp-3">
            {description}
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            {technologies.map((tech) => (
              <span key={tech} className="px-2.5 py-1 text-[11px] font-medium text-[#77736B] border border-[#DEDCD4] rounded-md font-[Inter]">
                {tech}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {showViewProject && (
              <Link to={links.details} className="btn btn-primary">
                View Project <ArrowRightIcon />
              </Link>
            )}
            {hasGameplay && (
              <a href={links.gameplay} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                <PlayIcon /> Gameplay Vid
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

function ThumbnailPlaceholder({ title }) {
  const initials = title.split(" ").slice(0, 2).map((w) => w[0]).join("");
  return (
    <div aria-hidden="true" className="w-full h-full flex flex-col items-center justify-center gap-3">
      <div className="absolute inset-0" style={{ backgroundImage: "linear-gradient(rgba(23,23,23,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(23,23,23,0.04) 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
      <span className="relative text-3xl font-bold text-[rgba(23,23,23,0.08)] font-[Space_Grotesk] tracking-widest">{initials}</span>
      <span className="relative text-[10px] tracking-[0.3em] uppercase text-[#DEDCD4] font-[Inter]">No Preview</span>
    </div>
  );
}

function ArrowRightIcon() {
  return <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7" /></svg>;
}
function PlayIcon() {
  return <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3" /></svg>;
}

export default memo(GameCard);
