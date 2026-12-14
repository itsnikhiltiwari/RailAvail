
require("dotenv").config();

const apiKey = process.env.RAILRADAR_API_KEY?.trim();

const url =
  "https://api.railradar.in/v1/trains/between/NDLS/MMCT?date=2026-11-20";

console.log("Key loaded:", !!apiKey);
console.log("Key length:", apiKey?.length);

fetch(url, {
  method: "GET",
  headers: {
    Authorization: `Bearer ${apiKey}`,
    Accept: "application/json"
  }
})
  .then(async (response) => {
    console.log("HTTP status:", response.status);
    console.log(await response.text());
  })
  .catch(console.error);
