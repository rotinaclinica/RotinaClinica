-- Medição de anúncios (21/12/2026): dados do navegador do comprador até a confirmação do
-- pagamento, para a compra chegar à Meta como compra do site (lib/meta/capi.ts). Aditivo.
-- O código funciona sem a tabela (a compra segue sendo enviada como antes).
CREATE TABLE IF NOT EXISTS "OrderTracking" (
    "orderId" TEXT NOT NULL,
    "fbp" TEXT,
    "fbc" TEXT,
    "ip" TEXT,
    "userAgent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OrderTracking_pkey" PRIMARY KEY ("orderId"),
    CONSTRAINT "OrderTracking_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "OrderTracking_createdAt_idx" ON "OrderTracking"("createdAt");
-- Mesmo padrão das outras tabelas: sem acesso pela API pública do Supabase
ALTER TABLE "OrderTracking" ENABLE ROW LEVEL SECURITY;
