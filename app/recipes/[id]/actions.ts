// app/recipes/[id]/actions.ts
"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/app/db/drizzle";
import { auth } from "@/lib/auth/server";
import {
  recipes,
  ingredients,
  steps,
  recipeTags,
  tags,
  usersSync,
} from "@/app/db/schema";
import { eq, asc, and } from "drizzle-orm";

export async function getRecipeById(id: string) {
  const recipeResult = await db
    .select()
    .from(recipes)
    .where(eq(recipes.id, id));

  const recipe = recipeResult[0];
  if (!recipe) return null;

  const [author, recipeIngredients, recipeSteps, recipeTagRows] =
    await Promise.all([
      db
        .select()
        .from(usersSync)
        .where(eq(usersSync.id, recipe.authorId))
        .then((rows) => rows[0] ?? null),

      db
        .select()
        .from(ingredients)
        .where(eq(ingredients.recipeId, id))
        .orderBy(asc(ingredients.sortOrder)),

      db
        .select()
        .from(steps)
        .where(eq(steps.recipeId, id))
        .orderBy(asc(steps.stepNumber)),

      db
        .select({
          recipeId: recipeTags.recipeId,
          tagId: recipeTags.tagId,
          tag: tags,
        })
        .from(recipeTags)
        .innerJoin(tags, eq(recipeTags.tagId, tags.id))
        .where(eq(recipeTags.recipeId, id)),
    ]);

  return {
    ...recipe,
    author,
    ingredients: recipeIngredients,
    steps: recipeSteps,
    recipeTags: recipeTagRows,
  };
}

export async function removeRecipe(id: string) {
  //recipeResult.authorId == auth id
  const { data: session } = await auth.getSession();

  if (session?.user) {
    await db
      .delete(recipes)
      .where(and(eq(recipes.id, id), eq(recipes.authorId, session.user.id)));
  }

  revalidatePath("/recipes");
  redirect("/recipes");
}

export async function ownership(id: string) {
  const { data: session } = await auth.getSession();
  if (!session?.user) return false;

  const result = await db
    .select({ id: recipes.id })
    .from(recipes)
    .where(and(eq(recipes.id, id), eq(recipes.authorId, session.user.id)))
    .limit(1);

  return result.length > 0;
}
