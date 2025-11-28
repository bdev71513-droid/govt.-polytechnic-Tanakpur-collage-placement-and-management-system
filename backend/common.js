// Common JavaScript for all pages - Logout functionality

// Database configuration for user sessions
const AUTH_DB_NAME = 'DocifyAuthDB';
const AUTH_DB_VERSION = 1;
const AUTH_STORE_NAME = 'sessions';

// Initialize authentication database
async function initAuthDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(AUTH_DB_NAME, AUTH_DB_VERSION);
        
        request.onerror = () => reject(request.error);
        
        request.onsuccess = () => {
            resolve(request.result);
        };
        
        request.onupgradeneeded = (event) => {
            const db = event.target.result;
            if (!db.objectStoreNames.contains(AUTH_STORE_NAME)) {
                const store = db.createObjectStore(AUTH_STORE_NAME, { keyPath: 'id' });
                store.createIndex('userId', 'userId', { unique: false });
                store.createIndex('loginTime', 'loginTime', { unique: false });
            }
        };
    });
}

// Create user session (for login)
async function createUserSession(userData) {
    try {
        const db = await initAuthDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction([AUTH_STORE_NAME], 'readwrite');
            const store = transaction.objectStore(AUTH_STORE_NAME);
            
            const sessionData = {
                id: 'current_session',
                userId: userData.id || 'user123',
                username: userData.username,
                email: userData.email,
                isLoggedIn: true,
                loginTime: new Date().toISOString(),
                lastActivity: new Date().toISOString()
            };
            
            const request = store.put(sessionData);
            
            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve(request.result);
        });
    } catch (error) {
        console.error('Session creation error:', error);
        throw error;
    }
}

// Check if user is logged in
async function checkAuthStatus() {
    try {
        const db = await initAuthDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction([AUTH_STORE_NAME], 'readonly');
            const store = transaction.objectStore(AUTH_STORE_NAME);
            const request = store.get('current_session');
            
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                const session = request.result;
                if (session && session.isLoggedIn) {
                    resolve(true);
                } else {
                    resolve(false);
                }
            };
        });
    } catch (error) {
        console.error('Auth check error:', error);
        return false;
    }
}

// Logout function
async function logoutUser() {
    try {
        const db = await initAuthDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction([AUTH_STORE_NAME], 'readwrite');
            const store = transaction.objectStore(AUTH_STORE_NAME);
            
            // Update session to mark as logged out
            const updateRequest = store.put({
                id: 'current_session',
                isLoggedIn: false,
                logoutTime: new Date().toISOString()
            });
            
            updateRequest.onerror = () => reject(updateRequest.error);
            updateRequest.onsuccess = () => {
                resolve(true);
            };
        });
    } catch (error) {
        console.error('Logout error:', error);
        throw error;
    }
}

// Show logout confirmation modal
function showLogoutConfirmation() {
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.7);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 10000;
        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    `;
    
    modal.innerHTML = `
        <div style="
            background: white;
            padding: 2rem;
            border-radius: 12px;
            text-align: center;
            max-width: 400px;
            width: 90%;
            box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        ">
            <div style="font-size: 3rem; margin-bottom: 1rem;">🔐</div>
            <h3 style="color: #2d3748; margin-bottom: 1rem; font-size: 1.4rem;">Logout Confirmation</h3>
            <p style="color: #718096; margin-bottom: 2rem; line-height: 1.5;">
                Are you sure you want to logout?<br>
                You will need to login again to access your data.
            </p>
            <div style="display: flex; gap: 1rem; justify-content: center;">
                <button id="cancelLogout" style="
                    background: #e2e8f0;
                    color: #4a5568;
                    border: none;
                    padding: 0.75rem 1.5rem;
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 1rem;
                    font-weight: 500;
                    transition: all 0.3s ease;
                ">Cancel</button>
                <button id="confirmLogout" style="
                    background: #f56565;
                    color: white;
                    border: none;
                    padding: 0.75rem 1.5rem;
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 1rem;
                    font-weight: 500;
                    transition: all 0.3s ease;
                ">Yes, Logout</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Add event listeners
    document.getElementById('cancelLogout').addEventListener('click', () => {
        document.body.removeChild(modal);
    });
    
    document.getElementById('confirmLogout').addEventListener('click', async () => {
        const confirmBtn = document.getElementById('confirmLogout');
        confirmBtn.innerHTML = 'Logging out...';
        confirmBtn.disabled = true;
        
        try {
            await logoutUser();
            
            // Show success message
            modal.innerHTML = `
                <div style="
                    background: white;
                    padding: 2rem;
                    border-radius: 12px;
                    text-align: center;
                    max-width: 400px;
                    width: 90%;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.3);
                ">
                    <div style="font-size: 3rem; margin-bottom: 1rem;">✅</div>
                    <h3 style="color: #48bb78; margin-bottom: 1rem; font-size: 1.4rem;">Logout Successful</h3>
                    <p style="color: #718096; margin-bottom: 2rem; line-height: 1.5;">
                        You have been successfully logged out.<br>
                        Redirecting to login page...
                    </p>
                    <div style="
                        width: 100%;
                        height: 4px;
                        background: #e2e8f0;
                        border-radius: 2px;
                        overflow: hidden;
                    ">
                        <div id="progressBar" style="
                            width: 0%;
                            height: 100%;
                            background: #48bb78;
                            transition: width 2s ease;
                        "></div>
                    </div>
                </div>
            `;
            
            // Animate progress bar
            setTimeout(() => {
                const progressBar = document.getElementById('progressBar');
                progressBar.style.width = '100%';
            }, 100);
            
            // Redirect after delay
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);
            
        } catch (error) {
            console.error('Logout failed:', error);
            modal.innerHTML = `
                <div style="
                    background: white;
                    padding: 2rem;
                    border-radius: 12px;
                    text-align: center;
                    max-width: 400px;
                    width: 90%;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.3);
                ">
                    <div style="font-size: 3rem; margin-bottom: 1rem;">❌</div>
                    <h3 style="color: #f56565; margin-bottom: 1rem; font-size: 1.4rem;">Logout Failed</h3>
                    <p style="color: #718096; margin-bottom: 2rem; line-height: 1.5;">
                        There was an error during logout.<br>
                        Please try again.
                    </p>
                    <button onclick="location.reload()" style="
                        background: #667eea;
                        color: white;
                        border: none;
                        padding: 0.75rem 1.5rem;
                        border-radius: 8px;
                        cursor: pointer;
                        font-size: 1rem;
                        font-weight: 500;
                    ">Retry</button>
                </div>
            `;
        }
    });
    
    // Close modal when clicking outside
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    });
}

// Initialize logout functionality when page loads
document.addEventListener('DOMContentLoaded', function() {
    // Add logout event listener to all logout buttons
    const logoutButtons = document.querySelectorAll('#logoutBtn');
    
    logoutButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            showLogoutConfirmation();
        });
    });
});