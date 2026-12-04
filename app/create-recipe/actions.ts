"use server";

import { db } from "@/app/db/drizzle";
import { recipes, ingredients, steps } from "@/app/db/schema";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server"; // adjust to your Neon Auth setup

export async function createRecipe(formData: FormData) {
  const { data: session } = await auth.getSession();
  const user = session.user;
  if (!session || !user) {
    throw new Error("You must be signed in to create a recipe.");
  }
  const authorId = user.id;

  const title = formData.get("title") as string | null;
  const description = formData.get("description") as string | null;
  const imageUrl = (formData.get("imageUrl") as string | null) || null; // CHANGED: now populated by UploadThing, can be empty string
  const prepTimeMinutes = Number(formData.get("prepTimeMinutes")) || null;
  const cookTimeMinutes = Number(formData.get("cookTimeMinutes")) || null;
  const servings = Number(formData.get("servings")) || null;
  const difficulty = formData.get("difficulty") as
    | "easy"
    | "medium"
    | "hard"
    | null;

  if (!title?.trim() || !description?.trim()) {
    throw new Error("Title and description are required.");
  }

  const ingredientNames = formData.getAll("ingredientName") as string[];
  const ingredientQuantities = formData.getAll(
    "ingredientQuantity",
  ) as string[];
  const ingredientUnits = formData.getAll("ingredientUnit") as string[];

  const stepInstructions = formData.getAll("stepInstruction") as string[];
  const stepImageUrls = formData.getAll("stepImageUrl") as string[]; // NEW

  const [newRecipe] = await db
    .insert(recipes)
    .values({
      title,
      description,
      imageUrl,
      authorId,
      prepTimeMinutes,
      cookTimeMinutes,
      servings,
      difficulty: difficulty ?? "medium",
    })
    .returning();

  if (ingredientNames.length > 0) {
    const ingredientRows = ingredientNames
      .map((name, i) => ({
        recipeId: newRecipe.id,
        name,
        quantity: ingredientQuantities[i]
          ? Number(ingredientQuantities[i])
          : null,
        unit: ingredientUnits[i] || null,
        sortOrder: i,
      }))
      .filter((ing) => ing.name?.trim());

    if (ingredientRows.length > 0) {
      await db.insert(ingredients).values(ingredientRows);
    }
  }

  if (stepInstructions.length > 0) {
    const stepRows = stepInstructions
      .map((instruction, i) => ({
        recipeId: newRecipe.id,
        stepNumber: i + 1,
        instruction,
        imageUrl: stepImageUrls[i] || null, // NEW
      }))
      .filter((s) => s.instruction?.trim());

    if (stepRows.length > 0) {
      await db.insert(steps).values(stepRows);
    }
  }

  redirect(`/recipes/${newRecipe.id}`);
}
