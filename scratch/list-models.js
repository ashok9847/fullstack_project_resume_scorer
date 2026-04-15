const axios = require("axios");

async function listModels() {
  const apiKey = "v1.CmMKHHN0YXRpY2tleS1lMDBicDVxMzlhYXI1NWQyMzUSIXNlcnZpY2VhY2NvdW50LWUwMGdoODhtaHJobWNzZGE2MjIMCKms-s0GEOPDrYYBOgsIpq-SmQcQwPXJJ0ACWgNlMDA.AAAAAAAAAAFdkuhd0caXopgaQO3yBdQr86qWvmdThG0LLCRp_mVOpZc9e_vLou32gfKWRl6RIKECDeoojc8X5TQraBla8nAB";
  const baseUrl = "https://api.tokenfactory.nebius.com/v1";

  console.log("Fetching models from:", baseUrl);
  try {
    const response = await axios.get(`${baseUrl}/models?verbose=true`, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
    });
    console.log("✅ Models found:");
    const modelIds = response.data.data.map(m => m.id);
    console.log(modelIds);
  } catch (err) {
    console.error("❌ Failed to fetch models:", err.response?.data || err.message);
  }
}

listModels();
