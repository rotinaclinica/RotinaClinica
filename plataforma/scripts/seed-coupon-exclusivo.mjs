// Cria o cupom da campanha exclusiva de dez/26: 50% no mensal (3 cobranças, ver lib/promocoes.ts).
// Grava no banco de DATABASE_URL. Em produção, só com ok de Lucas e Yan:
//   npx tsx --env-file=.env scripts/seed-coupon-exclusivo.mjs
const { PrismaClient } = await import("../app/generated/prisma/client.ts");
const { PrismaPg } = await import("@prisma/adapter-pg");
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

const mensal = await db.product.findUnique({ where: { slug: "assinatura-mensal" }, select: { id: true } });
if (!mensal) throw new Error("Produto assinatura-mensal não encontrado");

const data = {
  discountType: "PERCENT",
  discountValue: 50,
  active: true,
  expiresAt: new Date("2026-12-23T03:00:00Z"), // 22/12/2026 23h59 em Brasília
};
const c = await db.coupon.upsert({
  where: { code: "EXCLUSIVO50" },
  create: { code: "EXCLUSIVO50", ...data, products: { connect: [{ id: mensal.id }] } },
  update: { ...data, products: { set: [{ id: mensal.id }] } },
  include: { products: { select: { slug: true } } },
});
console.log(c.code, c.discountType, c.discountValue, c.expiresAt.toISOString(), c.products);
process.exit(0);
