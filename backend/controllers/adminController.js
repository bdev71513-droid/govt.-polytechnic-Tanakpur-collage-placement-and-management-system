// =============================
// 🧠 controllers/adminController.js
// =============================

const db = require("../config/db");
const fs = require("fs");

// 🔹 Get all students
exports.getAllStudents = (req, res) => {
  const query = `SELECT * FROM students`;
  db.all(query, [], (err, rows) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ message: "Error fetching students" });
    }
    res.json(rows);
  });
};

// 🔹 Update student by ID
exports.updateStudent = (req, res) => {
  const { id } = req.params;
  const { name, email, mobile } = req.body;

  const query = `UPDATE students SET name = ?, email = ?, mobile = ? WHERE id = ?`;
  db.run(query, [name, email, mobile, id], function (err) {
    if (err) {
      console.error("Error updating student:", err);
      return res.status(500).json({ message: "Error updating student" });
    }
    res.json({ message: "Student updated successfully" });
  });
};

// 🔹 Delete student by ID
exports.deleteStudent = (req, res) => {
  const { id } = req.params;

  // First, find student’s document file (if any)
  const findQuery = `SELECT document_path FROM students WHERE id = ?`;
  db.get(findQuery, [id], (err, row) => {
    if (err) {
      console.error("Error finding student:", err);
      return res.status(500).json({ message: "Error finding student" });
    }

    // If file exists, delete from uploads folder
    if (row && row.document_path && fs.existsSync(row.document_path)) {
      fs.unlinkSync(row.document_path);
    }

    // Then delete student record
    const deleteQuery = `DELETE FROM students WHERE id = ?`;
    db.run(deleteQuery, [id], function (err) {
      if (err) {
        console.error("Error deleting student:", err);
        return res.status(500).json({ message: "Error deleting student" });
      }
      res.json({ message: "Student deleted successfully" });
    });
  });
};
