"use client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { createRecipe } from "./actions";
import { Button } from "@/components/ui/button";
import { ImageUploadField } from "@/components/uploadthing/image-upload-field"; // NEW
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const difficultyarray = [
  { label: "Easy", value: "easy" },
  { label: "Medium", value: "medium" },
  { label: "Hard", value: "hard" },
];

let rowIdCounter = 0;
const nextId = () => rowIdCounter++;

export default function NewRecipePage() {
  const [ingredientRows, setIngredientRows] = useState([nextId()]);
  const [stepRows, setStepRows] = useState([nextId()]);

  const addIngredient = () => setIngredientRows((rows) => [...rows, nextId()]);
  const removeIngredient = (id: number) =>
    setIngredientRows((rows) => rows.filter((rowId) => rowId !== id));

  const addStep = () => setStepRows((rows) => [...rows, nextId()]);
  const removeStep = (id: number) =>
    setStepRows((rows) => rows.filter((rowId) => rowId !== id));

  return (
    <div className="new-recipe-container p-6 w-full justify-center flex">
      <div className="w-full max-w-md">
        <form action={createRecipe}>
          <FieldGroup>
            <FieldSet>
              <FieldLegend>Create your recipe</FieldLegend>
              <FieldDescription>
                Share your recipe with all the millions of Chef's out there!
              </FieldDescription>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="title">Recipe Title</FieldLabel>
                  <Input
                    className="border-foreground border-1"
                    id="title"
                    name="title"
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="description">Description</FieldLabel>
                  <Textarea
                    className="border-foreground border-1"
                    id="description"
                    name="description"
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="imageUrl">Recipe Photo</FieldLabel>
                  {/* CHANGED: was a raw "Image URL" text input, now an UploadThing upload
                      that writes the resulting URL into a hidden `imageUrl` field. */}
                  <ImageUploadField
                    name="imageUrl"
                    endpoint="recipeImageUploader"
                    label="Recipe photo"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="prepTimeMinutes">
                    Prep Time (minutes)
                  </FieldLabel>
                  <Input
                    className="border-foreground border-1"
                    id="prepTimeMinutes"
                    name="prepTimeMinutes"
                    type="number"
                    inputMode="numeric"
                    pattern="[0-9]"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="cookTimeMinutes">
                    Cook Time (minutes)
                  </FieldLabel>
                  <Input
                    className="border-foreground border-1"
                    id="cookTimeMinutes"
                    name="cookTimeMinutes"
                    type="number"
                    inputMode="numeric"
                    pattern="[0-9]"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="servings">Servings</FieldLabel>
                  <Input
                    className="border-foreground border-1"
                    id="servings"
                    name="servings"
                    type="number"
                    inputMode="numeric"
                    pattern="[0-9]"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="difficulty">Difficulty</FieldLabel>
                  <Select name="difficulty" defaultValue="medium">
                    <SelectTrigger id="difficulty" className="bg-foreground/10">
                      <SelectValue placeholder="Select difficulty" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {difficultyarray.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.value}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>

                <Field>
                  <FieldLabel htmlFor="ingredients">Ingredients</FieldLabel>
                  <div id="ingredients" className="flex flex-col gap-3">
                    {ingredientRows.map((rowId) => (
                      <div key={rowId} className="flex gap-2 items-center">
                        <Input
                          className="border-foreground border-1"
                          name="ingredientName"
                          type="text"
                          placeholder="Name"
                        />
                        <Input
                          className="border-foreground border-1"
                          name="ingredientQuantity"
                          type="number"
                          inputMode="numeric"
                          pattern="[0-9]"
                          placeholder="Quantity"
                        />
                        <Input
                          className="border-foreground border-1"
                          name="ingredientUnit"
                          type="text"
                          placeholder="Units"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => removeIngredient(rowId)}
                          disabled={ingredientRows.length === 1}
                          aria-label="Remove ingredient"
                        >
                          ✕
                        </Button>
                      </div>
                    ))}
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    className="mt-2 w-fit"
                    onClick={addIngredient}
                  >
                    + Add Ingredient
                  </Button>
                </Field>

                <Field>
                  <FieldLabel htmlFor="steps">Steps</FieldLabel>
                  <div id="steps" className="flex flex-col gap-3">
                    {stepRows.map((rowId, i) => (
                      <div key={rowId} className="flex gap-2 items-start">
                        <span className="pt-2 text-sm text-muted-foreground">
                          {i + 1}.
                        </span>
                        <div className="flex flex-col gap-2 flex-1">
                          <Textarea
                            className="border-foreground border-1"
                            name="stepInstruction"
                          />
                          {/* NEW: optional photo for this step */}
                          <ImageUploadField
                            name="stepImageUrl"
                            endpoint="stepImageUploader"
                            label={`Step ${i + 1} photo`}
                          />
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => removeStep(rowId)}
                          disabled={stepRows.length === 1}
                          aria-label="Remove step"
                        >
                          ✕
                        </Button>
                      </div>
                    ))}
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    className="mt-2 w-fit"
                    onClick={addStep}
                  >
                    + Add Step
                  </Button>
                </Field>
              </FieldGroup>

              <Button type="submit" className="mt-6 w-full">
                Create Recipe
              </Button>
            </FieldSet>
          </FieldGroup>
        </form>
      </div>
    </div>
  );
}
