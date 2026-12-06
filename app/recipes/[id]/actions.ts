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
  comments, // NEW
} from "@/app/db/schema";
import { eq, asc, and, desc } from "drizzle-orm";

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

export async function getCommentsForRecipe(recipeId: string) {
  const rows = await db
    .select({
      id: comments.id,
      content: comments.content,
      createdAt: comments.createdAt,
      authorId: comments.authorId,
      author: {
        id: usersSync.id,
        name: usersSync.name,
        email: usersSync.email,
        image: usersSync.image,
      },
    })
    .from(comments)
    .leftJoin(usersSync, eq(comments.authorId, usersSync.id))
    .where(eq(comments.recipeId, recipeId))
    .orderBy(desc(comments.createdAt));

  return rows;
}

export async function addComment(recipeId: string, formData: FormData) {
  const { data: session } = await auth.getSession();
  if (!session?.user) {
    throw new Error("You must be signed in to comment.");
  }

  const content = (formData.get("content") as string | null)?.trim();
  if (!content) {
    throw new Error("Comment cannot be empty.");
  }

  await db.insert(comments).values({
    recipeId,
    authorId: session.user.id,
    content,
  });

  revalidatePath(`/recipes/${recipeId}`);
}

export async function deleteComment(recipeId: string, formData: FormData) {
  const { data: session } = await auth.getSession();
  if (!session?.user) return;

  const commentId = formData.get("commentId") as string | null;
  if (!commentId) return;

  await db
    .delete(comments)
    .where(
      and(eq(comments.id, commentId), eq(comments.authorId, session.user.id)),
    );

  revalidatePath(`/recipes/${recipeId}`);
}
