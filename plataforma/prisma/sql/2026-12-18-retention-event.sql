-- Retenção (18/12/2026): rodar em produção antes do deploy que usa lib/retencao.ts. Aditivo.
CREATE TABLE IF NOT EXISTS "RetentionEvent" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "reason" TEXT,
    "detail" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RetentionEvent_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "RetentionEvent_userId_type_idx" ON "RetentionEvent"("userId", "type");
CREATE INDEX IF NOT EXISTS "RetentionEvent_createdAt_idx" ON "RetentionEvent"("createdAt");
ALTER TABLE "RetentionEvent" ADD CONSTRAINT "RetentionEvent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
