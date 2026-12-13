import { useState, useEffect } from "react";
import { Link, NavLink } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Button from "../common/Button";

const navLinks = [
  { name: "Home", path: "/" },
  { name: "Asset Library", path: "/models" },
  { name: "Projects", path: "/games" },
  { name: "About", path: "/about" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "unset";
    return () => { document.body.style.overflow = "unset"; };
  }, [isOpen]);

  return (
    <>
      <header
        className={`
          sticky top-0 left-0 right-0 z-50 h-16
          border-b border-[rgba(23,23,23,0.1)]
          transition-all duration-300
          ${scrolled
            ? "bg-[#F2F1EC]/90 backdrop-blur-lg"
            : "bg-[#F2F1EC]/80 backdrop-blur-sm"
          }
        `}
      >
        <nav className="page-container h-full flex items-center justify-between">
          {/* Logo */}
          <Link
            to="/"
            className="text-xl font-bold text-[#171717] font-[Space_Grotesk] tracking-tight hover:text-[#B58B42] transition-colors"
          >
            SHUJAN
          </Link>

          {/* Desktop Navigation */}
          <ul className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <li key={link.path}>
                <NavLink
                  to={link.path}
                  className={({ isActive }) =>
                    `text-sm font-[Inter] font-medium transition-colors relative group ${
                      isActive ? "text-[#171717]" : "text-[#686868]"
                    } hover:text-[#171717]`
                  }
                >
                  {link.name}
                  <span className="absolute -bottom-1 left-0 w-0 h-[2px] bg-[#B58B42] transition-all duration-300 group-hover:w-full" />
                </NavLink>
              </li>
            ))}
          </ul>

          {/* Desktop Resume Button */}
          <div className="hidden md:block">
            <Button as="a" href="/assets/SHUJAN_D_M.pdf" variant="outline" size="sm" external>
              Resume
            </Button>
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden w-10 h-10 flex flex-col items-center justify-center gap-1.5 group"
            aria-label="Toggle menu"
            aria-expanded={isOpen}
          >
            {["", "", ""].map((_, i) => (
              <span
                key={i}
                className={`block w-6 h-0.5 bg-[#171717] transition-all duration-300 ${
                  i === 0 && isOpen ? "rotate-45 translate-y-2"  :
                  i === 1 && isOpen ? "opacity-0"                :
                  i === 2 && isOpen ? "-rotate-45 -translate-y-2": ""
                }`}
              />
            ))}
          </button>
        </nav>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-[#171717]/30 backdrop-blur-sm z-40 md:hidden"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-16 right-0 bottom-0 w-full max-w-sm bg-[#E8E7E1] border-l border-[rgba(23,23,23,0.1)] z-40 md:hidden overflow-y-auto"
            >
              <nav className="flex flex-col p-6 gap-6">
                <ul className="flex flex-col gap-4">
                  {navLinks.map((link, index) => (
                    <motion.li
                      key={link.path}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <NavLink
                        to={link.path}
                        onClick={() => setIsOpen(false)}
                        className={({ isActive }) =>
                          `block text-lg font-[Inter] font-medium py-2 transition-colors ${
                            isActive ? "text-[#171717]" : "text-[#686868]"
                          } hover:text-[#171717]`
                        }
                      >
                        {link.name}
                      </NavLink>
                    </motion.li>
                  ))}
                </ul>
                <motion.div
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: navLinks.length * 0.1 }}
                  className="pt-4 border-t border-[rgba(23,23,23,0.1)]"
                >
                  <Button as="a" href="/assets/SHUJAN_D_M.pdf" variant="primary" size="md" external className="w-full">
                    Download Resume
                  </Button>
                </motion.div>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
