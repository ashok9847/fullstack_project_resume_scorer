import axios from "axios";
import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.join(__dirname, "../apps/api/.env") });

async function listModels() {
  const apiKey = process.env.NEBIUS_API_KEY;
  const baseUrl = process.env.NEBIUS_BASE_URL;

  console.log("Fetching models from:", baseUrl);
  try {
    const response = await axios.get(`${baseUrl}/models`, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
    });
    console.log("✅ Models found:");
    console.log(JSON.stringify(response.data, null, 2));
  } catch (err: any) {
    console.error("❌ Failed to fetch models:", err.response?.data || err.message);
  }
}

listModels();
