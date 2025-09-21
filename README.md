# 🎓 Student Attendance Management System

A comprehensive Flask-based web application for managing student attendance, marks, and academic records with MongoDB integration.

## ✨ Features

### 🔐 Authentication System
- Secure user registration and login
- Role-based access (Student, Faculty, Admin)
- Password hashing with bcrypt
- Session management

### 📊 Dashboard
- Interactive attendance statistics
- Performance overview with charts
- Quick access to all modules
- Real-time data visualization

### 📅 Attendance Management
- Mark daily attendance by subject
- View attendance history
- Filter and search records
- Automatic percentage calculation
- Monthly and overall statistics

### 📚 Subject Management
- Add and manage subjects by branch
- Credit system integration
- Syllabus viewing (modal interface)
- Subject-wise attendance tracking

### 📈 Marks Management
- Record and track academic performance
- Grade calculation (A+, A, B+, B, C, F)
- Performance trend analysis
- Grade distribution charts
- Percentage-based progress bars

### 📱 Responsive Design
- Mobile-first responsive UI
- Modern gradient-based theme
- Interactive animations
- Bootstrap-inspired components

## 🛠️ Technology Stack

### Backend
- **Flask** - Python web framework
- **PyMongo** - MongoDB driver for Python
- **Flask-PyMongo** - Flask-MongoDB integration
- **bcrypt** - Password hashing
- **python-dotenv** - Environment variable management

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Modern styling with gradients and animations
- **JavaScript (ES6+)** - Interactive functionality
- **Chart.js** - Data visualization
- **Font Awesome** - Icon library

### Database
- **MongoDB** - NoSQL document database
- Collections: users, students, attendance, subjects, marks

## 🚀 Installation & Setup

### Prerequisites
- Python 3.7+
- MongoDB (local installation or MongoDB Atlas)
- Git (for cloning)

### Quick Start

1. **Clone/Extract the project**
   ```bash
   cd student_attendance_system
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv

   # On Windows
   venv\Scripts\activate

   # On macOS/Linux
   source venv/bin/activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment**
   - Copy `.env` file and update MongoDB connection string
   - For local MongoDB: `mongodb://localhost:27017/student_attendance_db`
   - For MongoDB Atlas: `mongodb+srv://username:password@cluster.mongodb.net/student_attendance_db`

5. **Run the application**
   ```bash
   python app.py
   # or
   python run.py
   ```

6. **Access the application**
   - Open browser and go to `http://localhost:5000`
   - Use default credentials: PIN: `admin`, Password: `admin123`

### 📁 Project Structure
```
student_attendance_system/
├── app.py                 # Main Flask application
├── run.py                # Application runner script
├── config.py             # Configuration settings
├── requirements.txt      # Python dependencies
├── .env                  # Environment variables
├── templates/            # HTML templates
│   ├── loginpage.html
│   ├── aftlogin.html
│   ├── StudentAttendance.html
│   ├── StudentSubjects.html
│   └── StudentMarks.html
├── static/               # Static assets
│   ├── css/
│   │   └── style.css    # Main stylesheet
│   ├── js/              # JavaScript files
│   │   ├── auth.js
│   │   ├── dashboard.js
│   │   ├── attendance.js
│   │   ├── subjects.js
│   │   └── marks.js
│   └── img/             # Images (if any)
└── README.md            # This file
```

## 🎯 Usage Guide

### For Students
1. **Login** with your PIN and password
2. **Dashboard** - View your attendance percentage and statistics
3. **Attendance** - Check your attendance records by subject
4. **Subjects** - View enrolled subjects and syllabus
5. **Marks** - Track your academic performance and grades

### For Faculty/Admin
1. **Login** with faculty credentials
2. **Add Attendance** - Mark student attendance
3. **Manage Subjects** - Add new subjects and update syllabus
4. **Enter Marks** - Record student performance
5. **Generate Reports** - View comprehensive analytics

## 🔧 Configuration Options

### Environment Variables (.env)
```bash
# Flask Configuration
SECRET_KEY=your-secret-key-here
FLASK_ENV=development
FLASK_HOST=0.0.0.0
FLASK_PORT=5000
FLASK_DEBUG=True

# MongoDB Configuration
MONGO_URI=mongodb://localhost:27017/student_attendance_db
```

### Database Collections

**users**: User authentication data
```json
{
  "_id": ObjectId,
  "name": "User Name",
  "pin": "unique_pin",
  "password": "hashed_password",
  "role": "student|faculty|admin",
  "branch": "CSE|AIML|MECH|etc",
  "created_at": DateTime
}
```

**attendance**: Daily attendance records
```json
{
  "_id": ObjectId,
  "student_pin": "student_pin",
  "date": "YYYY-MM-DD",
  "subject": "Subject Name",
  "status": "Present|Absent",
  "created_at": DateTime
}
```

**subjects**: Course information
```json
{
  "_id": ObjectId,
  "name": "Subject Name",
  "code": "SUBJ101",
  "branch": "CSE",
  "credits": 3,
  "created_at": DateTime
}
```

**marks**: Academic performance data
```json
{
  "_id": ObjectId,
  "student_pin": "student_pin",
  "subject": "Subject Name",
  "marks": 85,
  "max_marks": 100,
  "percentage": 85.0,
  "grade": "A",
  "created_at": DateTime
}
```

## 🎨 UI Features

### Design Elements
- **Gradient Backgrounds** - Modern purple-blue gradients
- **Card-based Layout** - Clean, organized information display
- **Responsive Grid** - Automatic layout adjustment
- **Interactive Charts** - Real-time data visualization
- **Smooth Animations** - Hover effects and transitions
- **Modal Dialogs** - Non-intrusive information display

### Accessibility
- Semantic HTML structure
- Keyboard navigation support
- Screen reader friendly
- High contrast design
- Mobile touch-friendly interface

## 🚀 Advanced Features

### Data Visualization
- **Attendance Charts** - Pie charts showing present/absent ratios
- **Performance Trends** - Bar charts for marks analysis
- **Grade Distribution** - Visual grade breakdown
- **Monthly Statistics** - Time-based attendance tracking

### Search & Filter
- **Real-time Search** - Instant filtering of records
- **Multi-criteria Filtering** - By date, subject, status, grade
- **Responsive Tables** - Mobile-friendly data display
- **Export Capabilities** - Print and export functionality

## 🔒 Security Features

- Password hashing using bcrypt
- Session-based authentication
- CSRF protection (can be enhanced)
- Input validation and sanitization
- Role-based access control
- Secure environment variable usage

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Flask community for excellent documentation
- MongoDB for flexible data storage
- Chart.js for beautiful visualizations
- Font Awesome for comprehensive icons
- Bootstrap team for design inspiration

## 📞 Support

For support, please contact:
- Email: support@studentattendance.com
- GitHub Issues: [Project Issues](https://github.com/your-username/student-attendance/issues)

---
**Made with ❤️ for educational institutions worldwide**
