"use client";

import { useState } from "react";
import { useUploadThing } from "@/lib/uploadthing";
import { Button } from "@/components/ui/button";
import { cn } from "cn";

type UploadEndpoint =
  | "profileImageUploader"
  | "recipeImageUploader"
  | "stepImageUploader";

type ImageUploadFieldProps = {
  /** Name of the hidden input that will carry the resulting image URL into the surrounding <form>. */
  name: string;
  endpoint: UploadEndpoint;
  defaultValue?: string | null;
  label?: string;
  className?: string;
};

/**
 * A file-picker that uploads straight to UploadThing and stores the resulting
 * URL in a hidden input, so it can be dropped into any existing
 * `<form action={serverAction}>` without changing how the form submits.
 */
export function ImageUploadField({
  name,
  endpoint,
  defaultValue,
  label,
  className,
}: ImageUploadFieldProps) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [error, setError] = useState<string | null>(null);

  const { startUpload, isUploading } = useUploadThing(endpoint, {
    onClientUploadComplete: (res) => {
      const uploaded = res?.[0];
      if (uploaded?.ufsUrl) {
        setUrl(uploaded.ufsUrl);
        setError(null);
      }
    },
    onUploadError: (uploadError) => {
      setError(uploadError.message);
    },
  });

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <input type="hidden" name={name} value={url} />

      {url && (
        <img
          src={url}
          alt={label ?? "Uploaded image"}
          className="w-full max-w-xs h-40 object-cover rounded-md border border-foreground/20"
        />
      )}

      <div className="flex items-center gap-2">
        <input
          type="file"
          accept="image/*"
          disabled={isUploading}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) {
              setError(null);
              startUpload([file]);
            }
          }}
          className="text-sm"
        />

        {url && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setUrl("")}
          >
            Remove
          </Button>
        )}
      </div>

      {isUploading && (
        <span className="text-xs text-muted-foreground">Uploading…</span>
      )}
      {error && <span className="text-xs text-destructive">{error}</span>}
    </div>
  );
}
