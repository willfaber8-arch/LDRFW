import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Nothing to seed by default — accounts are created through the invite-only
  // signup flow, and the relationship config is created the first time either
  // person sets a reunion date. This script exists as a place to add fixtures
  // during local development if that's ever useful.
  const existing = await prisma.relationshipConfig.findFirst();
  if (!existing) {
    console.log("No relationship config yet — that's expected until someone sets a reunion date.");
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
