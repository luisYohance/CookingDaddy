import { recipes } from "@/app/db/schema";
import { db } from "@/app/db/drizzle";
import { ilike } from "drizzle-orm";
import { Suspense } from "react";
import SearchBar from "./searchbar";

export const instant = false;

async function RecipesList({ query }: { query: string }) {
  const recipearray = await db
    .select()
    .from(recipes)
    .where(query ? ilike(recipes.title, `%${query}%`) : undefined);

  if (recipearray.length === 0) {
    return <p className="p-6 text-foreground/60">No recipes found.</p>;
  }

  return (
    <div
      id="recipes-container"
      className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 p-6"
    >
      {recipearray.map((i) => (
        <a
          key={i.id}
          className="rounded-lg border border-foreground/10 overflow-hidden bg-foreground/5 flex flex-col"
          href={`/recipes/${i.id}`}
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
        </a>
      ))}
    </div>
  );
}

export default async function RecipesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  return (
    <div className="p-6">
      <h1 className="text-6xl pb-5">Search for recipes</h1>
      <SearchBar />

      <Suspense fallback={null} key={q}>
        <RecipesList query={q ?? ""} />
      </Suspense>
    </div>
  );
}
