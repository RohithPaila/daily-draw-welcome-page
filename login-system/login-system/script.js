// Wait for database to initialize
document.addEventListener('DOMContentLoaded', async () => {
    await db.init();
    checkAuthStatus();
});

let currentUser = null;

// Utility Functions
function showMessage(id, message, type = 'error') {
    const element = document.getElementById(id);
    element.textContent = message;
    element.className = `message ${type}`;
    element.style.display = 'block';
}

function hideMessage(id) {
    const element = document.getElementById(id);
    element.style.display = 'none';
}

function switchTab(tabName) {
    // Update tabs
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelector(`[onclick="switchTab('${tabName}')"]`).classList.add('active');
    
    // Switch forms
    document.querySelectorAll('.form').forEach(form => form.classList.remove('active'));
    document.getElementById(tabName + 'Form').classList.add('active');
    
    // Clear messages
    hideMessage('loginMessage');
    hideMessage('signupMessage');
}

// Password hashing (simple but secure for demo)
function hashPassword(password) {
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
        const char = password.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return Math.abs(hash).toString();
}

// Form Handlers
document.getElementById('loginFormElement').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const btn = document.getElementById('loginBtn');
    const spinner = btn.querySelector('.btn-loader');
    const text = btn.querySelector('span');
    
    btn.disabled = true;
    spinner.style.display = 'inline-block';
    text.textContent = 'Signing in...';

    try {
        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;
        
        const user = await db.getUser(email);
        
        if (!user) {
            showMessage('loginMessage', 'User not registered. Please sign up first.', 'error');
            return;
        }
        
        if (hashPassword(password) !== user.passwordHash) {
            showMessage('loginMessage', 'Invalid password', 'error');
            return;
        }
        
        // Login successful
        currentUser = user;
        localStorage.setItem('authUser', JSON.stringify(user));
        showDashboard();
        
    } catch (error) {
        showMessage('loginMessage', 'Login failed. Try again.', 'error');
    } finally {
        btn.disabled = false;
        spinner.style.display = 'none';
        text.textContent = 'Login';
    }
});

document.getElementById('signupFormElement').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const btn = document.getElementById('signupBtn');
    const spinner = btn.querySelector('.btn-loader');
    const text = btn.querySelector('span');
    
    btn.disabled = true;
    spinner.style.display = 'inline-block';
    text.textContent = 'Creating...';

    try {
        const name = document.getElementById('signupName').value.trim();
        const email = document.getElementById('signupEmail').value.trim();
            phone: signupPhone.value  // 👈 ADD THIS LINE

        const password = document.getElementById('signupPassword').value;
        const confirmPassword = document.getElementById('signupConfirmPassword').value;

        // Validation
        if (password.length < 6) {
            showMessage('signupMessage', 'Password must be at least 6 characters', 'error');
            return;
        }
        
        if (password !== confirmPassword) {
            showMessage('signupMessage', 'Passwords do not match', 'error');
            return;
        }

        // Check existing user
        const existingUser = await db.getUser(email);
        if (existingUser) {
            showMessage('signupMessage', 'User already exists with this email', 'error');
            return;
        }
    


        // Create user
        const newUser = {
            name,
            email,
            passwordHash: hashPassword(password),
            createdAt: new Date().toISOString()
        };

        await db.addUser(newUser);
        
        showMessage('signupMessage', 'Account created successfully! Please login.', 'success');
        
        // Clear form and switch to login
        document.getElementById('signupFormElement').reset();
        switchTab('login');
        
    } catch (error) {
        showMessage('signupMessage', 'Signup failed. Try again.', 'error');
    } finally {
        btn.disabled = false;
        spinner.style.display = 'none';
        text.textContent = 'Create Account';
    }
});

function showDashboard() {
    document.getElementById('formWrapper').style.display = 'none';
    document.getElementById('dashboard').style.display = 'flex';
    
    document.getElementById('userNameDash').textContent = currentUser.name;
    document.getElementById('userEmailDash').textContent = currentUser.email;
}

function handleLogout() {
    localStorage.removeItem('authUser');
    currentUser = null;
    document.getElementById('formWrapper').style.display = 'block';
    document.getElementById('dashboard').style.display = 'none';
    switchTab('login');
    document.querySelector('#loginFormElement').reset();
}

async function checkAuthStatus() {
    const savedUser = localStorage.getItem('authUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showDashboard();
    }
}
