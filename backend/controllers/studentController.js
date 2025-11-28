const db = require("../config/db");
const fs = require("fs");
const path = require("path");

// ✅ Upload File
exports.uploadFile = (req, res) => {
  const { studentId } = req.params;

  if (!req.file) {
    return res.status(400).json({ message: "No file uploaded" });
  }

  const { filename } = req.file;
  const filePath = `/uploads/${filename}`;

  const query = `INSERT INTO files (student_id, file_name, file_path) VALUES (?, ?, ?)`;
  db.run(query, [studentId, filename, filePath], function (err) {
    if (err) {
      console.error("❌ Error saving file:", err);
      return res.status(500).json({ message: "DB Error while saving file" });
    }
    res.status(201).json({ message: "File uploaded successfully", id: this.lastID });
  });
};

// ✅ Get All Files for a Student
exports.getStudentFiles = (req, res) => {
  const { studentId } = req.params;

  const query = `SELECT * FROM files WHERE student_id = ? ORDER BY upload_date DESC`;
  db.all(query, [studentId], (err, rows) => {
    if (err) {
      return res.status(500).json({ message: "Error fetching files", error: err });
    }
    res.status(200).json(rows);
  });
};

// ✅ Delete File
exports.deleteFile = (req, res) => {
  const { fileId } = req.params;

  db.get(`SELECT file_path FROM files WHERE id = ?`, [fileId], (err, row) => {
    if (err) return res.status(500).json({ message: "DB Error" });
    if (!row) return res.status(404).json({ message: "File not found" });

    const filePath = path.join(__dirname, "..", row.file_path);
    fs.unlink(filePath, (fsErr) => {
      if (fsErr) console.warn("⚠️ File already missing:", fsErr.message);
    });

    db.run(`DELETE FROM files WHERE id = ?`, [fileId], (delErr) => {
      if (delErr) return res.status(500).json({ message: "Error deleting record" });
      res.status(200).json({ message: "File deleted successfully" });
    });
  });
};
const db = require("../config/db");
const bcrypt = require("bcryptjs"); // Password encryption ke liye

// ✅ Student Registration
exports.registerStudent = (req, res) => {
  const { name, email, password } = req.body;

  // Check if student already exists
  const checkQuery = `SELECT * FROM students WHERE email = ?`;
  db.get(checkQuery, [email], (err, row) => {
    if (err) {
      return res.status(500).json({ success: false, message: "Database error" });
    }
    
    if (row) {
      return res.status(400).json({ success: false, message: "Student already exists" });
    }

    // Hash password (agar bcrypt use kar rahe hain)
    // const hashedPassword = bcrypt.hashSync(password, 10);
    
    // Simple version (without hashing for now)
    const insertQuery = `INSERT INTO students (name, email, password) VALUES (?, ?, ?)`;
    db.run(insertQuery, [name, email, password], function(err) {
      if (err) {
        return res.status(500).json({ success: false, message: "Registration failed" });
      }
      res.status(201).json({ 
        success: true, 
        message: "Registration successful",
        studentId: this.lastID 
      });
    });
  });
};

// ✅ Student Login
exports.loginStudent = (req, res) => {
  const { email, password } = req.body;

  const query = `SELECT * FROM students WHERE email = ?`;
  db.get(query, [email], (err, student) => {
    if (err) {
      return res.status(500).json({ success: false, message: "Database error" });
    }

    if (!student) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    // Password check (simple version - agar hashing use karenge to bcrypt.compareSync use karein)
    // if (!bcrypt.compareSync(password, student.password)) {
    if (student.password !== password) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    // Successful login
    res.json({ 
      success: true, 
      message: "Login successful", 
      redirectUrl: "/dashboard.html",
      student: {
        id: student.id,
        name: student.name,
        email: student.email
      }
    });
  });
};

// ✅ File Upload (jo aapka existing code hai)
exports.uploadFile = (req, res) => {
  const { studentId } = req.params;

  if (!req.file) {
    return res.status(400).json({ message: "No file uploaded" });
  }

  const { filename } = req.file;
  const filePath = `/uploads/${filename}`;

  const query = `INSERT INTO files (student_id, file_name, file_path) VALUES (?, ?, ?)`;
  db.run(query, [studentId, filename, filePath], function (err) {
    if (err) {
      console.error("❌ Error saving file:", err);
      return res.status(500).json({ message: "DB Error while saving file" });
    }
    res.status(201).json({ message: "File uploaded successfully", id: this.lastID });
  });
};

// ✅ Get Student Files
exports.getStudentFiles = (req, res) => {
  const { studentId } = req.params;

  const query = `SELECT * FROM files WHERE student_id = ? ORDER BY upload_date DESC`;
  db.all(query, [studentId], (err, rows) => {
    if (err) {
      return res.status(500).json({ message: "Error fetching files", error: err });
    }
    res.status(200).json(rows);
  });
};

// ✅ Delete File
exports.deleteFile = (req, res) => {
  const { fileId } = req.params;

  db.get(`SELECT file_path FROM files WHERE id = ?`, [fileId], (err, row) => {
    if (err) return res.status(500).json({ message: "DB Error" });
    if (!row) return res.status(404).json({ message: "File not found" });

    const filePath = path.join(__dirname, "..", row.file_path);
    fs.unlink(filePath, (fsErr) => {
      if (fsErr) console.warn("⚠️ File already missing:", fsErr.message);
    });

    db.run(`DELETE FROM files WHERE id = ?`, [fileId], (delErr) => {
      if (delErr) return res.status(500).json({ message: "Error deleting record" });
      res.status(200).json({ message: "File deleted successfully" });
    });
  });
};