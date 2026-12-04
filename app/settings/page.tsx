// app/settings/page.tsx
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { SettingsForm } from "./settings-form";

export const instant = false;

export default async function SettingsPage() {
  const { data: session } = await auth.getSession();

  if (!session?.user) {
    redirect("/auth/sign-in");
  }

  const user = session.user as typeof session.user & {
    username?: string | null;
    displayUsername?: string | null;
    image?: string | null;
  };

  return (
    <div className="max-w-xl mx-auto p-6 flex flex-col gap-10">
      <div>
        <h1 className="text-4xl font-bold">Account Settings</h1>
        <p className="text-foreground/70 mt-1">
          Update your profile picture and username.
        </p>
      </div>

      <SettingsForm
        user={{
          id: user.id,
          name: user.name ?? null,
          email: user.email,
          username: user.username ?? null,
          image: user.image ?? null,
        }}
      />
    </div>
  );
}
