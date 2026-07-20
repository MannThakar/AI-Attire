import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({
  adapter,
});

async function main() {
  await prisma.style.createMany({
    data: [
      {
        category_id: 1,
        title: "Coach or Consultant Portrait",
        sample_image: "/styles/02_STYLES_SUIT.png",
        prompt:
          "Create a professional portrait of a confident man standing in a bright office with glass walls, arms crossed, smiling naturally. Wearing a fitted blazer over a neutral shirt, with natural light coming from the side window. The background is softly blurred to highlight a calm, confident, and trustworthy personality, ideal for coaches or consultants.",
      },
      {
        category_id: 1,
        title: "Corporate Leadership",
        sample_image: "/styles/03_STYLES_SUIT.png",
        prompt:
          "Create a polished photo of a confident man in a navy suit with a subtle tie, standing beside a tall glass window overlooking a city skyline. The lighting is natural daylight with reflections on the window, giving a powerful yet approachable business presence",
      },
      {
        category_id: 1,
        title: "Portrait for LinkedIn",
        sample_image: "/styles/04_STYLES_SUIT.png",
        prompt:
          "Create a professional studio portrait of a confident man wearing a well-fitted navy blue suit and white shirt, subtle smile, short well-groomed hair, and trimmed beard. The background is softly blurred gray, lighting is even and natural, highlighting facial features. The overall look is clean, corporate, and authentic, perfect for a LinkedIn profile photo.",
      },
      {
        category_id: 2,
        title: "Friendly Doctor",
        sample_image: "/styles/01_STYLES_DOCTOR.png",
        prompt:
          "A friendly male family doctor in his late 30s standing near a clinic reception desk, welcoming smile, wearing a white coat over light gray scrubs, clean waiting room background with soft seating and plants blurred, warm diffused daylight, Sony A7IV with 50mm f/1.8, waist-up framing, inviting and trustworthy mood, photorealistic skin texture, natural shadows, professional healthcare branding photo, high resolution, soft warm color grading --ar 4:5.",
      },
      {
        category_id: 2,
        title: "Cardiologist with Stethoscope",
        sample_image: "/styles/02_STYLES_DOCTOR.png",
        prompt:
          "A cardiologist with salt-and-pepper hair and kind eyes, standing beside an ECG monitor, wearing a tailored white coat with a red stethoscope, hospital room background with monitor lights creating bokeh, low-key lighting with soft key and monitor glow, Nikon Z8 with 85mm f/1.4, half-body portrait with rule of thirds, calm and authoritative mood, ultra-realistic skin texture, natural shadows, editorial healthcare photography, sharp focus, high resolution --ar 4:5z",
      },
      {
        category_id: 2,
        title: "Doctor with clipboard",
        sample_image: "/styles/03_STYLES_DOCTOR.png",
        prompt:
          "A confident male physician in him late 30s holding a clipboard close to chest, slight smile, wearing a white coat over burgundy scrubs, wavy shoulder-length hair, bright clinic hallway background with clean lines, soft overhead lighting with gentle fill, Canon R6 Mark II with 85mm f/2, head-and-shoulders framing, polished professional mood, photorealistic skin texture, natural shadows, editorial quality, high resolution, sharp focus --ar 4:5",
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
