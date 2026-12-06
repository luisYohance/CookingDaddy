// schema.ts
import {
  pgTable,
  pgSchema,
  uuid,
  varchar,
  text,
  integer,
  timestamp,
  boolean,
  pgEnum,
  real,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ---- Neon Auth's managed schema (read-only reference, not managed by your migrations) ----

const neonAuthSchema = pgSchema("neon_auth");

export const usersSync = neonAuthSchema.table("user", {
  id: uuid("id").primaryKey(),
  name: text("name"),
  email: text("email"),
  image: text("image"),
  emailVerified: boolean("emailVerified"),
  createdAt: timestamp("createdAt"),
  updatedAt: timestamp("updatedAt"),
});

// ---- Your app's schema ----

export const difficultyEnum = pgEnum("difficulty", ["easy", "medium", "hard"]);

export const recipes = pgTable("recipes", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  imageUrl: text("imageUrl"),

  authorId: uuid("authorId")
    .notNull()
    .references(() => usersSync.id, { onDelete: "cascade" }),

  prepTimeMinutes: integer("prepTimeMinutes"),
  cookTimeMinutes: integer("cookTimeMinutes"),
  servings: integer("servings"),
  difficulty: difficultyEnum("difficulty").default("medium"),

  isPublic: boolean("isPublic").notNull().default(true),

  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
});

export const ingredients = pgTable("ingredients", {
  id: uuid("id").primaryKey().defaultRandom(),
  recipeId: uuid("recipeId")
    .notNull()
    .references(() => recipes.id, { onDelete: "cascade" }),

  name: varchar("name", { length: 255 }).notNull(),
  quantity: real("quantity"),
  unit: varchar("unit", { length: 50 }),
  notes: text("notes"),
  sortOrder: integer("sortOrder").notNull().default(0),
});

export const steps = pgTable("steps", {
  id: uuid("id").primaryKey().defaultRandom(),
  recipeId: uuid("recipeId")
    .notNull()
    .references(() => recipes.id, { onDelete: "cascade" }),

  stepNumber: integer("stepNumber").notNull(),
  instruction: text("instruction").notNull(),
  imageUrl: text("imageUrl"),
});

export const tags = pgTable("tags", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 100 }).notNull().unique(),
});

export const recipeTags = pgTable("recipeTags", {
  recipeId: uuid("recipeId")
    .notNull()
    .references(() => recipes.id, { onDelete: "cascade" }),
  tagId: uuid("tagId")
    .notNull()
    .references(() => tags.id, { onDelete: "cascade" }),
});

// NEW: comments on a recipe
export const comments = pgTable("comments", {
  id: uuid("id").primaryKey().defaultRandom(),
  recipeId: uuid("recipeId")
    .notNull()
    .references(() => recipes.id, { onDelete: "cascade" }),
  authorId: uuid("authorId")
    .notNull()
    .references(() => usersSync.id, { onDelete: "cascade" }),

  content: text("content").notNull(),

  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
});

// ---- Relations ----

export const recipesRelations = relations(recipes, ({ one, many }) => ({
  author: one(usersSync, {
    fields: [recipes.authorId],
    references: [usersSync.id],
  }),
  ingredients: many(ingredients),
  steps: many(steps),
  recipeTags: many(recipeTags),
  comments: many(comments), // NEW
}));

export const ingredientsRelations = relations(ingredients, ({ one }) => ({
  recipe: one(recipes, {
    fields: [ingredients.recipeId],
    references: [recipes.id],
  }),
}));

export const stepsRelations = relations(steps, ({ one }) => ({
  recipe: one(recipes, {
    fields: [steps.recipeId],
    references: [recipes.id],
  }),
}));

export const recipeTagsRelations = relations(recipeTags, ({ one }) => ({
  recipe: one(recipes, {
    fields: [recipeTags.recipeId],
    references: [recipes.id],
  }),
  tag: one(tags, {
    fields: [recipeTags.tagId],
    references: [tags.id],
  }),
}));

// NEW: comments relations
export const commentsRelations = relations(comments, ({ one }) => ({
  recipe: one(recipes, {
    fields: [comments.recipeId],
    references: [recipes.id],
  }),
  author: one(usersSync, {
    fields: [comments.authorId],
    references: [usersSync.id],
  }),
}));
