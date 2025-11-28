// =============================
// 📂 Admin Dashboard Script
// =============================

// 🌐 Backend API Base URL
const API_BASE = "http://localhost:5000/api/admin";

// =============================
// 🔹 Load All Students on Page Load
// =============================
document.addEventListener("DOMContentLoaded", () => {
  fetchAllStudents();
});

// =============================
// 🔹 Fetch All Students
// =============================
async function fetchAllStudents() {
  try {
    const response = await fetch(`${API_BASE}/students`);
    const data = await response.json();

    const tableBody = document.getElementById("studentTableBody");
    tableBody.innerHTML = "";

    if (data.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="6">No student records found.</td></tr>`;
      return;
    }

    data.forEach((student) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${student.id}</td>
        <td>${student.name}</td>
        <td>${student.email}</td>
        <td>${student.mobile}</td>
        <td>
          ${student.document_path 
            ? `<a href="http://localhost:5000/${student.document_path}" target="_blank">View</a>` 
            : "No File"}
        </td>
        <td>
          <button class="edit-btn" onclick="openEditModal(${student.id}, '${student.name}', '${student.email}', '${student.mobile}')">Edit</button>
          <button class="delete-btn" onclick="deleteStudent(${student.id})">Delete</button>
        </td>
      `;
      tableBody.appendChild(tr);
    });
  } catch (error) {
    console.error("Error loading students:", error);
  }
}

// =============================
// ✏️ Open Edit Modal
// =============================
function openEditModal(id, name, email, mobile) {
  document.getElementById("editId").value = id;
  document.getElementById("editName").value = name;
  document.getElementById("editEmail").value = email;
  document.getElementById("editMobile").value = mobile;

  document.getElementById("editModal").style.display = "block";
}

// =============================
// 🔒 Close Edit Modal
// =============================
document.getElementById("closeModalBtn").addEventListener("click", () => {
  document.getElementById("editModal").style.display = "none";
});

// =============================
// 💾 Save Edited Student
// =============================
document.getElementById("editStudentForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const id = document.getElementById("editId").value;
  const name = document.getElementById("editName").value;
  const email = document.getElementById("editEmail").value;
  const mobile = document.getElementById("editMobile").value;

  try {
    const response = await fetch(`${API_BASE}/update/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, mobile }),
    });

    if (response.ok) {
      alert("✅ Student updated successfully!");
      document.getElementById("editModal").style.display = "none";
      fetchAllStudents();
    } else {
      alert("❌ Failed to update student!");
    }
  } catch (error) {
    console.error("Error updating student:", error);
  }
});

// =============================
// 🗑️ Delete Student
// =============================
async function deleteStudent(id) {
  if (!confirm("Are you sure you want to delete this student?")) return;

  try {
    const response = await fetch(`${API_BASE}/delete/${id}`, {
      method: "DELETE",
    });

    if (response.ok) {
      alert("🗑️ Student deleted successfully!");
      fetchAllStudents();
    } else {
      alert("❌ Failed to delete student!");
    }
  } catch (error) {
    console.error("Error deleting student:", error);
  }
}

// =============================
// 🚪 Logout Button
// =============================
document.getElementById("logoutBtn").addEventListener("click", () => {
  // You can later add real session/logout API here
  alert("👋 Logged out successfully!");
  window.location.href = "login.html";
});
