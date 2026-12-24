"use client";

import { useState } from "react";
import Image from "next/image";

const navLinks = [
  { href: "#pricing", label: "Plans" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#contact", label: "Contact" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-czysty-green/10">
      <div
        className="max-w-7xl mx-auto px-6 lg:px-10 h-18 flex items-center justify-between gap-8"
        style={{ height: "72px" }}
      >
        {/* Logo */}
        <a href="#home">
          <Image
            src="/images/logo-green.png"
            alt="Czysty Cleaners"
            width={140}
            height={34}
            priority
          />
        </a>

        {/* Desktop nav */}
        <ul className="hidden md:flex items-center gap-7">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="font-body text-[15px] font-medium text-czysty-black hover:text-czysty-green transition-colors duration-200 relative group"
              >
                {link.label}
                <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-czysty-green group-hover:w-full transition-all duration-300" />
              </a>
            </li>
          ))}
        </ul>

        {/* CTA */}
        <a
          href="/booking/laundry"
          className="max-md:hidden! czysty-btn-nav czysty-btn-primary rounded-full"
        >
          Start a plan
        </a>

        {/* Hamburger */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          className="md:hidden flex flex-col justify-center gap-[5px] w-11 h-11 p-2.5"
        >
          <span
            className={`block h-0.5 transition-all duration-300 bg-czysty-black ${menuOpen ? "rotate-45 translate-y-[7px]" : ""}`}
          />
          <span
            className={`block h-0.5 transition-all duration-300 bg-czysty-black ${menuOpen ? "opacity-0 w-0" : "w-full"}`}
          />
          <span
            className={`block h-0.5 transition-all duration-300 bg-czysty-black ${menuOpen ? "-rotate-45 -translate-y-[7px]" : ""}`}
          />
        </button>
      </div>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        className={`nav-pop md:hidden absolute inset-x-0 top-full origin-top-right ${menuOpen ? "is-open" : ""}`}
      >
        <div className="bg-white border-t border-czysty-green/10 px-6 py-6 flex flex-col gap-5">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="font-body text-czysty-black text-base font-medium transition-colors"
            >
              {link.label}
            </a>
          ))}
          <a
            href="/booking/laundry"
            onClick={() => setMenuOpen(false)}
            className="czysty-btn czysty-btn-primary mt-2 text-center rounded-full"
          >
            Start a plan
          </a>
        </div>
      </div>
    </nav>
  );
}
