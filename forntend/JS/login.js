const uname = document.querySelector('#uname');
const pass = document.querySelector('#pass');
const btnContainer = document.querySelector('.btn-container');
const btn = document.querySelector('#login-btn');
const form = document.querySelector('form');
const msg = document.querySelector('.msg');

btn.disabled = true;

function shiftButton() {
    showMsg();
    const positions = ['shift-left', 'shift-top', 'shift-right', 'shift-bottom'];
    const currentPosition = positions.find(dir => btn.classList.contains(dir));
    const nextPosition = positions[(positions.indexOf(currentPosition) + 1) % positions.length];
    
    if (currentPosition) {
        btn.classList.remove(currentPosition);
    }
    btn.classList.add(nextPosition);
}

function showMsg() {
    const isEmpty = uname.value === '' || pass.value === '';
    btn.classList.toggle('no-shift', !isEmpty);

    if (isEmpty) {
        btn.disabled = true;
        msg.style.color = 'rgb(218 49 49)';
        msg.innerText = 'Please fill the input fields before proceeding';
    } else {
        msg.innerText = 'Great! Now you can proceed';
        msg.style.color = '#92ff92';
        btn.disabled = false;
        btn.classList.add('no-shift');
    }
}

// LOGIN FUNCTIONALITY - NEW CODE
btn.addEventListener('click', function(e) {
    e.preventDefault();
    
    const username = uname.value;
    const password = pass.value;
    
    // Simple validation
    if(username === "" || password === "") {
        msg.style.color = 'rgb(218 49 49)';
        msg.innerText = 'Please enter both username and password';
        return;
    }
    
    // Login process start
    msg.style.color = 'blue';
    msg.innerText = 'Logging in...';
    btn.disabled = true;
    
    // Check credentials in Local Storage
    setTimeout(() => {
        const users = JSON.parse(localStorage.getItem('users')) || [];
        
        // Find user by email or name
        const user = users.find(u => 
            (u.email === username || u.name === username) && 
            u.password === password
        );
        
        if(user) {
            // Login successful
            localStorage.setItem('currentUser', JSON.stringify(user));
            
            msg.style.color = '#92ff92';
            msg.innerText = `Login successful! Welcome ${user.name}`;
            
            // Redirect based on user type
            setTimeout(() => {
                if(user.type === 'admin') {
                    window.location.href = 'admin-dashboard.html';
                } else {
                    window.location.href = 'student-dashboard.html';
                }
            }, 2000);
            
        } else {
            // Login failed
            msg.style.color = 'rgb(218 49 49)';
            msg.innerText = 'Invalid username or password! Please sign up first.';
            btn.disabled = false;
            
            // Button shift effect
            shiftButton();
        }
    }, 1000);
});

// Existing event listeners
btnContainer.addEventListener('mouseover', shiftButton);
btn.addEventListener('mouseover', shiftButton);
form.addEventListener('input', showMsg);
btn.addEventListener('touchstart', shiftButton);