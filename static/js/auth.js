// Authentication JavaScript
function togglePassword() {
    const passwordInput = document.getElementById('password');
    const toggleIcon = document.getElementById('toggleIcon');

    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleIcon.classList.remove('fa-eye');
        toggleIcon.classList.add('fa-eye-slash');
    } else {
        passwordInput.type = 'password';
        toggleIcon.classList.remove('fa-eye-slash');
        toggleIcon.classList.add('fa-eye');
    }
}

function showRegisterForm() {
    const loginCard = document.querySelector('.login-card');
    const registerCard = document.getElementById('registerCard');

    loginCard.style.display = 'none';
    registerCard.style.display = 'block';
}

function showLoginForm() {
    const loginCard = document.querySelector('.login-card');
    const registerCard = document.getElementById('registerCard');

    registerCard.style.display = 'none';
    loginCard.style.display = 'block';
}

// Form validation
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            const pin = document.getElementById('pin').value;
            const password = document.getElementById('password').value;

            if (pin.length < 4) {
                e.preventDefault();
                showAlert('PIN must be at least 4 characters long', 'error');
                return false;
            }

            if (password.length < 6) {
                e.preventDefault();
                showAlert('Password must be at least 6 characters long', 'error');
                return false;
            }
        });
    }

    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            const name = registerForm.querySelector('input[name="name"]').value;
            const pin = registerForm.querySelector('input[name="pin"]').value;
            const password = registerForm.querySelector('input[name="password"]').value;
            const branch = registerForm.querySelector('select[name="branch"]').value;

            if (name.length < 2) {
                e.preventDefault();
                showAlert('Name must be at least 2 characters long', 'error');
                return false;
            }

            if (pin.length < 4) {
                e.preventDefault();
                showAlert('PIN must be at least 4 characters long', 'error');
                return false;
            }

            if (password.length < 6) {
                e.preventDefault();
                showAlert('Password must be at least 6 characters long', 'error');
                return false;
            }

            if (!branch) {
                e.preventDefault();
                showAlert('Please select a branch', 'error');
                return false;
            }
        });
    }
});

function showAlert(message, type) {
    // Remove existing alerts
    const existingAlerts = document.querySelectorAll('.alert');
    existingAlerts.forEach(alert => alert.remove());

    // Create new alert
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.innerHTML = `<i class="fas fa-info-circle"></i> ${message}`;

    // Insert alert
    const form = document.querySelector('.login-form') || document.querySelector('form');
    if (form) {
        form.parentNode.insertBefore(alert, form);
    }

    // Auto-hide after 5 seconds
    setTimeout(() => {
        alert.remove();
    }, 5000);
}