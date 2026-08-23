"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { requireAdmin } from "@/lib/supabase/server";
import {
  storagePathFromPublicUrl,
  VEHICLE_PHOTOS_BUCKET,
} from "@/lib/supabase/storage";
import { vehicleFormSchema } from "@/lib/vehicle-schema";

export type VehicleFormState = { error: string } | undefined;

const newImageSchema = z.array(z.object({ url: z.url() }));

/**
 * Photos are uploaded client-side (see photo-uploader.tsx) so their progress
 * can be shown as each one finishes, ahead of the rest of the form. Their
 * resulting URLs travel to this action as a JSON hidden field rather than as
 * a second request.
 */
function parseNewImages(raw: FormDataEntryValue | null): { url: string }[] {
  if (typeof raw !== "string" || raw.length === 0) return [];
  try {
    const parsed = newImageSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

function parseVehicleFields(formData: FormData) {
  return vehicleFormSchema.safeParse({
    make: formData.get("make"),
    model: formData.get("model"),
    year: formData.get("year"),
    pricePounds: formData.get("pricePounds"),
    mileage: formData.get("mileage"),
    fuelType: formData.get("fuelType"),
    gearbox: formData.get("gearbox"),
    bodyType: formData.get("bodyType"),
    status: formData.get("status"),
    featured: formData.get("featured"),
    description: formData.get("description"),
  });
}

export async function createVehicle(
  _prevState: VehicleFormState,
  formData: FormData,
): Promise<VehicleFormState> {
  const { supabase } = await requireAdmin();

  const parsed = parseVehicleFields(formData);
  if (!parsed.success) {
    return { error: "Check the highlighted fields and try again." };
  }

  const { data: vehicle, error } = await supabase
    .from("vehicles")
    .insert({
      make: parsed.data.make,
      model: parsed.data.model,
      year: parsed.data.year,
      price: parsed.data.pricePounds * 100,
      mileage: parsed.data.mileage,
      fuel_type: parsed.data.fuelType,
      gearbox: parsed.data.gearbox,
      body_type: parsed.data.bodyType,
      status: parsed.data.status,
      featured: parsed.data.featured,
      description: parsed.data.description,
    })
    .select("id")
    .single();

  if (error || !vehicle) {
    console.error("createVehicle: insert failed", error);
    return { error: "Could not save the vehicle — try again." };
  }

  const images = parseNewImages(formData.get("newImages"));
  if (images.length > 0) {
    const { error: imagesError } = await supabase.from("vehicle_images").insert(
      images.map((image, index) => ({
        vehicle_id: vehicle.id,
        url: image.url,
        sort_order: index,
      })),
    );

    if (imagesError) {
      console.error("createVehicle: image insert failed", imagesError);
      return {
        error:
          "Vehicle saved, but its photos couldn't be attached — open it to add them again.",
      };
    }
  }

  redirect("/admin/vehicles");
}

export async function updateVehicle(
  vehicleId: string,
  _prevState: VehicleFormState,
  formData: FormData,
): Promise<VehicleFormState> {
  const { supabase } = await requireAdmin();

  const parsed = parseVehicleFields(formData);
  if (!parsed.success) {
    return { error: "Check the highlighted fields and try again." };
  }

  const { error } = await supabase
    .from("vehicles")
    .update({
      make: parsed.data.make,
      model: parsed.data.model,
      year: parsed.data.year,
      price: parsed.data.pricePounds * 100,
      mileage: parsed.data.mileage,
      fuel_type: parsed.data.fuelType,
      gearbox: parsed.data.gearbox,
      body_type: parsed.data.bodyType,
      status: parsed.data.status,
      featured: parsed.data.featured,
      description: parsed.data.description,
    })
    .eq("id", vehicleId);

  if (error) {
    console.error("updateVehicle: update failed", error);
    return { error: "Could not save changes — try again." };
  }

  const newImages = parseNewImages(formData.get("newImages"));
  if (newImages.length > 0) {
    const { count: existingCount } = await supabase
      .from("vehicle_images")
      .select("*", { count: "exact", head: true })
      .eq("vehicle_id", vehicleId);

    const { error: imagesError } = await supabase.from("vehicle_images").insert(
      newImages.map((image, index) => ({
        vehicle_id: vehicleId,
        url: image.url,
        sort_order: (existingCount ?? 0) + index,
      })),
    );

    if (imagesError) {
      console.error("updateVehicle: image insert failed", imagesError);
      return {
        error:
          "Changes saved, but the new photos couldn't be attached — try adding them again.",
      };
    }
  }

  redirect("/admin/vehicles");
}

export async function deleteVehicle(
  vehicleId: string,
): Promise<{ error: string } | undefined> {
  const { supabase } = await requireAdmin();

  // Fetch first: vehicle_images has ON DELETE CASCADE, so once the vehicle
  // row is gone, so is our only record of these images' storage paths.
  const { data: images } = await supabase
    .from("vehicle_images")
    .select("url")
    .eq("vehicle_id", vehicleId);

  const { error } = await supabase.from("vehicles").delete().eq("id", vehicleId);

  if (error) {
    console.error("deleteVehicle: delete failed", error);
    return { error: "Could not delete the vehicle — try again." };
  }

  const paths = (images ?? [])
    .map((image) => storagePathFromPublicUrl(image.url))
    .filter((path): path is string => path !== null);

  if (paths.length > 0) {
    const { error: storageError } = await supabase.storage
      .from(VEHICLE_PHOTOS_BUCKET)
      .remove(paths);

    // Not fatal — the listing is already gone, which is what matters. Worst
    // case is an orphaned file taking up storage space.
    if (storageError) {
      console.error("deleteVehicle: storage cleanup failed", storageError);
    }
  }
}

export async function deleteVehicleImage(
  imageId: string,
): Promise<{ error: string } | undefined> {
  const { supabase } = await requireAdmin();

  const { data: image } = await supabase
    .from("vehicle_images")
    .select("url")
    .eq("id", imageId)
    .maybeSingle();

  const { error } = await supabase.from("vehicle_images").delete().eq("id", imageId);

  if (error) {
    console.error("deleteVehicleImage: delete failed", error);
    return { error: "Could not remove the photo — try again." };
  }

  const path = image ? storagePathFromPublicUrl(image.url) : null;
  if (path) {
    const { error: storageError } = await supabase.storage
      .from(VEHICLE_PHOTOS_BUCKET)
      .remove([path]);

    if (storageError) {
      console.error("deleteVehicleImage: storage cleanup failed", storageError);
    }
  }
}
