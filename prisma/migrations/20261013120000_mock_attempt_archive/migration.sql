-- CreateTable
CREATE TABLE "MockAttemptArchive" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "mockId" TEXT NOT NULL,
    "mockTitle" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL,
    "submittedAt" TIMESTAMP(3),
    "score" DOUBLE PRECISION,
    "correctCount" INTEGER,
    "wrongCount" INTEGER,
    "skippedCount" INTEGER,
    "tabSwitches" INTEGER NOT NULL DEFAULT 0,
    "responses" JSONB NOT NULL,
    "creditRestored" BOOLEAN NOT NULL,
    "reason" TEXT NOT NULL,
    "resetById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MockAttemptArchive_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MockAttemptArchive_userId_createdAt_idx" ON "MockAttemptArchive"("userId", "createdAt");
