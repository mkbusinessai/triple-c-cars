import Link from "next/link";

import { BUSINESS, formattedAddress } from "@/lib/business";

export function Footer() {
  return (
    <footer id="contact" className="bg-navy-950 text-navy-100">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          <div>
            <p className="text-lg font-semibold text-white">{BUSINESS.name}</p>
            <p className="mt-2 text-sm">{formattedAddress}</p>
          </div>

          <div>
            <p className="text-sm font-medium uppercase tracking-wide text-navy-100/70">
              Contact
            </p>
            <ul className="mt-2 space-y-1 text-sm">
              {BUSINESS.phone && (
                <li>
                  <a
                    href={`tel:${BUSINESS.phone}`}
                    className="transition-colors hover:text-accent-light"
                  >
                    {BUSINESS.phone}
                  </a>
                </li>
              )}
              {BUSINESS.email && (
                <li>
                  <a
                    href={`mailto:${BUSINESS.email}`}
                    className="transition-colors hover:text-accent-light"
                  >
                    {BUSINESS.email}
                  </a>
                </li>
              )}
              {!BUSINESS.phone && !BUSINESS.email && (
                <li className="text-navy-100/60">Contact details coming soon</li>
              )}
            </ul>
          </div>

          <div>
            <p className="text-sm font-medium uppercase tracking-wide text-navy-100/70">
              Quick links
            </p>
            <ul className="mt-2 space-y-1 text-sm">
              <li>
                <Link href="/cars" className="transition-colors hover:text-accent-light">
                  Cars &amp; Vans for Sale
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-navy-800 pt-6 text-xs text-navy-100/60 sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {BUSINESS.legalName}
          </p>
          <Link href="/admin/login" className="transition-colors hover:text-navy-100">
            Staff Login
          </Link>
        </div>
      </div>
    </footer>
  );
}
