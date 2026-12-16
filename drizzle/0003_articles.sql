CREATE TABLE IF NOT EXISTS "articles" (
	"link_id" uuid PRIMARY KEY NOT NULL,
	"body" text NOT NULL,
	"site_origin" text,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
