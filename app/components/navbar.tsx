"use client";
import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import mszlogo from "@/app/mszlogo1.png";
export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <nav className="fixed w-full z-50 bg-kosice-navy/90 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <div className="shrink-0 flex items-center gap-3">
            <div className="relative w-20 h-10 md:w-20 md:h-10 overflow-hidden   ">
              <Image
                src={mszlogo}
                alt="MSZ Logo"
                fill
                className="object-cover"
              />
            </div>
            <span className="font-montserrat font-bold text-lg md:text-xl tracking-tight text-white">
              MSZ <span className="text-kosice-yellow">KOŠICE</span>
            </span>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex space-x-8 items-center">
            {[
              { name: "Domov", link: "/" },
              { name: "O nás", link: "/o-nas" },
              { name: "Členovia", link: "/clenovia" },
              { name: "Dokumenty", link: "/dokumenty" },
              { name: "Novinky", link: "/novinky" },
              { name: "Kalendár", link: "/kalendar" },
            ].map((item) => (
              <Link
                key={item.name}
                href={item.link}
                className="text-kosice-gray hover:text-kosice-yellow transition-colors font-medium"
              >
                {item.name}
              </Link>
            ))}
            <Link
              href="/kontakt"
              className="px-5 py-2 bg-kosice-yellow text-kosice-navy font-bold rounded-lg hover:bg-yellow-400 transition-transform hover:scale-105"
            >
              Kontakt
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              type="button"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-white hover:text-kosice-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kosice-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-kosice-navy rounded"
              aria-expanded={isMenuOpen}
              aria-controls="mobile-navigation"
              aria-label={isMenuOpen ? "Zavrieť menu" : "Otvoriť menu"}
            >
              {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {isMenuOpen && (
        <div
          id="mobile-navigation"
          className="md:hidden bg-kosice-navy border-t border-white/10"
        >
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {[
              { name: "Domov", link: "/" },
              { name: "O nás", link: "/o-nas" },
              { name: "Členovia", link: "/clenovia" },
              { name: "Dokumenty", link: "/dokumenty" },
              { name: "Novinky", link: "/novinky" },
              { name: "Kalendár", link: "/kalendar" },
              { name: "Kontakt", link: "/kontakt" },
            ].map((item) => (
              <Link
                key={item.name}
                href={item.link}
                onClick={() => setIsMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-base font-medium text-white hover:bg-white/10 hover:text-kosice-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kosice-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-kosice-navy"
              >
                {item.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
