import { Input } from "@/components/ui/input";
import { usersSync } from "@/app/db/schema";
import { eq } from "drizzle-orm";
import { db } from "@/app/db/drizzle";
import { recipes } from "@/app/db/schema";
import { Suspense } from "react";
async function RecipesList() {
  const recipearray = await db.select().from(recipes);

  return (
    <div
      id="recipes-container"
      className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 p-6"
    >
      {recipearray.map((i) => (
        <div
          key={i.id}
          className="rounded-lg border border-foreground/10 overflow-hidden bg-foreground/5 flex flex-col"
        >
          <img
            src={i.imageUrl ?? "/placeholder.png"}
            alt={i.title}
            className="w-full h-48 object-cover"
          />
          <div className="p-4 flex flex-col gap-1">
            <h3 className="text-lg font-semibold">{i.title}</h3>
            <p className="text-sm text-foreground/70 line-clamp-3">
              {i.description}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function RecipesPage() {
  return (
    <div className="p-6">
      <h1 className="text-6xl">Search for recipes</h1>
      <Input
        className="inline-block border-1 border-foreground bg-foreground/10"
        placeholder="Search for new recipes"
      />

      <Suspense fallback={null}>
        <RecipesList />
      </Suspense>
    </div>
  );
}
