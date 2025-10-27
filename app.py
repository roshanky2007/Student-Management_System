from flask import Flask, render_template, request, redirect, url_for, session, flash, jsonify
from flask_pymongo import PyMongo
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timedelta
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)
app.secret_key = os.getenv('SECRET_KEY', 'your-secret-key-here')

# MongoDB Configuration
app.config['MONGO_URI'] = os.getenv('MONGO_URI', 'mongodb://localhost:27017/student_attendance_db')
mongo = PyMongo(app)

# Collections
students = mongo.db.students
attendance = mongo.db.attendance
subjects = mongo.db.subjects
marks = mongo.db.marks
users = mongo.db.users

@app.route('/')
def home():
    return render_template('loginpage.html')

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        pin = request.form.get('pin')
        password = request.form.get('password')

        # Check if user exists
        user = users.find_one({'pin': pin})

        if user and check_password_hash(user['password'], password):
            session['user_id'] = str(user['_id'])
            session['user_pin'] = user['pin']
            session['user_name'] = user['name']
            session['user_role'] = user['role']
            flash('Login successful!', 'success')
            return redirect(url_for('dashboard'))
        else:
            flash('Invalid PIN or password!', 'error')

    return render_template('loginpage.html')

@app.route('/register', methods=['POST'])
def register():
    name = request.form.get('name')
    pin = request.form.get('pin')
    password = request.form.get('password')
    role = request.form.get('role', 'student')
    branch = request.form.get('branch', 'CSE')

    # Check if user already exists
    if users.find_one({'pin': pin}):
        flash('PIN already exists!', 'error')
        return redirect(url_for('home'))

    # Create new user
    hashed_password = generate_password_hash(password)
    user_data = {
        'name': name,
        'pin': pin,
        'password': hashed_password,
        'role': role,
        'branch': branch,
        'created_at': datetime.now()
    }

    users.insert_one(user_data)
    flash('Registration successful! Please login.', 'success')
    return redirect(url_for('home'))

@app.route('/dashboard')
def dashboard():
    if 'user_id' not in session:
        return redirect(url_for('home'))

    # Get user statistics
    user_pin = session['user_pin']
    total_attendance = attendance.count_documents({'student_pin': user_pin})
    present_count = attendance.count_documents({'student_pin': user_pin, 'status': 'Present'})
    attendance_percentage = (present_count / total_attendance * 100) if total_attendance > 0 else 0

    stats = {
        'total_attendance': total_attendance,
        'present_count': present_count,
        'absent_count': total_attendance - present_count,
        'attendance_percentage': round(attendance_percentage, 2)
    }

    return render_template('aftlogin.html', stats=stats)

@app.route('/attendance')
def view_attendance():
    if 'user_id' not in session:
        return redirect(url_for('home'))

    # Get attendance records for the logged-in user
    user_pin = session['user_pin']
    attendance_records = list(attendance.find({'student_pin': user_pin}).sort('date', -1))
    
    # Get current date for the form
    current_date = datetime.now().strftime('%Y-%m-%d')

    return render_template('StudentAttendance.html', attendance_records=attendance_records, current_date=current_date)

@app.route('/add_attendance', methods=['POST'])
def add_attendance():
    if 'user_id' not in session:
        return redirect(url_for('home'))

    student_pin = request.form.get('student_pin')
    date = request.form.get('date')
    subject = request.form.get('subject')
    status = request.form.get('status')

    # Check if attendance for this date and subject already exists
    existing = attendance.find_one({
        'student_pin': student_pin,
        'date': date,
        'subject': subject
    })

    if existing:
        # Update existing record
        attendance.update_one(
            {'_id': existing['_id']},
            {'$set': {'status': status, 'updated_at': datetime.now()}}
        )
        flash('Attendance updated successfully!', 'success')
    else:
        # Create new record
        attendance_data = {
            'student_pin': student_pin,
            'date': date,
            'subject': subject,
            'status': status,
            'created_at': datetime.now()
        }
        attendance.insert_one(attendance_data)
        flash('Attendance added successfully!', 'success')

    return redirect(url_for('view_attendance'))

@app.route('/subjects')
def view_subjects():
    if 'user_id' not in session:
        return redirect(url_for('home'))

    # Get subjects for the user's branch
    user_branch = session.get('user_branch', 'CSE')
    subject_list = list(subjects.find({'branch': user_branch}))

    return render_template('StudentSubjects.html', subjects=subject_list)

@app.route('/add_subject', methods=['POST'])
def add_subject():
    if 'user_id' not in session:
        return redirect(url_for('home'))

    subject_name = request.form.get('subject_name')
    subject_code = request.form.get('subject_code')
    branch = request.form.get('branch')
    credits = request.form.get('credits', 3)

    subject_data = {
        'name': subject_name,
        'code': subject_code,
        'branch': branch,
        'credits': int(credits),
        'created_at': datetime.now()
    }

    subjects.insert_one(subject_data)
    flash('Subject added successfully!', 'success')
    return redirect(url_for('view_subjects'))

@app.route('/marks')
def view_marks():
    if 'user_id' not in session:
        return redirect(url_for('home'))

    # Get marks for the logged-in user
    user_pin = session['user_pin']
    marks_records = list(marks.find({'student_pin': user_pin}))

    # Calculate statistics
    if marks_records:
        total_marks = sum([m['marks'] for m in marks_records])
        avg_marks = total_marks / len(marks_records)
        highest_marks = max([m['marks'] for m in marks_records])
    else:
        total_marks = avg_marks = highest_marks = 0

    stats = {
        'total_subjects': len(marks_records),
        'average_marks': round(avg_marks, 2),
        'highest_marks': highest_marks,
        'total_marks': total_marks
    }

    return render_template('StudentMarks.html', marks_records=marks_records, stats=stats)

@app.route('/add_marks', methods=['POST'])
def add_marks():
    if 'user_id' not in session:
        return redirect(url_for('home'))

    student_pin = request.form.get('student_pin')
    subject = request.form.get('subject')
    marks_obtained = int(request.form.get('marks'))
    max_marks = int(request.form.get('max_marks', 100))

    # Calculate percentage and grade
    percentage = (marks_obtained / max_marks) * 100

    if percentage >= 90:
        grade = 'A+'
    elif percentage >= 80:
        grade = 'A'
    elif percentage >= 70:
        grade = 'B+'
    elif percentage >= 60:
        grade = 'B'
    elif percentage >= 50:
        grade = 'C'
    else:
        grade = 'F'

    marks_data = {
        'student_pin': student_pin,
        'subject': subject,
        'marks': marks_obtained,
        'max_marks': max_marks,
        'percentage': round(percentage, 2),
        'grade': grade,
        'created_at': datetime.now()
    }

    marks.insert_one(marks_data)
    flash('Marks added successfully!', 'success')
    return redirect(url_for('view_marks'))

@app.route('/api/attendance_data')
def attendance_data():
    if 'user_id' not in session:
        return jsonify({'error': 'Unauthorized'}), 401

    user_pin = session['user_pin']

    # Get attendance data for chart
    pipeline = [
        {'$match': {'student_pin': user_pin}},
        {'$group': {
            '_id': '$status',
            'count': {'$sum': 1}
        }}
    ]

    result = list(attendance.aggregate(pipeline))

    data = {'Present': 0, 'Absent': 0}
    for item in result:
        data[item['_id']] = item['count']

    return jsonify(data)

@app.route('/bulk_attendance')
def bulk_attendance():
    if 'user_id' not in session:
        return redirect(url_for('home'))
    
    # Check if user has permission to access bulk attendance
    if session.get('user_role') not in ['admin', 'faculty']:
        flash('Access denied. Only admins and faculty can access bulk attendance.', 'error')
        return redirect(url_for('dashboard'))
    
    # Get all students for bulk attendance
    all_students = list(users.find({'role': 'student'}).sort('name', 1))
    
    # Get subjects for dropdown
    all_subjects = list(subjects.find({}).sort('name', 1))
    
    return render_template('BulkAttendance.html', students=all_students, subjects=all_subjects)

@app.route('/api/students_by_branch')
def students_by_branch():
    if 'user_id' not in session:
        return jsonify({'error': 'Unauthorized'}), 401
    
    branch = request.args.get('branch', 'CSE')
    students = list(users.find({'role': 'student', 'branch': branch}).sort('name', 1))
    
    # Convert ObjectId to string for JSON serialization
    for student in students:
        student['_id'] = str(student['_id'])
    
    return jsonify(students)

@app.route('/bulk_attendance_save', methods=['POST'])
def bulk_attendance_save():
    if 'user_id' not in session:
        return redirect(url_for('home'))
    
    # Check if user has permission
    if session.get('user_role') not in ['admin', 'faculty']:
        flash('Access denied. Only admins and faculty can save bulk attendance.', 'error')
        return redirect(url_for('dashboard'))
    
    try:
        data = request.get_json()
        date = data.get('date')
        subject = data.get('subject')
        attendance_records = data.get('attendance_records', [])
        
        if not date or not subject or not attendance_records:
            return jsonify({'error': 'Missing required data'}), 400
        
        # Process each attendance record
        saved_count = 0
        updated_count = 0
        
        for record in attendance_records:
            student_pin = record.get('student_pin')
            status = record.get('status')
            
            if not student_pin or not status:
                continue
            
            # Check if attendance for this date and subject already exists
            existing = attendance.find_one({
                'student_pin': student_pin,
                'date': date,
                'subject': subject
            })
            
            if existing:
                # Update existing record
                attendance.update_one(
                    {'_id': existing['_id']},
                    {'$set': {'status': status, 'updated_at': datetime.now()}}
                )
                updated_count += 1
            else:
                # Create new record
                attendance_data = {
                    'student_pin': student_pin,
                    'date': date,
                    'subject': subject,
                    'status': status,
                    'created_at': datetime.now()
                }
                attendance.insert_one(attendance_data)
                saved_count += 1
        
        return jsonify({
            'success': True,
            'message': f'Bulk attendance saved successfully! {saved_count} new records, {updated_count} updated.',
            'saved_count': saved_count,
            'updated_count': updated_count
        })
        
    except Exception as e:
        return jsonify({'error': f'Error saving bulk attendance: {str(e)}'}), 500

@app.route('/logout')
def logout():
    session.clear()
    flash('You have been logged out successfully!', 'info')
    return redirect(url_for('home'))

# Initialize sample data
def init_db():
    # Create default subjects if none exist
    if subjects.count_documents({}) == 0:
        default_subjects = [
            {'name': 'Mathematics', 'code': 'MATH101', 'branch': 'CSE', 'credits': 4},
            {'name': 'Science', 'code': 'SCI101', 'branch': 'CSE', 'credits': 3},
            {'name': 'English', 'code': 'ENG101', 'branch': 'CSE', 'credits': 3},
            {'name': 'History', 'code': 'HIS101', 'branch': 'CSE', 'credits': 2},
            {'name': 'Computer Programming', 'code': 'CS101', 'branch': 'CSE', 'credits': 4},
        ]
        subjects.insert_many(default_subjects)
        print("Default subjects created!")
    
    # Create sample students if none exist
    if users.count_documents({'role': 'student'}) == 0:
        sample_students = []
        for i in range(1, 61):  # Create 60 sample students
            student_data = {
                'name': f'Student {i:02d}',
                'pin': f'STU{i:03d}',
                'password': generate_password_hash('password123'),
                'role': 'student',
                'branch': 'CSE' if i <= 30 else 'ECE' if i <= 45 else 'ME',
                'created_at': datetime.now()
            }
            sample_students.append(student_data)
        
        users.insert_many(sample_students)
        print("Sample students created!")
    
    # Create admin user if none exists
    if users.count_documents({'role': 'admin'}) == 0:
        admin_data = {
            'name': 'Admin User',
            'pin': 'ADMIN001',
            'password': generate_password_hash('admin123'),
            'role': 'admin',
            'branch': 'CSE',
            'created_at': datetime.now()
        }
        users.insert_one(admin_data)
        print("Admin user created! PIN: ADMIN001, Password: admin123")
    
    # Create faculty user if none exists
    if users.count_documents({'role': 'faculty'}) == 0:
        faculty_data = {
            'name': 'Faculty User',
            'pin': 'FAC001',
            'password': generate_password_hash('faculty123'),
            'role': 'faculty',
            'branch': 'CSE',
            'created_at': datetime.now()
        }
        users.insert_one(faculty_data)
        print("Faculty user created! PIN: FAC001, Password: faculty123")

if __name__ == '__main__':
    init_db()
    app.run(debug=True, host='0.0.0.0', port=5000)
