import "dotenv/config";
import { prisma } from "./prismaClient";
import seedAdmin from "./seedAdmin";

async function run() {
  try {
    const createdAdmin = await seedAdmin();

    if (createdAdmin) {
      console.log(`Initial administrator "${createdAdmin.login}" created.`);
    } else {
      console.log("An administrator already exists. Skipping seed.");
    }
  } finally {
    await prisma.$disconnect();
  }
}

run().catch((error) => {
  console.error("Failed to seed initial administrator:", error);
  process.exit(1);
});
