-- XAT: Part 1 (free switching) then a locked General Knowledge part.
ALTER TABLE "Mock" ADD COLUMN "lastPartMin" INTEGER;
ALTER TABLE "MockAttempt" ADD COLUMN "part2At" TIMESTAMP(3);
