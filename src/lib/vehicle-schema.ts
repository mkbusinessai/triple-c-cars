import { z } from "zod";

import { bodyTypeLabel, fuelTypeLabel, gearboxLabel } from "@/lib/vehicle-format";
import type { BodyType, FuelType, Gearbox, VehicleStatus } from "@/types/database";

const fuelTypes = Object.keys(fuelTypeLabel) as [FuelType, ...FuelType[]];
const gearboxes = Object.keys(gearboxLabel) as [Gearbox, ...Gearbox[]];
const bodyTypes = Object.keys(bodyTypeLabel) as [BodyType, ...BodyType[]];
const statuses: [VehicleStatus, ...VehicleStatus[]] = [
  "available",
  "reserved",
  "sold",
];

export const vehicleFormSchema = z.object({
  make: z.string().trim().min(1),
  model: z.string().trim().min(1),
  year: z.coerce.number().int().min(1900).max(2100),
  // Whole pounds — used-car pricing doesn't need pence precision, and this
  // sidesteps float rounding when converting to the stored pence integer.
  pricePounds: z.coerce.number().int().nonnegative(),
  mileage: z.coerce.number().int().nonnegative(),
  fuelType: z.enum(fuelTypes),
  gearbox: z.enum(gearboxes),
  bodyType: z.enum(bodyTypes),
  status: z.enum(statuses),
  // Unchecked checkboxes are simply absent from FormData, so this coerces
  // null/undefined to false rather than needing `.optional()`.
  featured: z.coerce.boolean(),
  description: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value ? value : null)),
});

export type VehicleFormValues = z.infer<typeof vehicleFormSchema>;
