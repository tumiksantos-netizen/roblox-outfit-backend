const express = require("express");
const Groq = require("groq-sdk");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

app.post("/generate-outfit", async (req, res) => {
  const { prompt } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: "prompt is required" });
  }

  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "user",
          content: `You are a Roblox outfit designer. A player wants an outfit with this vibe: "${prompt}"

Generate a complete Roblox outfit using ONLY real, popular Roblox catalog items that actually exist.

Respond ONLY with valid JSON in this exact format, no extra text, no markdown backticks:
{
  "outfitName": "A creative name for this outfit",
  "vibe": "Short description of the style",
  "items": [
    { "slot": "Hat", "name": "Exact catalog item name", "catalogId": 123456789, "catalogUrl": "https://www.roblox.com/catalog/123456789" },
    { "slot": "Shirt", "name": "Exact catalog item name", "catalogId": 123456789, "catalogUrl": "https://www.roblox.com/catalog/123456789" },
    { "slot": "Pants", "name": "Exact catalog item name", "catalogId": 123456789, "catalogUrl": "https://www.roblox.com/catalog/123456789" },
    { "slot": "Face", "name": "Exact catalog item name", "catalogId": 123456789, "catalogUrl": "https://www.roblox.com/catalog/123456789" },
    { "slot": "Accessory", "name": "Exact catalog item name", "catalogId": 123456789, "catalogUrl": "https://www.roblox.com/catalog/123456789" }
  ],
  "totalEstimatedRobux": 500,
  "stylingTip": "A short tip on how to rock this outfit"
}`
        }
      ]
    });

    const raw = completion.choices[0].message.content;
    const clean = raw.replace(/```json|```/g, "").trim();
    const outfit = JSON.parse(clean);
    res.json({ success: true, outfit });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate outfit" });
  }
});

app.get("/", (req, res) => {
  res.json({ status: "Roblox Outfit AI Backend is running!" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
