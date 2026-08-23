"use client";

import Image from "next/image";
import { useState } from "react";

import { createClient } from "@/lib/supabase/client";
import {
  ALLOWED_PHOTO_TYPES,
  extensionFromMimeType,
  MAX_PHOTO_BYTES,
  VEHICLE_PHOTOS_BUCKET,
} from "@/lib/supabase/storage";

import { deleteVehicleImage } from "./actions";

type ExistingImage = { id: string; url: string };

type StagedImage = {
  clientId: string;
  status: "uploading" | "done" | "error";
  url?: string;
  path?: string;
  error?: string;
};

/**
 * Uploads happen client-side against Supabase Storage as soon as files are
 * picked, each tracked independently, rather than waiting for the whole form
 * to submit. Successful uploads are serialized into a hidden input so they
 * travel with the rest of the form to the create/update Server Action.
 */
export function PhotoUploader({
  folder,
  inputName,
  existingImages = [],
}: {
  folder: string;
  inputName: string;
  existingImages?: ExistingImage[];
}) {
  const [existing, setExisting] = useState(existingImages);
  const [staged, setStaged] = useState<StagedImage[]>([]);
  const [removingId, setRemovingId] = useState<string | null>(null);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;

    const supabase = createClient();

    for (const file of Array.from(files)) {
      const clientId = crypto.randomUUID();

      if (
        !ALLOWED_PHOTO_TYPES.includes(
          file.type as (typeof ALLOWED_PHOTO_TYPES)[number],
        )
      ) {
        setStaged((prev) => [
          ...prev,
          {
            clientId,
            status: "error",
            error: "Unsupported file type — use JPEG, PNG, WebP or AVIF.",
          },
        ]);
        continue;
      }

      if (file.size > MAX_PHOTO_BYTES) {
        setStaged((prev) => [
          ...prev,
          { clientId, status: "error", error: "File is over 10 MB." },
        ]);
        continue;
      }

      setStaged((prev) => [...prev, { clientId, status: "uploading" }]);

      const path = `${folder}/${crypto.randomUUID()}.${extensionFromMimeType(file.type)}`;

      const { data, error } = await supabase.storage
        .from(VEHICLE_PHOTOS_BUCKET)
        .upload(path, file, { contentType: file.type });

      if (error || !data) {
        setStaged((prev) =>
          prev.map((item) =>
            item.clientId === clientId
              ? { ...item, status: "error", error: "Upload failed — try again." }
              : item,
          ),
        );
        continue;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from(VEHICLE_PHOTOS_BUCKET).getPublicUrl(data.path);

      setStaged((prev) =>
        prev.map((item) =>
          item.clientId === clientId
            ? { ...item, status: "done", url: publicUrl, path: data.path }
            : item,
        ),
      );
    }
  }

  function removeStaged(clientId: string) {
    setStaged((prev) => {
      const target = prev.find((item) => item.clientId === clientId);
      if (target?.status === "done" && target.path) {
        // Nothing will ever reference this file if it's never saved — best
        // effort so it doesn't sit orphaned in the bucket.
        void createClient()
          .storage.from(VEHICLE_PHOTOS_BUCKET)
          .remove([target.path]);
      }
      return prev.filter((item) => item.clientId !== clientId);
    });
  }

  async function removeExisting(imageId: string) {
    setRemovingId(imageId);
    const result = await deleteVehicleImage(imageId);
    setRemovingId(null);

    if (result?.error) {
      window.alert(result.error);
      return;
    }

    setExisting((prev) => prev.filter((image) => image.id !== imageId));
  }

  const successfulUploads = staged.filter((item) => item.status === "done");

  return (
    <div>
      <input
        type="hidden"
        name={inputName}
        readOnly
        value={JSON.stringify(
          successfulUploads.map((item) => ({ url: item.url })),
        )}
      />

      {(existing.length > 0 || staged.length > 0) && (
        <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
          {existing.map((image) => (
            <div
              key={image.id}
              className="relative aspect-square overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100"
            >
              <Image
                src={image.url}
                alt=""
                fill
                sizes="150px"
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => removeExisting(image.id)}
                disabled={removingId === image.id}
                className="absolute right-1 top-1 rounded-full bg-black/60 px-2 py-1 text-xs text-white hover:bg-black/80 disabled:opacity-60"
              >
                {removingId === image.id ? "…" : "Remove"}
              </button>
            </div>
          ))}

          {staged.map((item) => (
            <div
              key={item.clientId}
              className="relative aspect-square overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100"
            >
              {item.url ? (
                <Image
                  src={item.url}
                  alt=""
                  fill
                  sizes="150px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center p-2 text-center text-xs text-zinc-500">
                  {item.status === "uploading" ? "Uploading…" : item.error}
                </div>
              )}

              {item.status !== "uploading" && (
                <button
                  type="button"
                  onClick={() => removeStaged(item.clientId)}
                  className="absolute right-1 top-1 rounded-full bg-black/60 px-2 py-1 text-xs text-white hover:bg-black/80"
                >
                  Remove
                </button>
              )}

              {item.status === "uploading" && (
                <div className="absolute inset-x-0 bottom-0 h-1 overflow-hidden bg-white/40">
                  <div className="h-full w-1/3 animate-pulse bg-zinc-900" />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <label className="mt-4 flex cursor-pointer items-center justify-center rounded-lg border border-dashed border-zinc-300 px-4 py-6 text-center text-sm text-zinc-500 hover:border-zinc-400 hover:text-zinc-700">
        <span>Add photos (JPEG, PNG, WebP or AVIF, up to 10 MB each)</span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple
          className="hidden"
          onChange={(event) => {
            void handleFiles(event.target.files);
            event.target.value = "";
          }}
        />
      </label>
    </div>
  );
}
