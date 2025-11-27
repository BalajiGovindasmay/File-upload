import express from "express";
import cors from "cors";
import multer from "multer";
import fs from "fs";
import path from "path";

const app = express();
app.use(cors());
app.use(express.json());

app.use(express.json({ limit: "2gb" }));
app.use(express.urlencoded({ limit: "2gb", extended: true }));

const UPLOAD_DIR = "uploads";

// Create folder if not exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR);
}

// Storage setup
const storage = multer.diskStorage({
  destination: UPLOAD_DIR,
  filename: (_, file, cb) => {
    const unique = Date.now() + "-" + file.originalname.replace(/\s+/g, "_");
    cb(null, unique);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 200 * 1024 * 1024, // 200MB max
  },
});

// 1. POST /upload -> Upload large files
app.post("/upload", upload.single("file"), (req, res) => {
  res.json({
    message: "File uploaded successfully",
    file: {
      id: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      path: req.file.path,
      uploadedAt: new Date(),
    },
  });
});

// 2. GET /download/:id -> Download file by ID
app.get("/download/:id", (req, res) => {
  const fileId = req.params.id;
  const filePath = path.join(UPLOAD_DIR, fileId);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ message: "File not found" });
  }

  res.download(filePath);
});

// 3. GET /files -> List all uploaded files with metadata
app.get("/files", (req, res) => {
  fs.readdir(UPLOAD_DIR, (err, files) => {
    if (err) return res.status(500).json({ error: "Unable to read files" });

    const fileList = files.map((filename) => {
      const stats = fs.statSync(path.join(UPLOAD_DIR, filename));

      return {
        id: filename,
        size: stats.size,
        createdAt: stats.birthtime,
        type: filename.split(".").pop(),
        path: `/download/${filename}`,
      };
    });

    res.json(fileList);
  });
});

//--------------------------------------------------
app.listen(2000, () => {
  console.log("Server running on port 2000");
});