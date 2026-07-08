import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({
  adapter,
});

async function main() {
  await prisma.categories.createMany({
    data: [
      {
        title: "Business Suit",
        slug: "business-suit",
        thumbnail: "/categories/01_BUSINESS_SUIT.png",
      },
      {
        title: "Doctor",
        slug: "doctor",
        thumbnail: "/categories/02_DOCTOR.png",
      },
      {
        title: "Classic Black and White",
        slug: "classic-black-and-white",
        thumbnail: "/categories/03_CLASSIC_BLACK_AND_WHITE.png",
      },
      {
        title: "Traditional Wear",
        slug: "traditional-wear",
        thumbnail: "/categories/04_TRADITIONAL_WEAR.png",
      },
      {
        title: "Outdoor Casual",
        slug: "outdoor-casual",
        thumbnail: "/categories/05_OUTDOOR_CASUAL.png",
      },
      {
        title: "Army Uniform",
        slug: "army-uniform",
        thumbnail: "/categories/07_ARMY.png",
      },
    ],
    skipDuplicates: true,
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
