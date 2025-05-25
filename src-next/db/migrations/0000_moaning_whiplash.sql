CREATE SCHEMA "example";
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "example"."user_entity" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	CONSTRAINT "user_entity_email_unique" UNIQUE("email")
);
