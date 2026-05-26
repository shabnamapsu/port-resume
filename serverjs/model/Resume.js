import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema({
  name: String,
  email: String,
  phone: String,
  title: String,
  fileName: String,
  filePath: String,
});

const Resume = mongoose.model("Resume", resumeSchema);

export default Resume;