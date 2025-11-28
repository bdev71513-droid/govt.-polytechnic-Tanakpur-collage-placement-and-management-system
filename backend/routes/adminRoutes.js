// =============================
// 📁 routes/adminRoutes.js
// =============================

const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");

// 🔹 Fetch all students
router.get("/students", adminController.getAllStudents);

// 🔹 Update student by ID
router.put("/update/:id", adminController.updateStudent);

// 🔹 Delete student by ID
router.delete("/delete/:id", adminController.deleteStudent);

module.exports = router;
