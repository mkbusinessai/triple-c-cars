"use client";

import Link from "next/link";
import { useState } from "react";

import { BUSINESS } from "@/lib/business";
import type { BusinessHours } from "@/types/database";

import { OpenStatusBadge } from "./open-status-badge";
import { FacebookIcon, InstagramIcon } from "./social-icons";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/cars", label: "Vehicles" },
  { href: "/#services", label: "Services" },
  { href: "/#contact", label: "Contact" },
];

export function SiteHeaderClient({
  instagramUrl,
  facebookUrl,
  businessHours,
}: {
  instagramUrl: string | null;
  facebookUrl: string | null;
  businessHours: BusinessHours[];
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const hasSocialLinks = instagramUrl || facebookUrl;

  return (
    <header className="border-b border-navy-800 bg-navy-950">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="text-lg font-semibold tracking-tight text-white">
          {BUSINESS.name}
        </Link>

        {/* Right-hand cluster: badge is always visible, on mobile and desktop alike */}
        <div className="flex items-center gap-3 sm:gap-6">
          <OpenStatusBadge hours={businessHours} />

          {/* Desktop nav */}
          <div className="hidden items-center gap-8 sm:flex">
            <nav className="flex items-center gap-6 text-sm">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-navy-100 transition-colors hover:text-accent-light"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {hasSocialLinks && (
              <div className="flex items-center gap-3 border-l border-navy-800 pl-6">
                {instagramUrl && (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="text-navy-100 transition-colors hover:text-accent-light"
                  >
                    <InstagramIcon className="h-5 w-5" />
                  </a>
                )}
                {facebookUrl && (
                  <a
                    href={facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                    className="text-navy-100 transition-colors hover:text-accent-light"
                  >
                    <FacebookIcon className="h-5 w-5" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-label="Toggle menu"
            className="text-navy-100 sm:hidden"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-6 w-6">
              {menuOpen ? (
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile panel */}
      {menuOpen && (
        <div className="border-t border-navy-800 px-4 py-4 sm:hidden">
          <nav className="flex flex-col gap-4 text-sm">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="text-navy-100 transition-colors hover:text-accent-light"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {hasSocialLinks && (
            <div className="mt-4 flex items-center gap-4 border-t border-navy-800 pt-4">
              {instagramUrl && (
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="text-navy-100"
                >
                  <InstagramIcon className="h-5 w-5" />
                </a>
              )}
              {facebookUrl && (
                <a
                  href={facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="text-navy-100"
                >
                  <FacebookIcon className="h-5 w-5" />
                </a>
              )}
            </div>
          )}
        </div>
      )}
    </header>
  );
}
