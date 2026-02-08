const express = require("express");
const multer = require("multer");
const pdfParse = require("pdf-parse");
const fs = require("fs");
const cors = require("cors");
const { MongoClient } = require("mongodb");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("client"));

const PORT = 3000;

/* MongoDB */
const client = new MongoClient(process.env.MONGO_URI);
let collection;

async function connectDB() {
  await client.connect();
  const db = client.db("rag_db");
  collection = db.collection("documents");
  console.log("MongoDB Connected");
}
connectDB();

/* Multer */
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + "-" + file.originalname)
});

const upload = multer({ storage });

/* Chunk Function */
function splitText(text, size = 500) {
  const chunks = [];
  for (let i = 0; i < text.length; i += size) {
    chunks.push(text.slice(i, i + size));
  }
  return chunks;
}

/* Upload PDF */
app.post("/upload", upload.single("pdf"), async (req, res) => {
  try {
    const buffer = fs.readFileSync(req.file.path);
    const pdfData = await pdfParse(buffer);

    const chunks = splitText(pdfData.text);

    const docs = chunks.map(chunk => ({
      text: chunk,
      fileName: req.file.originalname,
      createdAt: new Date()
    }));

    await collection.insertMany(docs);

    res.json({ message: "PDF processed and stored!" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Upload failed" });
  }
});

/* Search for Chat */
app.get("/chat", async (req, res) => {
  const question = req.query.q;

  const results = await collection.find({
    text: { $regex: question, $options: "i" }
  }).limit(3).toArray();

  let context = results.map(r => r.text).join("\n");

  res.json({
    answer: context || "No relevant data found in documents."
  });
});

app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`)
);
