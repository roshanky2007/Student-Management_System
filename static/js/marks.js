// Marks Management JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Initialize search and filter
    initializeSearchFilter();

    // Load performance charts
    loadPerformanceCharts();

    // Initialize modal
    initializeModal();

    // Auto-hide alerts
    setTimeout(() => {
        document.querySelectorAll('.alert').forEach(alert => {
            alert.style.opacity = '0';
            setTimeout(() => alert.remove(), 300);
        });
    }, 5000);

    // Animate percentage bars
    animatePercentageBars();
});

function initializeSearchFilter() {
    const searchInput = document.getElementById('searchSubject');
    const gradeFilter = document.getElementById('gradeFilter');
    const table = document.getElementById('marksTable');

    if (!searchInput || !gradeFilter || !table) return;

    function filterTable() {
        const searchTerm = searchInput.value.toLowerCase();
        const filterGrade = gradeFilter.value;
        const rows = table.querySelectorAll('tbody tr');

        rows.forEach(row => {
            const subject = row.querySelector('.subject-name')?.textContent.toLowerCase() || '';
            const grade = row.querySelector('.grade-badge')?.textContent.trim() || '';

            const matchesSearch = subject.includes(searchTerm);
            const matchesFilter = !filterGrade || grade === filterGrade;

            if (matchesSearch && matchesFilter) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        });
    }

    searchInput.addEventListener('input', filterTable);
    gradeFilter.addEventListener('change', filterTable);
}

function loadPerformanceCharts() {
    loadPerformanceChart();
    loadGradeChart();
}

function loadPerformanceChart() {
    const ctx = document.getElementById('performanceChart');
    if (!ctx) return;

    // Extract data from table
    const rows = document.querySelectorAll('#marksTable tbody tr');
    const subjects = [];
    const percentages = [];

    rows.forEach(row => {
        if (row.cells.length > 1 && !row.querySelector('.no-data')) {
            const subject = row.querySelector('.subject-name')?.textContent || '';
            const percentageText = row.querySelector('.percentage-text')?.textContent || '0%';
            const percentage = parseFloat(percentageText.replace('%', ''));

            if (subject && !isNaN(percentage)) {
                subjects.push(subject);
                percentages.push(percentage);
            }
        }
    });

    if (subjects.length === 0) return;

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: subjects,
            datasets: [{
                label: 'Percentage (%)',
                data: percentages,
                backgroundColor: 'rgba(102, 126, 234, 0.6)',
                borderColor: 'rgba(102, 126, 234, 1)',
                borderWidth: 2,
                borderRadius: 5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        callback: function(value) {
                            return value + '%';
                        }
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.parsed.y + '%';
                        }
                    }
                }
            }
        }
    });
}

function loadGradeChart() {
    const ctx = document.getElementById('gradeChart');
    if (!ctx) return;

    // Count grades
    const gradeElements = document.querySelectorAll('.grade-badge');
    const gradeCounts = {};
    const gradeColors = {
        'A+': '#28a745',
        'A': '#17a2b8',
        'B+': '#007bff',
        'B': '#6f42c1',
        'C': '#fd7e14',
        'F': '#dc3545'
    };

    gradeElements.forEach(element => {
        const grade = element.textContent.trim();
        gradeCounts[grade] = (gradeCounts[grade] || 0) + 1;
    });

    const grades = Object.keys(gradeCounts);
    const counts = Object.values(gradeCounts);
    const colors = grades.map(grade => gradeColors[grade] || '#6c757d');

    if (grades.length === 0) return;

    new Chart(ctx, {
        type: 'pie',
        data: {
            labels: grades,
            datasets: [{
                data: counts,
                backgroundColor: colors,
                borderColor: colors.map(color => color),
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        usePointStyle: true
                    }
                }
            }
        }
    });
}

function animatePercentageBars() {
    const bars = document.querySelectorAll('.percentage-fill');

    bars.forEach((bar, index) => {
        const width = bar.style.width;
        bar.style.width = '0%';

        setTimeout(() => {
            bar.style.transition = 'width 1s ease-out';
            bar.style.width = width;
        }, index * 100);
    });
}

function initializeModal() {
    const modal = document.getElementById('detailsModal');
    if (!modal) return;

    window.onclick = function(event) {
        if (event.target === modal) {
            closeModal();
        }
    };
}

function viewDetails(recordId) {
    const modal = document.getElementById('detailsModal');
    const content = document.getElementById('detailsContent');

    if (!modal || !content) return;

    // Sample details - in real app, fetch from server
    content.innerHTML = `
        <div class="mark-details">
            <h3>Detailed Mark Information</h3>
            <div class="detail-grid">
                <div class="detail-item">
                    <strong>Record ID:</strong> ${recordId}
                </div>
                <div class="detail-item">
                    <strong>Date Added:</strong> ${new Date().toLocaleDateString()}
                </div>
                <div class="detail-item">
                    <strong>Added By:</strong> Faculty Name
                </div>
                <div class="detail-item">
                    <strong>Remarks:</strong> Good performance
                </div>
            </div>
        </div>
    `;

    modal.style.display = 'block';
}

function editMarks(recordId) {
    alert('Edit marks functionality will be implemented');
}

function deleteMarks(recordId) {
    if (confirm('Are you sure you want to delete this marks record?')) {
        alert('Delete marks functionality will be implemented');
    }
}

function closeModal() {
    const modal = document.getElementById('detailsModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Form validation for adding marks
const marksForm = document.querySelector('.marks-form');
if (marksForm) {
    marksForm.addEventListener('submit', function(e) {
        const pin = marksForm.querySelector('input[name="student_pin"]').value.trim();
        const subject = marksForm.querySelector('select[name="subject"]').value;
        const marks = parseInt(marksForm.querySelector('input[name="marks"]').value);
        const maxMarks = parseInt(marksForm.querySelector('input[name="max_marks"]').value);

        if (pin.length < 4) {
            e.preventDefault();
            showAlert('Student PIN must be at least 4 characters long', 'error');
            return false;
        }

        if (!subject) {
            e.preventDefault();
            showAlert('Please select a subject', 'error');
            return false;
        }

        if (isNaN(marks) || marks < 0) {
            e.preventDefault();
            showAlert('Please enter valid marks obtained', 'error');
            return false;
        }

        if (isNaN(maxMarks) || maxMarks < 1) {
            e.preventDefault();
            showAlert('Maximum marks must be at least 1', 'error');
            return false;
        }

        if (marks > maxMarks) {
            e.preventDefault();
            showAlert('Marks obtained cannot be greater than maximum marks', 'error');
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