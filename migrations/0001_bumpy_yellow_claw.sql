CREATE TABLE "comments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"recipeId" uuid NOT NULL,
	"authorId" text NOT NULL,
	"content" text NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "recipe_tags" RENAME TO "recipeTags";--> statement-breakpoint
ALTER TABLE "neon_auth"."users_sync" RENAME TO "user";--> statement-breakpoint
ALTER TABLE "ingredients" RENAME COLUMN "recipe_id" TO "recipeId";--> statement-breakpoint
ALTER TABLE "ingredients" RENAME COLUMN "sort_order" TO "sortOrder";--> statement-breakpoint
ALTER TABLE "recipeTags" RENAME COLUMN "recipe_id" TO "recipeId";--> statement-breakpoint
ALTER TABLE "recipeTags" RENAME COLUMN "tag_id" TO "tagId";--> statement-breakpoint
ALTER TABLE "recipes" RENAME COLUMN "image_url" TO "imageUrl";--> statement-breakpoint
ALTER TABLE "recipes" RENAME COLUMN "author_id" TO "authorId";--> statement-breakpoint
ALTER TABLE "recipes" RENAME COLUMN "prep_time_minutes" TO "prepTimeMinutes";--> statement-breakpoint
ALTER TABLE "recipes" RENAME COLUMN "cook_time_minutes" TO "cookTimeMinutes";--> statement-breakpoint
ALTER TABLE "recipes" RENAME COLUMN "is_public" TO "isPublic";--> statement-breakpoint
ALTER TABLE "recipes" RENAME COLUMN "created_at" TO "createdAt";--> statement-breakpoint
ALTER TABLE "recipes" RENAME COLUMN "updated_at" TO "updatedAt";--> statement-breakpoint
ALTER TABLE "steps" RENAME COLUMN "recipe_id" TO "recipeId";--> statement-breakpoint
ALTER TABLE "steps" RENAME COLUMN "step_number" TO "stepNumber";--> statement-breakpoint
ALTER TABLE "steps" RENAME COLUMN "image_url" TO "imageUrl";--> statement-breakpoint
ALTER TABLE "neon_auth"."user" RENAME COLUMN "created_at" TO "createdAt";--> statement-breakpoint
ALTER TABLE "neon_auth"."user" RENAME COLUMN "updated_at" TO "updatedAt";--> statement-breakpoint
ALTER TABLE "ingredients" DROP CONSTRAINT "ingredients_recipe_id_recipes_id_fk";
--> statement-breakpoint
ALTER TABLE "recipeTags" DROP CONSTRAINT "recipe_tags_recipe_id_recipes_id_fk";
--> statement-breakpoint
ALTER TABLE "recipeTags" DROP CONSTRAINT "recipe_tags_tag_id_tags_id_fk";
--> statement-breakpoint
ALTER TABLE "recipes" DROP CONSTRAINT "recipes_author_id_users_sync_id_fk";
--> statement-breakpoint
ALTER TABLE "steps" DROP CONSTRAINT "steps_recipe_id_recipes_id_fk";
--> statement-breakpoint
ALTER TABLE "neon_auth"."user" ADD COLUMN "emailVerified" boolean;--> statement-breakpoint
ALTER TABLE "comments" ADD CONSTRAINT "comments_recipeId_recipes_id_fk" FOREIGN KEY ("recipeId") REFERENCES "public"."recipes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comments" ADD CONSTRAINT "comments_authorId_user_id_fk" FOREIGN KEY ("authorId") REFERENCES "neon_auth"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ingredients" ADD CONSTRAINT "ingredients_recipeId_recipes_id_fk" FOREIGN KEY ("recipeId") REFERENCES "public"."recipes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recipeTags" ADD CONSTRAINT "recipeTags_recipeId_recipes_id_fk" FOREIGN KEY ("recipeId") REFERENCES "public"."recipes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recipeTags" ADD CONSTRAINT "recipeTags_tagId_tags_id_fk" FOREIGN KEY ("tagId") REFERENCES "public"."tags"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recipes" ADD CONSTRAINT "recipes_authorId_user_id_fk" FOREIGN KEY ("authorId") REFERENCES "neon_auth"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "steps" ADD CONSTRAINT "steps_recipeId_recipes_id_fk" FOREIGN KEY ("recipeId") REFERENCES "public"."recipes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "neon_auth"."user" DROP COLUMN "deleted_at";