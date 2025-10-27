// Bulk Attendance Management JavaScript
class BulkAttendanceManager {
    constructor() {
        this.students = [];
        this.filteredStudents = [];
        this.attendanceData = {};
        this.currentDate = new Date().toISOString().split('T')[0];
        
        this.initializeEventListeners();
        this.setDefaultDate();
    }

    initializeEventListeners() {
        // Date input
        document.getElementById('attendanceDate').addEventListener('change', () => {
            this.validateForm();
        });

        // Subject selection
        document.getElementById('attendanceSubject').addEventListener('change', () => {
            this.validateForm();
        });

        // Branch filter
        document.getElementById('branchFilter').addEventListener('change', () => {
            this.filterStudents();
        });

        // Student search
        document.getElementById('studentSearch').addEventListener('input', (e) => {
            this.filterStudents(e.target.value);
        });
    }

    setDefaultDate() {
        document.getElementById('attendanceDate').value = this.currentDate;
    }

    validateForm() {
        const date = document.getElementById('attendanceDate').value;
        const subject = document.getElementById('attendanceSubject').value;
        
        return date && subject;
    }

    async loadStudents() {
        if (!this.validateForm()) {
            this.showAlert('Please select both date and subject before loading students.', 'warning');
            return;
        }

        const branch = document.getElementById('branchFilter').value;
        
        this.showLoading(true);
        
        try {
            let url = '/api/students_by_branch';
            if (branch) {
                url += `?branch=${encodeURIComponent(branch)}`;
            }
            
            const response = await fetch(url);
            const data = await response.json();
            
            if (response.ok) {
                this.students = data;
                this.filteredStudents = [...this.students];
                this.renderStudents();
                this.updateStudentCount();
                this.showAttendanceSummary();
            } else {
                throw new Error(data.error || 'Failed to load students');
            }
        } catch (error) {
            console.error('Error loading students:', error);
            this.showAlert('Error loading students: ' + error.message, 'error');
        } finally {
            this.showLoading(false);
        }
    }

    filterStudents(searchTerm = '') {
        const branch = document.getElementById('branchFilter').value;
        
        this.filteredStudents = this.students.filter(student => {
            const matchesBranch = !branch || student.branch === branch;
            const matchesSearch = !searchTerm || 
                student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                student.pin.toLowerCase().includes(searchTerm.toLowerCase());
            
            return matchesBranch && matchesSearch;
        });
        
        this.renderStudents();
        this.updateStudentCount();
    }

    renderStudents() {
        const container = document.getElementById('studentsList');
        const noStudents = document.getElementById('noStudents');
        
        if (this.filteredStudents.length === 0) {
            container.style.display = 'none';
            noStudents.style.display = 'block';
            return;
        }
        
        container.style.display = 'grid';
        noStudents.style.display = 'none';
        
        container.innerHTML = this.filteredStudents.map(student => {
            const attendanceStatus = this.attendanceData[student.pin] || '';
            const presentClass = attendanceStatus === 'Present' ? 'selected' : '';
            const absentClass = attendanceStatus === 'Absent' ? 'selected' : '';
            
            return `
                <div class="student-card" data-pin="${student.pin}">
                    <div class="student-info">
                        <div class="student-avatar">
                            ${student.name.charAt(0).toUpperCase()}
                        </div>
                        <div class="student-details">
                            <h4>${student.name}</h4>
                            <p>PIN: ${student.pin} | ${student.branch}</p>
                        </div>
                    </div>
                    <div class="attendance-toggle">
                        <div class="toggle-option present ${presentClass}" 
                             onclick="bulkManager.setAttendance('${student.pin}', 'Present')">
                            <i class="fas fa-check"></i> Present
                        </div>
                        <div class="toggle-option absent ${absentClass}" 
                             onclick="bulkManager.setAttendance('${student.pin}', 'Absent')">
                            <i class="fas fa-times"></i> Absent
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    setAttendance(studentPin, status) {
        // Update attendance data
        this.attendanceData[studentPin] = status;
        
        // Update UI
        const studentCard = document.querySelector(`[data-pin="${studentPin}"]`);
        if (studentCard) {
            const presentOption = studentCard.querySelector('.present');
            const absentOption = studentCard.querySelector('.absent');
            
            // Remove selected class from both options
            presentOption.classList.remove('selected');
            absentOption.classList.remove('selected');
            
            // Add selected class to the chosen option
            if (status === 'Present') {
                presentOption.classList.add('selected');
            } else if (status === 'Absent') {
                absentOption.classList.add('selected');
            }
        }
        
        this.updateSummary();
    }

    markAllPresent() {
        this.filteredStudents.forEach(student => {
            this.attendanceData[student.pin] = 'Present';
        });
        this.renderStudents();
        this.updateSummary();
    }

    markAllAbsent() {
        this.filteredStudents.forEach(student => {
            this.attendanceData[student.pin] = 'Absent';
        });
        this.renderStudents();
        this.updateSummary();
    }

    clearAll() {
        this.filteredStudents.forEach(student => {
            delete this.attendanceData[student.pin];
        });
        this.renderStudents();
        this.updateSummary();
    }

    updateSummary() {
        const presentCount = Object.values(this.attendanceData).filter(status => status === 'Present').length;
        const absentCount = Object.values(this.attendanceData).filter(status => status === 'Absent').length;
        const totalCount = this.filteredStudents.length;
        
        document.getElementById('presentCount').textContent = presentCount;
        document.getElementById('absentCount').textContent = absentCount;
        document.getElementById('totalCount').textContent = totalCount;
    }

    updateStudentCount() {
        const count = this.filteredStudents.length;
        document.getElementById('studentCount').textContent = `${count} student${count !== 1 ? 's' : ''} loaded`;
    }

    showAttendanceSummary() {
        document.getElementById('attendanceSummary').style.display = 'block';
        this.updateSummary();
    }

    showLoading(show) {
        document.getElementById('loadingStudents').style.display = show ? 'block' : 'none';
        document.getElementById('studentsList').style.display = show ? 'none' : 'grid';
        document.getElementById('noStudents').style.display = show ? 'none' : 'block';
    }

    async saveBulkAttendance() {
        if (!this.validateForm()) {
            this.showAlert('Please select both date and subject before saving.', 'warning');
            return;
        }

        const date = document.getElementById('attendanceDate').value;
        const subject = document.getElementById('attendanceSubject').value;
        
        // Prepare attendance records
        const attendanceRecords = Object.entries(this.attendanceData)
            .filter(([pin, status]) => status && this.filteredStudents.some(s => s.pin === pin))
            .map(([pin, status]) => ({
                student_pin: pin,
                status: status
            }));

        if (attendanceRecords.length === 0) {
            this.showAlert('No attendance records to save. Please mark attendance for at least one student.', 'warning');
            return;
        }

        const data = {
            date: date,
            subject: subject,
            attendance_records: attendanceRecords
        };

        try {
            this.showAlert('Saving attendance records...', 'info');
            
            const response = await fetch('/bulk_attendance_save', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (response.ok) {
                this.showAlert(result.message, 'success');
                // Clear attendance data after successful save
                this.attendanceData = {};
                this.renderStudents();
                this.updateSummary();
            } else {
                throw new Error(result.error || 'Failed to save attendance');
            }
        } catch (error) {
            console.error('Error saving attendance:', error);
            this.showAlert('Error saving attendance: ' + error.message, 'error');
        }
    }

    showAlert(message, type) {
        // Remove existing alerts
        const existingAlerts = document.querySelectorAll('.alert');
        existingAlerts.forEach(alert => alert.remove());

        // Create new alert
        const alert = document.createElement('div');
        alert.className = `alert alert-${type}`;
        alert.innerHTML = `
            <i class="fas fa-info-circle"></i>
            ${message}
        `;

        // Insert at the top of the container
        const container = document.querySelector('.bulk-attendance-container');
        container.insertBefore(alert, container.firstChild);

        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (alert.parentNode) {
                alert.remove();
            }
        }, 5000);
    }
}

// Initialize the bulk attendance manager
const bulkManager = new BulkAttendanceManager();

// Global functions for button onclick events
function loadStudents() {
    bulkManager.loadStudents();
}

function markAllPresent() {
    bulkManager.markAllPresent();
}

function markAllAbsent() {
    bulkManager.markAllAbsent();
}

function clearAll() {
    bulkManager.clearAll();
}

function saveBulkAttendance() {
    bulkManager.saveBulkAttendance();
}
