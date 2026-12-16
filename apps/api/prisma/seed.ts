import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.BOOTSTRAP_OWNER_EMAIL?.toLowerCase().trim();
  const password = process.env.BOOTSTRAP_OWNER_PASSWORD;
  const name = process.env.BOOTSTRAP_OWNER_NAME?.trim() || "NexaFirm Owner";
  if (!email || !password || password.length < 14) {
    throw new Error("Set BOOTSTRAP_OWNER_EMAIL and a BOOTSTRAP_OWNER_PASSWORD of at least 14 characters.");
  }
  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.user.upsert({
    where: { email },
    update: {},
    create: { email, name, passwordHash, role: "OWNER" },
  });
  console.log("Owner account ensured. Remove bootstrap credentials from the environment after use.");
}

main().finally(async () => prisma.$disconnect());
