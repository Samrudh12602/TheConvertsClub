-- What a mentor's card on the public mentors page says: applicants write it in the application form.
ALTER TABLE "MentorApplication" ADD COLUMN "bio" TEXT, ADD COLUMN "highlights" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "MentorProfile" ADD COLUMN "highlights" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
