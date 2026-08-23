/**
 * Static business details. Opening hours are *not* here — they live in the
 * `business_hours` table so staff can change them from the dashboard, and the
 * "open now" indicator reads from there.
 */
export const BUSINESS = {
  legalName: "Triple C Car Sales Ltd",
  name: "Triple C Car Sales",
  address: {
    line1: "Unit 6, Whitegates",
    line2: "Sproughton Road",
    town: "Ipswich",
    postcode: "IP1 5AN",
    country: "GB",
  },
  phone: "01473 741221",
  email: "triple.ccarsales@btconnect.com",
  timeZone: "Europe/London",
  currency: "GBP",
  locale: "en-GB",
} as const;

export const formattedAddress = [
  BUSINESS.address.line1,
  BUSINESS.address.line2,
  BUSINESS.address.town,
  BUSINESS.address.postcode,
].join(", ");
