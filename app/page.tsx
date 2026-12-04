import { Suspense } from "react";
import { auth } from "@/lib/auth/server";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import Link from "next/link";
import { db } from "@/app/db/drizzle"; // NEW
import { recipes } from "@/app/db/schema"; // NEW
import { eq, desc } from "drizzle-orm"; // NEW
// Server components using auth methods must be rendered dynamically

async function YourRecipes({ userId }: { userId: string }) {
  const ownRecipes = await db
    .select()
    .from(recipes)
    .where(eq(recipes.authorId, userId))
    .orderBy(desc(recipes.createdAt));

  if (ownRecipes.length === 0) {
    return (
      <p className="px-6 pb-6 text-foreground/60">
        You haven&apos;t created any recipes yet.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 px-6 pb-6">
      {ownRecipes.map((recipe) => (
        <a
          key={recipe.id}
          className="rounded-lg border border-foreground/10 overflow-hidden bg-foreground/5 flex flex-col"
          href={`/recipes/${recipe.id}`}
        >
          <img
            src={recipe.imageUrl ?? "/placeholder.png"}
            alt={recipe.title}
            className="w-full h-48 object-cover"
          />
          <div className="p-4 flex flex-col gap-1">
            <h3 className="text-lg font-semibold">{recipe.title}</h3>
            <p className="text-sm text-foreground/70 line-clamp-3">
              {recipe.description}
            </p>
          </div>
        </a>
      ))}
    </div>
  );
}

async function SessionUI() {
  const { data: session } = await auth.getSession();

  if (!session)
    return (
      <div className="pt-6">
        <div className="m-4 justify-center items-center flex flex-col">
          <b className="text-4xl">
            <u>Welcome to CookingDaddy</u>
          </b>
          <p>
            Every chef's go-to site for sharing their most delicious dishes from
            any and all cuisines.
          </p>
          <p>
            The cookbook built on open-collaboration; register now to join the
            cooks over at CookingDaddy.
          </p>
        </div>
        <div className="w-full h-full flex justify-around items-center bg-foreground">
          <h1 className="text-background text-6xl">Do you smell</h1>
          <img
            className="h-full flex-shrink-0"
            src="/assets/logo.svg"
            alt="Logo"
          />
          <h1 className="text-background text-6xl">
            what <b>Daddy's</b> cookin'?
          </h1>
        </div>
      </div>
    );
  return (
    <div>
      <div
        id="banner"
        className="bg-foreground max-w-screen text-white mt-6 gap-6 p-6 flex items-center justify-start"
      >
        <Avatar className="size-30 md:size-60 shrink-0">
          <AvatarImage src={session.user.image} alt={session.user.name} />
          <AvatarFallback className="text-6xl md:text-8xl">
            {session.user.name.slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-base text-secondary md:text-lg">
            Let's get cookin',
          </h1>
          <h1 className="text-6xl text-secondary md:text-8xl font-semibold truncate">
            {session.user.name}
          </h1>
        </div>
      </div>
      <div className="flex my-4 items-center justify-start gap-6 p-6">
        <h1 className="text-4xl md:text-6xl w-full">Your Recipes</h1>
        <Link className="w-full" href="/create-recipe">
          <u>Create your own recipe</u>
        </Link>
      </div>

      <Suspense fallback={null}>
        <YourRecipes userId={session.user.id} />
      </Suspense>
    </div>
  );
}

export default function Home() {
  return (
    <div>
      <Suspense fallback={null}>
        <SessionUI />
      </Suspense>
    </div>
  );
}
