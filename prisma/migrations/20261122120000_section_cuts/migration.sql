-- CAT: a student may submit a section early; the cut times are kept in order.
ALTER TABLE "MockAttempt" ADD COLUMN "sectionCuts" TIMESTAMP(3)[] DEFAULT ARRAY[]::TIMESTAMP(3)[];
