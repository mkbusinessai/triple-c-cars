import { BUSINESS } from "@/lib/business";
import type { BodyType, FuelType, Gearbox } from "@/types/database";

const priceFormatter = new Intl.NumberFormat(BUSINESS.locale, {
  style: "currency",
  currency: BUSINESS.currency,
  maximumFractionDigits: 0,
});

const mileageFormatter = new Intl.NumberFormat(BUSINESS.locale);

/** `vehicles.price` is stored in pence; this renders it as whole-pound GBP. */
export function formatPrice(pricePence: number): string {
  return priceFormatter.format(pricePence / 100);
}

export function formatMileage(mileage: number): string {
  return `${mileageFormatter.format(mileage)} miles`;
}

export const fuelTypeLabel: Record<FuelType, string> = {
  petrol: "Petrol",
  diesel: "Diesel",
  hybrid: "Hybrid",
  plug_in_hybrid: "Plug-in Hybrid",
  electric: "Electric",
};

export const gearboxLabel: Record<Gearbox, string> = {
  manual: "Manual",
  automatic: "Automatic",
};

export const bodyTypeLabel: Record<BodyType, string> = {
  hatchback: "Hatchback",
  saloon: "Saloon",
  estate: "Estate",
  suv: "SUV",
  coupe: "Coupe",
  convertible: "Convertible",
  mpv: "MPV",
  van: "Van",
  pickup: "Pickup",
};
