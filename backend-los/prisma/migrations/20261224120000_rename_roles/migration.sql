-- Renames keep existing users. Does nothing on a new, empty database.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_enum e JOIN pg_type t ON t.oid = e.enumtypid WHERE t.typname = 'Role' AND e.enumlabel = 'SUPER_ADMIN') THEN
    ALTER TYPE "Role" RENAME VALUE 'SUPER_ADMIN' TO 'ADMIN';
    ALTER TYPE "Role" RENAME VALUE 'BORROWER' TO 'CUSTOMER';
  END IF;
END $$;
