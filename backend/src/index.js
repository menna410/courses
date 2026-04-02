import "dotenv/config";
import { createApp } from "./app.js";
import { connectDB } from "./config/db.js";
import { seedDummyData } from "./data/seed.js";

const PORT = Number(process.env.PORT) || 5000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/online_course_platform";

if (!process.env.JWT_SECRET) {
  console.warn("Warning: JWT_SECRET is not set. Using insecure default for development only.");
  process.env.JWT_SECRET = "dev-only-insecure-secret-change-me";
}

async function main() {
  await connectDB(MONGODB_URI);
  await seedDummyData();
  
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`API listening on http://localhost:${PORT}`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
