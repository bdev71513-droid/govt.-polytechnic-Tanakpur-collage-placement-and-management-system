// student_dashboard.js

const apiBase = "http://localhost:5000/api/student";
const studentId = localStorage.getItem("studentId");

if (!studentId) {
  alert("Session expired. Please login again.");
  window.location.href = "login.html";
}

// Upload file
async function uploadFile() {
  const fileInput = document.getElementById("fileInput");
  if (!fileInput.files[0]) return alert("Please select a file first.");

  const formData = new FormData();
  formData.append("file", fileInput.files[0]);
  formData.append("studentId", studentId);

  const res = await fetch(`${apiBase}/upload`, {
    method: "POST",
    body: formData,
  });

  const data = await res.json();
  if (res.ok) {
    alert("File uploaded successfully!");
    loadFiles();
  } else {
    alert("Upload failed: " + data.message);
  }
}

// Fetch uploaded files
async function loadFiles() {
  const res = await fetch(`${apiBase}/documents/${studentId}`);
  const files = await res.json();

  const fileList = document.getElementById("fileList");
  fileList.innerHTML = "";

  files.forEach((file) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><a href="http://localhost:5000/${file.filePath}" target="_blank">${file.fileName}</a></td>
      <td><button onclick="deleteFile('${file._id}')">Delete</button></td>
    `;
    fileList.appendChild(tr);
  });
}

// Delete file
async function deleteFile(id) {
  if (!confirm("Are you sure you want to delete this file?")) return;

  const res = await fetch(`${apiBase}/document/${id}`, { method: "DELETE" });
  const data = await res.json();

  if (res.ok) {
    alert("File deleted successfully!");
    loadFiles();
  } else {
    alert("Delete failed: " + data.message);
  }
}

// Logout
function logout() {
  localStorage.removeItem("studentId");
  window.location.href = "login.html";
}

// Load files on page load
window.onload = loadFiles;
