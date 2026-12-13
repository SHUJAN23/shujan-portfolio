export default function SectionTitle({ label, title, subtitle, align = "left", className = "" }) {
  const alignClass = align === "center" ? "text-center items-center" : "text-left items-start";
  return (
    <div className={`flex flex-col gap-3 ${alignClass} ${className}`}>
      {label && (
        <span className="text-xs font-semibold tracking-[0.2em] uppercase text-[#686868] font-[Inter]">
          {label}
        </span>
      )}
      <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#171717] font-[Space_Grotesk]">
        {title}
      </h2>
      {subtitle && (
        <p className="text-base text-[#686868] font-[Inter] max-w-xl leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
}
