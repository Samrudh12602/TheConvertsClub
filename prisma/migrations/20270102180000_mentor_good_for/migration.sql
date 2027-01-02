ALTER TABLE "MentorProfile" ADD COLUMN "goodFor" TEXT[] DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "MentorApplication" ADD COLUMN "examScores" TEXT;
ALTER TABLE "MentorApplication" ADD COLUMN "goodFor" TEXT[] DEFAULT ARRAY[]::TEXT[];
