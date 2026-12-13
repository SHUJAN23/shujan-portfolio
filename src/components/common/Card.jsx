/**
 * Card — Base card container with workshop/dark aesthetic
 *
 * @param {boolean} hover - enable hover lift effect
 * @param {string} className - additional classes
 */
export default function Card({ children, hover = true, className = "" }) {
  return (
    <div
      className={`
        bg-[#E8E7E1] border border-[rgba(23,23,23,0.1)] rounded-xl
        ${hover ? "transition-all duration-300 hover:border-[rgba(23,23,23,0.22)] hover:-translate-y-1 hover:shadow-[0_8px_32px_rgba(0,0,0,0.08)]" : ""}
        ${className}
      `}
    >
      {children}
    </div>
  );
}
