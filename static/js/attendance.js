// Attendance Management JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Set today's date as default
    const dateInput = document.querySelector('input[name="date"]');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.value = today;
    }

    // Initialize search and filter functionality
    initializeSearchFilter();

    // Calculate and display statistics
    calculateStatistics();

    // Auto-hide alerts
    setTimeout(() => {
        document.querySelectorAll('.alert').forEach(alert => {
            alert.style.opacity = '0';
            setTimeout(() => alert.remove(), 300);
        });
    }, 5000);
});

function initializeSearchFilter() {
    const searchInput = document.getElementById('searchInput');
    const filterSelect = document.getElementById('filterSelect');
    const table = document.getElementById('attendanceTable');

    if (!searchInput || !filterSelect || !table) return;

    function filterTable() {
        const searchTerm = searchInput.value.toLowerCase();
        const filterValue = filterSelect.value;
        const rows = table.querySelectorAll('tbody tr');

        rows.forEach(row => {
            const subject = row.cells[1]?.textContent.toLowerCase() || '';
            const status = row.cells[2]?.textContent.toLowerCase() || '';

            const matchesSearch = subject.includes(searchTerm);
            const matchesFilter = !filterValue || status.includes(filterValue.toLowerCase());

            if (matchesSearch && matchesFilter) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        });
    }

    searchInput.addEventListener('input', filterTable);
    filterSelect.addEventListener('change', filterTable);
}

function calculateStatistics() {
    const table = document.getElementById('attendanceTable');
    if (!table) return;

    const rows = Array.from(table.querySelectorAll('tbody tr')).filter(row => 
        row.cells.length > 1 && !row.querySelector('.no-data')
    );

    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    let monthPresent = 0;
    let monthAbsent = 0;
    let totalPresent = 0;
    let totalAbsent = 0;

    rows.forEach(row => {
        const dateStr = row.cells[0]?.textContent;
        const status = row.cells[2]?.textContent.toLowerCase();

        if (dateStr && status) {
            const recordDate = new Date(dateStr);
            const isCurrentMonth = recordDate.getMonth() === currentMonth && 
                                 recordDate.getFullYear() === currentYear;

            if (status.includes('present')) {
                totalPresent++;
                if (isCurrentMonth) monthPresent++;
            } else if (status.includes('absent')) {
                totalAbsent++;
                if (isCurrentMonth) monthAbsent++;
            }
        }
    });

    // Update display elements
    const monthPresentEl = document.getElementById('monthPresent');
    const monthAbsentEl = document.getElementById('monthAbsent');
    const overallPercentageEl = document.getElementById('overallPercentage');

    if (monthPresentEl) monthPresentEl.textContent = monthPresent;
    if (monthAbsentEl) monthAbsentEl.textContent = monthAbsent;

    if (overallPercentageEl) {
        const total = totalPresent + totalAbsent;
        const percentage = total > 0 ? Math.round((totalPresent / total) * 100) : 0;
        overallPercentageEl.textContent = percentage + '%';
    }
}

function editRecord(recordId) {
    // Implement edit functionality
    console.log('Edit record:', recordId);
    alert('Edit functionality will be implemented');
}

function deleteRecord(recordId) {
    if (confirm('Are you sure you want to delete this attendance record?')) {
        // Implement delete functionality
        console.log('Delete record:', recordId);
        alert('Delete functionality will be implemented');
    }
}

// Form validation
const form = document.getElementById('attendanceForm');
if (form) {
    form.addEventListener('submit', function(e) {
        const date = form.querySelector('input[name="date"]').value;
        const subject = form.querySelector('select[name="subject"]').value;
        const status = form.querySelector('input[name="status"]:checked');

        if (!date) {
            e.preventDefault();
            showAlert('Please select a date', 'error');
            return false;
        }

        if (!subject) {
            e.preventDefault();
            showAlert('Please select a subject', 'error');
            return false;
        }

        if (!status) {
            e.preventDefault();
            showAlert('Please select attendance status', 'error');
            return false;
        }

        // Check if date is not in the future
        const selectedDate = new Date(date);
        const today = new Date();
        today.setHours(23, 59, 59, 999);

        if (selectedDate > today) {
            e.preventDefault();
            showAlert('Cannot mark attendance for future dates', 'error');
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
    const pageHeader = document.querySelector('.page-header');

    if (container && pageHeader) {
        container.insertBefore(alert, pageHeader.nextSibling);
    }

    setTimeout(() => {
        alert.style.opacity = '0';
        setTimeout(() => alert.remove(), 300);
    }, 5000);
}
// Replace this array by fetching actual students if possible
const students = [
  { pin: "2023001", name: "Amit Kumar" },
  { pin: "2023002", name: "Priya Singh" },
  // ... add all 60 students here
];

document.getElementById('subject').addEventListener('change', showAttendanceTable);
document.getElementById('date').addEventListener('change', showAttendanceTable);

function showAttendanceTable() {
  const subject = document.getElementById('subject').value;
  const date = document.getElementById('date').value;
  const tableDiv = document.getElementById('attendanceTableWrapper');
  if (subject && date) {
    let html = '<table id="attendanceTable"><tr><th>PIN</th><th>Name</th><th>Status</th></tr>';
    students.forEach(student => {
      html += `<tr>
        <td>${student.pin}</td>
        <td>${student.name}</td>
        <td>
          <label>
            <input type="radio" name="status_${student.pin}" value="Present" required>
            Present
          </label>
          <label>
            <input type="radio" name="status_${student.pin}" value="Absent">
            Absent
          </label>
        </td>
      </tr>`;
    });
    html += "</table>";
    tableDiv.innerHTML = html;
  } else {
    tableDiv.innerHTML = '';
  }
}

document.getElementById('bulkAttendanceForm').addEventListener('submit', async function(e){
  e.preventDefault();
  const form = e.target;
  const date = form.date.value;
  const subject = form.subject.value;
  const records = students.map(student => {
    let statusRadio = form[`status_${student.pin}`];
    let status = statusRadio ? statusRadio.value : 'Absent';
    return {
      pin: student.pin,
      name: student.name,
      status: status
    };
  });
  try {
    const response = await fetch('/bulk_attendance', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({date, subject, records})
    });
    const data = await response.json();
    showNotification(data.success ? "Attendance saved successfully!" : (data.error || "Failed!"), data.success ? "success" : "error");
    if(data.success) form.reset();
    document.getElementById('attendanceTableWrapper').innerHTML = '';
  } catch {
    showNotification("Submission failed. Try again.","error");
  }
});

function showNotification(msg, type){
  const n = document.getElementById('notification');
  n.textContent = msg;
  n.className = type;
  n.style.display = "";
  setTimeout(()=>{ n.style.display="none" }, 3000);
}
