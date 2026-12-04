// app/recipes/[id]/page.tsx
import {
  getRecipeById,
  ownership,
  removeRecipe,
  getCommentsForRecipe, // NEW
  addComment, // NEW
  deleteComment, // NEW
} from "./actions";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth/server"; // NEW
import { CommentForm } from "./comment-form"; // NEW
import { CommentList } from "./comment-list"; // NEW

export const instant = false;
export default async function RecipePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [recipe, isOwner, comments, session] = await Promise.all([
    getRecipeById(id),
    ownership(id),
    getCommentsForRecipe(id), // NEW
    auth.getSession(), // NEW
  ]);
  const deleteRecipeWithId = removeRecipe.bind(null, id);
  const addCommentWithId = addComment.bind(null, id); // NEW
  const deleteCommentWithId = deleteComment.bind(null, id); // NEW

  if (!recipe) {
    notFound();
  }

  const currentUserId = session.data?.user?.id ?? null; // NEW

  return (
    <Suspense fallback={null}>
      <div className="max-w-3xl mx-auto p-6 flex flex-col gap-6">
        {recipe.imageUrl && (
          <img
            src={recipe.imageUrl}
            alt={recipe.title}
            className="w-full h-72 object-cover rounded-lg"
          />
        )}

        <div>
          <div className="flex items-center justify-between gap-4">
            <h1 className="text-4xl font-bold">{recipe.title}</h1>
            {isOwner && (
              <form action={deleteRecipeWithId}>
                <Button
                  type="submit"
                  variant="outline"
                  aria-label="Delete recipe"
                >
                  <u>Delete Recipe ✕</u>
                </Button>
              </form>
            )}
          </div>
          {recipe.description && (
            <p className="text-foreground/70 mt-2">{recipe.description}</p>
          )}
        </div>

        <div className="flex flex-wrap gap-4 text-sm text-foreground/70">
          {recipe.prepTimeMinutes != null && (
            <span>Prep: {recipe.prepTimeMinutes} min</span>
          )}
          {recipe.cookTimeMinutes != null && (
            <span>Cook: {recipe.cookTimeMinutes} min</span>
          )}
          {recipe.servings != null && <span>Servings: {recipe.servings}</span>}
          {recipe.difficulty && <span>Difficulty: {recipe.difficulty}</span>}
        </div>

        {recipe.recipeTags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {recipe.recipeTags.map((rt) => (
              <span
                key={rt.tag.id}
                className="px-3 py-1 rounded-full bg-foreground/10 text-xs"
              >
                {rt.tag.name}
              </span>
            ))}
          </div>
        )}

        <section>
          <h2 className="text-2xl font-semibold mb-2">Ingredients</h2>
          <ul className="list-disc list-inside flex flex-col gap-1">
            {recipe.ingredients.map((ingredient) => (
              <li key={ingredient.id}>
                {ingredient.quantity != null && `${ingredient.quantity} `}
                {ingredient.unit && `${ingredient.unit} `}
                {ingredient.name}
                {ingredient.notes && (
                  <span className="text-foreground/50">
                    {" "}
                    ({ingredient.notes})
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-2">Steps</h2>
          <ol className="flex flex-col gap-4">
            {recipe.steps.map((step) => (
              <li key={step.id} className="flex flex-col gap-2">
                <p>
                  <span className="font-semibold">
                    Step {step.stepNumber}:{" "}
                  </span>
                  {step.instruction}
                </p>
                {step.imageUrl && (
                  <img
                    src={step.imageUrl}
                    alt={`Step ${step.stepNumber}`}
                    className="w-full max-w-sm h-48 object-cover rounded-md"
                  />
                )}
              </li>
            ))}
          </ol>
        </section>

        {recipe.author && (
          <p className="text-sm text-foreground/50">
            By {recipe.author.name ?? recipe.author.email}
          </p>
        )}

        {/* NEW: comments section */}
        <section className="flex flex-col gap-4 border-t border-foreground/10 pt-6">
          <h2 className="text-2xl font-semibold">
            Comments {comments.length > 0 && `(${comments.length})`}
          </h2>

          {currentUserId ? (
            <CommentForm action={addCommentWithId} />
          ) : (
            <p className="text-sm text-foreground/60">
              <a href="/auth/sign-in" className="underline">
                Sign in
              </a>{" "}
              to leave a comment.
            </p>
          )}

          <CommentList
            comments={comments}
            currentUserId={currentUserId}
            onDelete={deleteCommentWithId}
          />
        </section>
      </div>
    </Suspense>
  );
}
