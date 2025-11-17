DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns 
    WHERE table_name='categories' AND column_name='language'
  ) THEN
ALTER TABLE "categories" DROP COLUMN "language";
END IF;
END$$;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_type WHERE typname = 'categories_language_enum') THEN
DROP TYPE "categories_language_enum";
END IF;
END$$;

CREATE TYPE "categories_language_enum" AS ENUM ('vi', 'kr', 'ja', 'en');


ALTER TABLE "categories"
  ADD COLUMN "language" "categories_language_enum" NOT NULL DEFAULT 'en';


DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns 
    WHERE table_name='guides' AND column_name='language'
  ) THEN
ALTER TABLE "guides" DROP COLUMN "language";
END IF;
END$$;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_type WHERE typname = 'guides_language_enum') THEN
DROP TYPE "guides_language_enum";
END IF;
END$$;

CREATE TYPE "guides_language_enum" AS ENUM ('vi', 'kr', 'ja', 'en');


ALTER TABLE "guides"
  ADD COLUMN "language" "guides_language_enum" NOT NULL DEFAULT 'en';


DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns 
    WHERE table_name='solutions' AND column_name='language'
  ) THEN
ALTER TABLE "solutions" DROP COLUMN "language";
END IF;
END$$;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_type WHERE typname = 'solutions_language_enum') THEN
DROP TYPE "solutions_language_enum";
END IF;
END$$;

CREATE TYPE "solutions_language_enum" AS ENUM ('vi', 'kr', 'ja', 'en');


ALTER TABLE "solutions"
  ADD COLUMN "language" "solutions_language_enum" NOT NULL DEFAULT 'en';

