// logout.js - Complete Logout Functionality with User Confirmation

/**
 * User Session Management Class
 * Handles login, logout, and user session operations
 */
class UserSession {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    /**
     * Initialize the user session
     */
    init() {
        this.loadUser();
        this.setupLogoutHandler();
        this.setupSessionTimer();
        
        // Check if user is logged in
        if (!this.isLoggedIn()) {
            this.redirectToLogin();
            return;
        }
        
        this.updateUI();
    }

    /**
     * Load user data from localStorage
     */
    loadUser() {
        try {
            const userData = localStorage.getItem('currentUser');
            if (userData) {
                this.currentUser = JSON.parse(userData);
                console.log('User loaded:', this.currentUser.name);
            }
        } catch (error) {
            console.error('Error loading user data:', error);
            this.clearSession();
        }
    }

    /**
     * Save user data to localStorage
     */
    saveUser(user) {
        try {
            localStorage.setItem('currentUser', JSON.stringify(user));
            this.currentUser = user;
        } catch (error) {
            console.error('Error saving user data:', error);
        }
    }

    /**
     * Check if user is logged in
     */
    isLoggedIn() {
        return this.currentUser !== null && localStorage.getItem('currentUser') !== null;
    }

    /**
     * Setup logout button handler
     */
    setupLogoutHandler() {
        const logoutBtn = document.getElementById('logoutBtn');
        
        if (!logoutBtn) {
            console.warn('Logout button not found');
            return;
        }

        logoutBtn.addEventListener('click', () => {
            this.showLogoutConfirmation();
        });
    }

    /**
     * Show logout confirmation modal with user verification
     */
    showLogoutConfirmation() {
        // Create modal if it doesn't exist
        if (!document.getElementById('logoutModal')) {
            this.createLogoutModal();
        }

        const modal = document.getElementById('logoutModal');
        const userConfirmationSection = document.getElementById('userConfirmationSection');
        
        // Reset confirmation inputs
        this.resetConfirmationFields();
        
        modal.style.display = 'flex';
        
        // Focus on username field
        setTimeout(() => {
            const usernameInput = document.getElementById('confirmUsername');
            if (usernameInput) {
                usernameInput.focus();
            }
        }, 100);
    }

    /**
     * Create logout confirmation modal with user verification
     */
    createLogoutModal() {
        const currentUser = this.currentUser || { name: 'User', email: 'user@example.com' };
        
        const modalHTML = `
            <div id="logoutModal" class="logout-modal">
                <div class="logout-modal-content">
                    <div class="logout-modal-header">
                        <h3>🔒 Confirm Logout</h3>
                        <p class="modal-subtitle">Please verify your identity to logout</p>
                    </div>
                    
                    <div class="logout-modal-body">
                        <div class="user-info-card">
                            <div class="user-avatar-large">${currentUser.name.charAt(0).toUpperCase()}</div>
                            <div class="user-details">
                                <div class="user-name">${currentUser.name}</div>
                                <div class="user-email">${currentUser.email}</div>
                                <div class="user-role">${currentUser.role || 'User'}</div>
                            </div>
                        </div>
                        
                        <div id="userConfirmationSection" class="user-confirmation-section">
                            <div class="confirmation-title">
                                <span>✅</span> Confirm Your Identity
                            </div>
                            
                            <div class="confirmation-form">
                                <div class="form-group">
                                    <label for="confirmUsername">Your Username</label>
                                    <input type="text" 
                                           id="confirmUsername" 
                                           class="confirmation-input"
                                           placeholder="Enter your username"
                                           autocomplete="username">
                                    <div class="input-hint">Enter: <strong>${currentUser.name}</strong></div>
                                </div>
                                
                                <div class="form-group">
                                    <label for="confirmAction">Type "LOGOUT" to confirm</label>
                                    <input type="text" 
                                           id="confirmAction" 
                                           class="confirmation-input"
                                           placeholder="Type LOGOUT here"
                                           autocomplete="off">
                                    <div class="input-hint">Type: <strong>LOGOUT</strong> in uppercase</div>
                                </div>
                            </div>
                            
                            <div id="confirmationError" class="confirmation-error" style="display: none;">
                                ❌ Verification failed. Please check your inputs.
                            </div>
                        </div>
                    </div>
                    
                    <div class="logout-modal-footer">
                        <button id="confirmLogout" class="btn-logout-confirm" disabled>
                            <span>🚪</span> Confirm & Logout
                        </button>
                        <button id="cancelLogout" class="btn-logout-cancel">
                            ✋ Cancel
                        </button>
                    </div>
                    
                    <div class="modal-security-note">
                        🔐 This verification ensures the security of your account
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHTML);
        this.setupModalHandlers();
        this.setupConfirmationValidation();
    }

    /**
     * Setup confirmation input validation
     */
    setupConfirmationValidation() {
        const usernameInput = document.getElementById('confirmUsername');
        const actionInput = document.getElementById('confirmAction');
        const confirmBtn = document.getElementById('confirmLogout');
        const errorDiv = document.getElementById('confirmationError');

        const validateInputs = () => {
            const usernameCorrect = usernameInput.value.trim() === this.currentUser?.name;
            const actionCorrect = actionInput.value.trim().toUpperCase() === 'LOGOUT';
            
            const isValid = usernameCorrect && actionCorrect;
            
            // Update button state
            confirmBtn.disabled = !isValid;
            
            // Update input styles
            usernameInput.classList.toggle('input-correct', usernameCorrect);
            usernameInput.classList.toggle('input-error', !usernameCorrect && usernameInput.value.length > 0);
            
            actionInput.classList.toggle('input-correct', actionCorrect);
            actionInput.classList.toggle('input-error', !actionCorrect && actionInput.value.length > 0);
            
            // Show/hide error
            errorDiv.style.display = (usernameInput.value.length > 0 || actionInput.value.length > 0) && !isValid ? 'block' : 'none';
        };

        usernameInput.addEventListener('input', validateInputs);
        actionInput.addEventListener('input', validateInputs);
        
        // Enter key support
        usernameInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                actionInput.focus();
            }
        });
        
        actionInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !confirmBtn.disabled) {
                confirmBtn.click();
            }
        });
    }

    /**
     * Reset confirmation fields
     */
    resetConfirmationFields() {
        const usernameInput = document.getElementById('confirmUsername');
        const actionInput = document.getElementById('confirmAction');
        const confirmBtn = document.getElementById('confirmLogout');
        const errorDiv = document.getElementById('confirmationError');

        if (usernameInput) usernameInput.value = '';
        if (actionInput) actionInput.value = '';
        if (confirmBtn) confirmBtn.disabled = true;
        if (errorDiv) errorDiv.style.display = 'none';
        
        // Remove validation classes
        if (usernameInput) {
            usernameInput.classList.remove('input-correct', 'input-error');
        }
        if (actionInput) {
            actionInput.classList.remove('input-correct', 'input-error');
        }
    }

    /**
     * Setup modal event handlers
     */
    setupModalHandlers() {
        const modal = document.getElementById('logoutModal');
        const confirmBtn = document.getElementById('confirmLogout');
        const cancelBtn = document.getElementById('cancelLogout');

        // Confirm logout
        confirmBtn.addEventListener('click', () => {
            if (!confirmBtn.disabled) {
                this.performLogout();
            }
        });

        // Cancel logout
        cancelBtn.addEventListener('click', () => {
            this.closeModal();
        });

        // Close modal when clicking outside
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeModal();
            }
        });

        // Close modal with Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.style.display === 'flex') {
                this.closeModal();
            }
        });
    }

    /**
     * Close confirmation modal
     */
    closeModal() {
        const modal = document.getElementById('logoutModal');
        if (modal) {
            modal.style.display = 'none';
            this.resetConfirmationFields();
        }
    }

    /**
     * Perform logout operation after confirmation
     */
    async performLogout() {
        const logoutBtn = document.getElementById('logoutBtn');
        const confirmBtn = document.getElementById('confirmLogout');
        const originalContent = confirmBtn.innerHTML;

        try {
            // Show loading state in modal
            confirmBtn.innerHTML = '🔄 Verifying & Logging out...';
            confirmBtn.disabled = true;

            // Additional verification
            const usernameInput = document.getElementById('confirmUsername');
            const actionInput = document.getElementById('confirmAction');
            
            if (usernameInput.value.trim() !== this.currentUser?.name || 
                actionInput.value.trim().toUpperCase() !== 'LOGOUT') {
                throw new Error('Verification failed');
            }

            // Simulate API call
            await this.callLogoutAPI();

            // Clear session data
            this.clearSession();

            // Show success message
            this.showLogoutMessage('✅ Logout successful! Redirecting...');

            // Close modal
            this.closeModal();

            // Redirect to login page
            setTimeout(() => {
                this.redirectToLogin();
            }, 2000);

        } catch (error) {
            console.error('Logout error:', error);
            this.showLogoutMessage('❌ Logout failed. Please try again.', 'error');
            
            // Reset button
            confirmBtn.innerHTML = originalContent;
            confirmBtn.disabled = false;
        }
    }

    /**
     * Simulate logout API call
     */
    async callLogoutAPI() {
        return new Promise((resolve) => {
            setTimeout(() => {
                console.log('Logout API call completed');
                resolve(true);
            }, 1000);
        });
    }

    /**
     * Clear all session data
     */
    clearSession() {
        // Clear localStorage
        localStorage.removeItem('currentUser');
        localStorage.removeItem('userToken');
        localStorage.removeItem('lastActivity');
        
        // Clear sessionStorage
        sessionStorage.clear();
        
        // Clear current user
        this.currentUser = null;
    }

    /**
     * Redirect to login page
     */
    redirectToLogin() {
        const loginPage = 'login.html';
        
        // Check if login page exists, otherwise redirect to home
        fetch(loginPage)
            .then(response => {
                if (response.ok) {
                    window.location.href = loginPage;
                } else {
                    window.location.href = 'index.html';
                }
            })
            .catch(() => {
                window.location.href = 'index.html';
            });
    }

    /**
     * Show logout message
     */
    showLogoutMessage(message, type = 'success') {
        // Remove existing message
        const existingMessage = document.getElementById('logoutMessage');
        if (existingMessage) {
            existingMessage.remove();
        }

        // Create message element
        const messageDiv = document.createElement('div');
        messageDiv.id = 'logoutMessage';
        messageDiv.className = `logout-message logout-message-${type}`;
        messageDiv.innerHTML = message;

        // Add styles if not already added
        this.addMessageStyles();

        // Add to page
        document.body.appendChild(messageDiv);

        // Remove after 3 seconds
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.remove();
            }
        }, 3000);
    }

    /**
     * Add message styles dynamically
     */
    addMessageStyles() {
        if (document.getElementById('logoutMessageStyles')) return;

        const styles = `
            <style id="logoutMessageStyles">
                .logout-message {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    padding: 12px 20px;
                    border-radius: 5px;
                    color: white;
                    font-weight: bold;
                    z-index: 10000;
                    animation: slideIn 0.3s ease;
                }
                .logout-message-success {
                    background: #27ae60;
                }
                .logout-message-error {
                    background: #e74c3c;
                }
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            </style>
        `;

        document.head.insertAdjacentHTML('beforeend', styles);
    }

    /**
     * Update UI with user information
     */
    updateUI() {
        // Update user name in navigation
        const userNameElements = document.querySelectorAll('.user-name, #userName');
        userNameElements.forEach(element => {
            element.textContent = this.currentUser?.name || 'User';
        });

        // Update user role
        const userRoleElements = document.querySelectorAll('.user-role, #userRole');
        userRoleElements.forEach(element => {
            element.textContent = this.currentUser?.role || 'Unknown';
        });

        // Update user avatar
        const avatarElements = document.querySelectorAll('.user-avatar, #userAvatar');
        avatarElements.forEach(element => {
            if (this.currentUser?.avatar) {
                element.textContent = this.currentUser.avatar;
            } else if (this.currentUser?.name) {
                element.textContent = this.currentUser.name.charAt(0).toUpperCase();
            }
        });
    }

    /**
     * Setup session timeout timer
     */
    setupSessionTimer() {
        // Auto-logout after 30 minutes of inactivity
        this.resetActivityTimer();
        
        // Listen for user activity
        ['click', 'keypress', 'scroll', 'mousemove'].forEach(event => {
            document.addEventListener(event, () => {
                this.resetActivityTimer();
            });
        });
    }

    /**
     * Reset activity timer
     */
    resetActivityTimer() {
        // Clear existing timer
        if (this.sessionTimer) {
            clearTimeout(this.sessionTimer);
        }

        // Set new timer (30 minutes)
        this.sessionTimer = setTimeout(() => {
            this.showSessionTimeoutWarning();
        }, 30 * 60 * 1000); // 30 minutes
    }

    /**
     * Show session timeout warning
     */
    showSessionTimeoutWarning() {
        if (confirm('Your session is about to expire due to inactivity. Do you want to stay logged in?')) {
            this.resetActivityTimer();
        } else {
            this.performLogout();
        }
    }

    /**
     * Get current user information
     */
    getUserInfo() {
        return this.currentUser;
    }

    /**
     * Force logout (for admin or security purposes)
     */
    forceLogout() {
        this.clearSession();
        this.redirectToLogin();
    }
}

/**
 * Initialize logout functionality when DOM is loaded
 */
function initializeLogoutSystem() {
    // Create global user session instance
    window.userSession = new UserSession();

    // Add CSS styles for logout modal
    addLogoutStyles();

    // Export for external access
    return window.userSession;
}

/**
 * Add necessary CSS styles for logout functionality
 */
function addLogoutStyles() {
    if (document.getElementById('logoutStyles')) return;

    const styles = `
        <style id="logoutStyles">
            /* Logout Modal Styles */
            .logout-modal {
                display: none;
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.7);
                justify-content: center;
                align-items: center;
                z-index: 9999;
                backdrop-filter: blur(5px);
            }

            .logout-modal-content {
                background: white;
                padding: 2rem;
                border-radius: 15px;
                max-width: 450px;
                width: 90%;
                box-shadow: 0 20px 40px rgba(0,0,0,0.3);
                border: 2px solid #e74c3c;
            }

            .logout-modal-header {
                margin-bottom: 1.5rem;
                text-align: center;
                border-bottom: 2px solid #f8f9fa;
                padding-bottom: 1rem;
            }

            .logout-modal-header h3 {
                margin: 0;
                color: #2c3e50;
                font-size: 1.5rem;
            }

            .modal-subtitle {
                color: #7f8c8d;
                margin: 0.5rem 0 0 0;
                font-size: 0.9rem;
            }

            .logout-modal-body {
                margin-bottom: 1.5rem;
            }

            /* User Info Card */
            .user-info-card {
                display: flex;
                align-items: center;
                gap: 1rem;
                background: #f8f9fa;
                padding: 1rem;
                border-radius: 10px;
                margin-bottom: 1.5rem;
                border-left: 4px solid #3498db;
            }

            .user-avatar-large {
                width: 50px;
                height: 50px;
                border-radius: 50%;
                background: #3498db;
                display: flex;
                align-items: center;
                justify-content: center;
                color: white;
                font-weight: bold;
                font-size: 1.2rem;
            }

            .user-details {
                flex: 1;
            }

            .user-details .user-name {
                font-weight: bold;
                color: #2c3e50;
                margin-bottom: 0.25rem;
            }

            .user-details .user-email {
                color: #7f8c8d;
                font-size: 0.9rem;
                margin-bottom: 0.25rem;
            }

            .user-details .user-role {
                color: #3498db;
                font-size: 0.8rem;
                font-weight: bold;
            }

            /* Confirmation Section */
            .user-confirmation-section {
                background: #fff;
                border: 2px solid #ecf0f1;
                border-radius: 10px;
                padding: 1.5rem;
            }

            .confirmation-title {
                display: flex;
                align-items: center;
                gap: 0.5rem;
                font-weight: bold;
                color: #2c3e50;
                margin-bottom: 1rem;
                font-size: 1.1rem;
            }

            .confirmation-form {
                display: flex;
                flex-direction: column;
                gap: 1rem;
            }

            .form-group {
                display: flex;
                flex-direction: column;
                gap: 0.5rem;
            }

            .form-group label {
                font-weight: 600;
                color: #2c3e50;
                font-size: 0.9rem;
            }

            .confirmation-input {
                padding: 0.75rem;
                border: 2px solid #bdc3c7;
                border-radius: 6px;
                font-size: 1rem;
                transition: all 0.3s ease;
            }

            .confirmation-input:focus {
                outline: none;
                border-color: #3498db;
                box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.1);
            }

            .confirmation-input.input-correct {
                border-color: #27ae60;
                background-color: #d5f4e6;
            }

            .confirmation-input.input-error {
                border-color: #e74c3c;
                background-color: #fadbd8;
            }

            .input-hint {
                font-size: 0.8rem;
                color: #7f8c8d;
                margin-top: 0.25rem;
            }

            .confirmation-error {
                background: #fadbd8;
                color: #c0392b;
                padding: 0.75rem;
                border-radius: 5px;
                font-size: 0.9rem;
                text-align: center;
                margin-top: 1rem;
                border: 1px solid #f5b7b1;
            }

            /* Modal Footer */
            .logout-modal-footer {
                display: flex;
                gap: 1rem;
                justify-content: center;
                margin-top: 1.5rem;
            }

            .btn-logout-confirm {
                background: #e74c3c;
                color: white;
                border: none;
                padding: 0.75rem 1.5rem;
                border-radius: 6px;
                cursor: pointer;
                font-weight: 600;
                display: flex;
                align-items: center;
                gap: 0.5rem;
                transition: all 0.3s;
                min-width: 150px;
                justify-content: center;
            }

            .btn-logout-confirm:hover:not(:disabled) {
                background: #c0392b;
                transform: translateY(-2px);
            }

            .btn-logout-confirm:disabled {
                background: #bdc3c7;
                cursor: not-allowed;
                transform: none;
            }

            .btn-logout-cancel {
                background: #95a5a6;
                color: white;
                border: none;
                padding: 0.75rem 1.5rem;
                border-radius: 6px;
                cursor: pointer;
                font-weight: 600;
                transition: all 0.3s;
                min-width: 100px;
            }

            .btn-logout-cancel:hover {
                background: #7f8c8d;
                transform: translateY(-2px);
            }

            .modal-security-note {
                text-align: center;
                font-size: 0.8rem;
                color: #7f8c8d;
                margin-top: 1rem;
                padding-top: 1rem;
                border-top: 1px solid #ecf0f1;
            }

            /* Logout Button Styles */
            .logout-btn {
                background: #e74c3c;
                color: white;
                border: none;
                padding: 0.6rem 1.2rem;
                border-radius: 6px;
                cursor: pointer;
                font-size: 0.9rem;
                display: flex;
                align-items: center;
                gap: 0.5rem;
                transition: all 0.3s ease;
                font-weight: 500;
            }

            .logout-btn:hover {
                background: #c0392b;
                transform: translateY(-2px);
            }

            .logout-btn:disabled {
                background: #bdc3c7;
                cursor: not-allowed;
                transform: none;
            }
        </style>
    `;

    document.head.insertAdjacentHTML('beforeend', styles);
}

/**
 * Utility function to check authentication status
 */
function checkAuthentication() {
    const userSession = window.userSession || new UserSession();
    return userSession.isLoggedIn();
}

/**
 * Utility function to get current user
 */
function getCurrentUser() {
    const userSession = window.userSession || new UserSession();
    return userSession.getUserInfo();
}

/**
 * Utility function to force logout
 */
function forceLogout() {
    const userSession = window.userSession || new UserSession();
    userSession.forceLogout();
}

// Auto-initialize when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeLogoutSystem);
} else {
    initializeLogoutSystem();
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        UserSession,
        initializeLogoutSystem,
        checkAuthentication,
        getCurrentUser,
        forceLogout
    };
}