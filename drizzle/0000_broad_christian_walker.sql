CREATE TABLE "tiktok_connections" (
	"id" varchar(64) PRIMARY KEY DEFAULT 'default' NOT NULL,
	"client_key" text NOT NULL,
	"client_secret" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"open_id" text,
	"scopes" text,
	"connected" text DEFAULT 'false' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "tiktok_connected_idx" ON "tiktok_connections" USING btree ("connected");