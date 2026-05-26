import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

import connectDB from "./config/db.js";
import Resume from "./model/Resume.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ================= MIDDLEWARE =================
app.use(cors());
app.use(express.json());

// ================= CONNECT DATABASE =================
connectDB();

// ================= __dirname FIX =================
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.resolve();

// ================= STATIC FOLDER =================
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ================= MULTER STORAGE =================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },

  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

// ================= HOME ROUTE =================
app.get("/", (req, res) => {
  res.json("Server Running ✅");
});

// ================= UPLOAD RESUME =================
app.post("/api/resume", upload.single("resume"), async (req, res) => {
  try {
    const newResume = new Resume({
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      title: req.body.title,
      fileName: req.file.filename,
      filePath: req.file.path,
    });

    await newResume.save();

    res.status(201).json({
      message: "Resume Uploaded ✅",
      data: newResume,
    });

  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
});

// ================= GET ALL RESUMES =================
app.get("/api/resume", async (req, res) => {
  try {
    const resumes = await Resume.find();

    res.status(200).json(resumes);

  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
});

// ================= VIEW RESUME =================
// ================= VIEW RESUME =================
app.get("/view-resume/:id", async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);

    if (!resume) {
      return res.status(404).send("Resume not found");
    }

    const filePath = path.resolve(resume.filePath);

    console.log("VIEW PATH:", filePath);

    if (!fs.existsSync(filePath)) {
      return res.status(404).send("File not found");
    }

    res.sendFile(filePath);

  } catch (error) {
    console.log(error);

    res.status(500).json({
      error: error.message,
    });
  }
});

// ================= DOWNLOAD RESUME =================
app.get("/download-resume/:id", async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);

    if (!resume) {
      return res.status(404).send("Resume not found");
    }

    const filePath = path.resolve(resume.filePath);

    console.log("DOWNLOAD PATH:", filePath);

    if (!fs.existsSync(filePath)) {
      return res.status(404).send("File not found");
    }

    res.download(filePath);

  } catch (error) {
    console.log(error);

    res.status(500).json({
      error: error.message,
    });
  }
});

// // ================= DOWNLOAD RESUME =================
// app.get("/download-resume/:id", async (req, res) => {
//   try {
//     const resume = await Resume.findById(req.params.id);

//     if (!resume) {
//       return res.status(404).send("Resume not found ❌");
//     }

//     const filePath = path.join(__dirname, resume.filePath);

//     // check file exists
//     if (!fs.existsSync(filePath)) {
//       return res.status(404).send("File not found ❌");
//     }

//     res.download(filePath);

//   } catch (error) {
//     res.status(500).json({
//       error: error.message,
//     });
//   }
// });
//==========DEPLOY-PROJECT================
app.use(express.static(path.join(__dirname,"/Portfoliyo/dist/")))
app.get('/./',(req,res)=>{
  res.sendFile(path.resolve(__dirname,"/Portfoliyo","dist","index.html"))
})
// ================= START SERVER =================
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});