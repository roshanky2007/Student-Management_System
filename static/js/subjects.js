// Subjects Management JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Initialize modal functionality
    initializeModal();

    // Auto-hide alerts
    setTimeout(() => {
        document.querySelectorAll('.alert').forEach(alert => {
            alert.style.opacity = '0';
            setTimeout(() => alert.remove(), 300);
        });
    }, 5000);

    // Animate subject cards
    animateCards();
});

function initializeModal() {
    const modal = document.getElementById('syllabusModal');
    if (!modal) return;

    // Close modal when clicking outside
    window.onclick = function(event) {
        if (event.target === modal) {
            closeModal();
        }
    };
}

function viewSyllabus(subjectId) {
    const modal = document.getElementById('syllabusModal');
    const content = document.getElementById('syllabusContent');

    if (!modal || !content) return;

    // Sample syllabus content - in real app, fetch from server
    content.innerHTML = `
        <div class="syllabus-content">
            <h3>Course Objectives</h3>
            <ul>
                <li>Understanding fundamental concepts</li>
                <li>Developing practical skills</li>
                <li>Application of theoretical knowledge</li>
            </ul>

            <h3>Course Outline</h3>
            <div class="syllabus-modules">
                <div class="module">
                    <h4>Module 1: Introduction</h4>
                    <p>Basic concepts and fundamentals</p>
                </div>
                <div class="module">
                    <h4>Module 2: Core Topics</h4>
                    <p>Advanced concepts and applications</p>
                </div>
                <div class="module">
                    <h4>Module 3: Practical Implementation</h4>
                    <p>Hands-on projects and case studies</p>
                </div>
            </div>

            <h3>Assessment Pattern</h3>
            <table class="assessment-table">
                <tr>
                    <th>Component</th>
                    <th>Marks</th>
                    <th>Percentage</th>
                </tr>
                <tr>
                    <td>Internal Assessment</td>
                    <td>30</td>
                    <td>30%</td>
                </tr>
                <tr>
                    <td>End Semester Exam</td>
                    <td>70</td>
                    <td>70%</td>
                </tr>
            </table>
        </div>
    `;

    modal.style.display = 'block';
}

function viewAttendance(subjectCode) {
    window.location.href = '/attendance?subject=' + encodeURIComponent(subjectCode);
}

function closeModal() {
    const modal = document.getElementById('syllabusModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function animateCards() {
    const cards = document.querySelectorAll('.subject-card');

    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'all 0.6s ease-out';

        setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 100);
    });
}

// Form validation for adding subjects
const subjectForm = document.querySelector('.subject-form');
if (subjectForm) {
    subjectForm.addEventListener('submit', function(e) {
        const name = subjectForm.querySelector('input[name="subject_name"]').value.trim();
        const code = subjectForm.querySelector('input[name="subject_code"]').value.trim();
        const branch = subjectForm.querySelector('select[name="branch"]').value;
        const credits = subjectForm.querySelector('input[name="credits"]').value;

        if (name.length < 3) {
            e.preventDefault();
            showAlert('Subject name must be at least 3 characters long', 'error');
            return false;
        }

        if (code.length < 5) {
            e.preventDefault();
            showAlert('Subject code must be at least 5 characters long', 'error');
            return false;
        }

        if (!branch) {
            e.preventDefault();
            showAlert('Please select a branch', 'error');
            return false;
        }

        if (credits < 1 || credits > 6) {
            e.preventDefault();
            showAlert('Credits must be between 1 and 6', 'error');
            return false;
        }
    });
}

function showAlert(message, type) {
    const existingAlerts = document.querySelectorAll('.alert');
    existingAlerts.forEach(alert => alert.remove());

    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.innerHTML = `<i class="fas fa-info-circle"></i> ${message}`;

    const container = document.querySelector('.content-container');
    const pageHeader = container.querySelector('.page-header');

    if (container && pageHeader) {
        container.insertBefore(alert, pageHeader.nextSibling);
    }

    setTimeout(() => {
        alert.style.opacity = '0';
        setTimeout(() => alert.remove(), 300);
    }, 5000);
}