CREATE TABLE "ams2027"."saved_matches" (
	"id" smallint PRIMARY KEY DEFAULT 1 NOT NULL,
	"answers" jsonb NOT NULL,
	"source" text NOT NULL,
	"your_talk" text NOT NULL,
	"saved_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "saved_matches_source" CHECK ("ams2027"."saved_matches"."source" in ('paste', 'api'))
);
