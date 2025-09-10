const axios = require("axios");

// Your actual Admin API access token
const ACCESS_TOKEN = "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";
const SHOP_NAME = "sneha-xeno-store.myshopify.com";

async function testShopifyConnection() {
  try {
    const response = await axios.get(
      `https://${SHOP_NAME}/admin/api/2025-07/customers.json`,
      {
        headers: {
          "X-Shopify-Access-Token": ACCESS_TOKEN,
          "Content-Type": "application/json"
        }
      }
    );

    console.log("✅ Connected to Shopify!");
    console.log("Number of customers:", response.data.customers.length);
    console.log("First customer:", response.data.customers[0]);
  } catch (err) {
    console.error("❌ Shopify connection failed:", err.response?.data || err.message);
  }
}

testShopifyConnection();
