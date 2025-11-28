const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const {
  uploadFile,
  getStudentFiles,
  deleteFile
} = require("../controllers/studentController");

// ✅ Multer Storage Setup
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, "../uploads"));
  },
  filename: function (req, file, cb) {
    const uniqueName = Date.now() + "-" + file.originalname;
    cb(null, uniqueName);
  }
});

const upload = multer({ storage });

// ✅ Routes
router.post("/upload/:studentId", upload.single("file"), uploadFile);
router.get("/files/:studentId", getStudentFiles);
router.delete("/delete/:fileId", deleteFile);

module.exports = router;

