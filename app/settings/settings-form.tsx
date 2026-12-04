"use client";

import { useState, useTransition, type FormEvent } from "react";
import { authClient } from "@/lib/auth/client";
import { useUploadThing } from "@/lib/uploadthing";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";

type SettingsUser = {
  id: string;
  name: string | null;
  email: string;
  username: string | null;
  image: string | null;
};

export function SettingsForm({ user }: { user: SettingsUser }) {
  const [image, setImage] = useState(user.image);
  const [username, setUsername] = useState(user.username ?? "");
  const [isSavingUsername, startUsernameTransition] = useTransition();

  const { startUpload, isUploading } = useUploadThing("profileImageUploader", {
    onClientUploadComplete: (res) => {
      const uploaded = res?.[0];
      const url = uploaded?.ufsUrl;
      if (!url) return;

      authClient
        .updateUser({ image: url })
        .then(({ error }) => {
          if (error) {
            toast.error(error.message ?? "Could not update profile picture.");
            return;
          }
          setImage(url);
          toast.success("Profile picture updated.");
        })
        .catch(() => {
          toast.error("Could not update profile picture.");
        });
    },
    onUploadError: (error) => {
      toast.error(`Upload failed: ${error.message}`);
    },
  });

  function handleUsernameSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmed = username.trim();
    if (trimmed.length < 3) {
      toast.error("Username must be at least 3 characters.");
      return;
    }

    startUsernameTransition(async () => {
      const { error } = await authClient.updateUser({ username: trimmed });

      if (error) {
        toast.error(error.message ?? "Could not update username.");
        return;
      }

      setUsername(trimmed);
      toast.success("Username updated.");
    });
  }

  const initials = (username || user.name || user.email)
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex flex-col gap-10">
      <Toaster />

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Profile picture</h2>

        <div className="flex items-center gap-4">
          <Avatar size="lg" className="size-20">
            <AvatarImage
              src={image ?? undefined}
              alt={username || user.name || user.email}
            />
            <AvatarFallback className="text-lg">{initials}</AvatarFallback>
          </Avatar>

          <div className="flex flex-col gap-2">
            <input
              type="file"
              accept="image/*"
              disabled={isUploading}
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) startUpload([file]);
              }}
              className="text-sm"
            />
            {isUploading && (
              <span className="text-xs text-muted-foreground">Uploading…</span>
            )}
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Username</h2>

        <form onSubmit={handleUsernameSubmit} className="flex flex-col gap-4">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="username">Username</FieldLabel>
              <Input
                id="username"
                name="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                className="border-foreground border-1"
                minLength={3}
                maxLength={32}
                required
              />
              <FieldDescription>
                This is shown across CookingDaddy instead of your email.
              </FieldDescription>
            </Field>
          </FieldGroup>

          <Button type="submit" disabled={isSavingUsername} className="w-fit">
            {isSavingUsername ? "Saving…" : "Save username"}
          </Button>
        </form>
      </section>
    </div>
  );
}
