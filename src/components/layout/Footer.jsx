import { Link } from "react-router-dom";
import Container from "./Container";

const navLinks = [
  { name: "Home",          path: "/" },
  { name: "Projects",      path: "/games" },
  { name: "Asset Library", path: "/models" },
  { name: "About",         path: "/about" },
];

const socials = [
  { name: "GitHub",   href: "https://github.com/" },
  { name: "LinkedIn", href: "https://linkedin.com/in/" },
];

const year = new Date().getFullYear();

export default function Footer() {
  return (
    <footer
      aria-label="Site footer"
      className="border-t border-[rgba(23,23,23,0.1)] bg-[#E8E7E1]"
    >
      <Container>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 py-10">
          <div className="flex flex-col gap-1.5">
            <Link
              to="/"
              className="text-lg font-bold text-[#171717] font-[Space_Grotesk] tracking-tight hover:text-[#B58B42] transition-colors"
            >
              SHUJAN
            </Link>
            <p className="text-xs text-[#686868] font-[Inter]">
              Unity Game Developer · Technical Artist · 3D Artist
            </p>
          </div>
          <nav aria-label="Footer navigation">
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {navLinks.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-sm text-[#686868] hover:text-[#171717] transition-colors font-[Inter]"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="w-full h-px bg-[rgba(23,23,23,0.08)]" />
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-6">
          <p className="text-xs text-[#686868] font-[Inter]">
            © {year} Shujan. Built with React, Vite &amp; Tailwind CSS.
          </p>
          <div className="flex gap-4">
            {socials.map((s) => (
              <a
                key={s.name}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-[#686868] hover:text-[#171717] transition-colors font-[Inter]"
              >
                {s.name}
              </a>
            ))}
          </div>
        </div>
      </Container>
    </footer>
  );
}
