BEGIN;

CREATE TYPE "RoomVisibility" AS ENUM ('public', 'private');
ALTER TABLE "Room"
  ALTER COLUMN "id" SET DEFAULT (gen_random_uuid())::text,
  ADD COLUMN "code" VARCHAR(8),
  ADD COLUMN "name" VARCHAR(60),
  ADD COLUMN "visibility" "RoomVisibility" NOT NULL DEFAULT 'public',
  ADD COLUMN "passwordHash" TEXT,
  ADD COLUMN "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Keep existing primary keys, membership foreign keys, tokens and revisions intact.
CREATE UNIQUE INDEX "Room_code_key" ON "Room"("code");
DO $$
DECLARE
  old_id TEXT;
  invitation TEXT;
BEGIN
  FOR old_id IN SELECT "id" FROM "Room" LOOP
    LOOP
      invitation := upper(left(gen_random_uuid()::text, 8));
      EXIT WHEN NOT EXISTS (SELECT 1 FROM "Room" WHERE "code" = invitation);
    END LOOP;
    UPDATE "Room"
       SET "code" = invitation,
           "name" = CASE WHEN old_id = 'demo' THEN 'Demo lobby' ELSE 'Migrated lobby' END,
           "createdAt" = COALESCE((SELECT min("joinedAt") FROM "Player" WHERE "roomId" = old_id), CURRENT_TIMESTAMP)
     WHERE "id" = old_id;
  END LOOP;
END $$;

ALTER TABLE "Room"
  ALTER COLUMN "code" SET NOT NULL,
  ALTER COLUMN "name" SET NOT NULL,
  ADD CONSTRAINT "Room_code_format" CHECK ("code" ~ '^[A-Z0-9]{8}$'),
  ADD CONSTRAINT "Room_password_visibility" CHECK (("visibility" = 'private') = ("passwordHash" IS NOT NULL));

COMMIT;
