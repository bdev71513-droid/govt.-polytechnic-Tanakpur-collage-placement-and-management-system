const express = require("express");
const router = express.Router();
const {
  registerStudent,
  loginStudent,
  uploadDocument,
  getDocuments,
  deleteDocument,
} = require("../controllers/studentController");
const multer = require("multer");
const path = require("path");

// Storage setup for multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname)),
});

const upload = multer({ storage });

// Routes
router.post("/register", registerStudent);
router.post("/login", loginStudent);
router.post("/upload", upload.single("file"), uploadDocument);
router.get("/documents/:studentId", getDocuments);
router.delete("/document/:id", deleteDocument);

module.exports = router;
app.get('/dashboard.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});
