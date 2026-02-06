const express = require("express");
const multer = require("multer");
const pdfParse = require("pdf-parse");
const fs = require("fs");
const cors = require("cors");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static("client"));

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + "-" + file.originalname)
});

const upload = multer({ storage });

let documents = [];

/* Upload PDF */
app.post("/upload", upload.single("pdf"), async (req, res) => {
  try {
    const dataBuffer = fs.readFileSync(req.file.path);
    const pdfData = await pdfParse(dataBuffer);

    documents.push({
      fileName: req.file.originalname,
      text: pdfData.text
    });

    res.json({ message: "PDF Uploaded Successfully" });
  } catch (err) {
    res.status(500).json({ error: "Error processing PDF" });
  }
});

/* Search */
app.get("/search", (req, res) => {
  const query = req.query.q || "";

  const results = documents.filter(doc =>
    doc.text.toLowerCase().includes(query.toLowerCase())
  );

  res.json(results);
});

app.listen(PORT, () =>
  console.log(`Server running at http://localhost:${PORT}`)
);
