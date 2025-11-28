const express = require("express");
const router = express.Router();
const { registerStudent, loginStudent } = require("../controllers/authController");

router.post("/register", registerStudent);
router.post("/login", loginStudent);

module.exports = router;
document.getElementById('loginForm').addEventListener('submit', async function(event) {
  event.preventDefault();
  
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;

  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password })
    });

    const result = await response.json();

    if (result.success) {
      // Server se redirect URL milne par redirect karein
      window.location.href = result.redirectUrl || '/dashboard.html';
    } else {
      alert(result.message || 'Login failed');
    }
  } catch (error) {
    console.error('Error:', error);
    alert('Login error occurred');
  }
});