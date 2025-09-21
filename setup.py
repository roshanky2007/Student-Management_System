#!/usr/bin/env python3
"""
Setup script for Student Attendance Management System
This script helps with initial database setup and configuration
"""

from pymongo import MongoClient
from werkzeug.security import generate_password_hash
from datetime import datetime
import os

def create_default_admin():
    """Create default admin user"""
    try:
        # Connect to MongoDB
        client = MongoClient('mongodb://localhost:27017/')
        db = client.student_attendance_db
        users = db.users

        # Check if admin exists
        if users.find_one({'pin': 'admin'}):
            print("✅ Admin user already exists")
            return

        # Create admin user
        admin_data = {
            'name': 'System Administrator',
            'pin': 'admin',
            'password': generate_password_hash('admin123'),
            'role': 'admin',
            'branch': 'ADMIN',
            'created_at': datetime.now()
        }

        users.insert_one(admin_data)
        print("✅ Default admin user created successfully")
        print("   PIN: admin")
        print("   Password: admin123")

    except Exception as e:
        print(f"❌ Error creating admin user: {e}")

def create_sample_data():
    """Create sample subjects and data"""
    try:
        client = MongoClient('mongodb://localhost:27017/')
        db = client.student_attendance_db

        # Create sample subjects
        subjects = db.subjects
        if subjects.count_documents({}) == 0:
            sample_subjects = [
                {'name': 'Mathematics', 'code': 'MATH101', 'branch': 'CSE', 'credits': 4, 'created_at': datetime.now()},
                {'name': 'Physics', 'code': 'PHY101', 'branch': 'CSE', 'credits': 3, 'created_at': datetime.now()},
                {'name': 'Computer Programming', 'code': 'CS101', 'branch': 'CSE', 'credits': 4, 'created_at': datetime.now()},
                {'name': 'English', 'code': 'ENG101', 'branch': 'CSE', 'credits': 2, 'created_at': datetime.now()},
                {'name': 'Data Structures', 'code': 'CS201', 'branch': 'CSE', 'credits': 4, 'created_at': datetime.now()},
            ]
            subjects.insert_many(sample_subjects)
            print("✅ Sample subjects created")

        # Create sample student
        users = db.users
        if not users.find_one({'pin': 'student001'}):
            student_data = {
                'name': 'John Doe',
                'pin': 'student001',
                'password': generate_password_hash('password123'),
                'role': 'student',
                'branch': 'CSE',
                'created_at': datetime.now()
            }
            users.insert_one(student_data)
            print("✅ Sample student created")
            print("   PIN: student001")
            print("   Password: password123")

    except Exception as e:
        print(f"❌ Error creating sample data: {e}")

def check_mongodb_connection():
    """Check MongoDB connection"""
    try:
        client = MongoClient('mongodb://localhost:27017/', serverSelectionTimeoutMS=5000)
        client.server_info()
        print("✅ MongoDB connection successful")
        return True
    except Exception as e:
        print(f"❌ MongoDB connection failed: {e}")
        print("   Please make sure MongoDB is running on localhost:27017")
        return False

def main():
    """Main setup function"""
    print("🎓 Student Attendance Management System - Setup")
    print("=" * 50)

    # Check MongoDB connection
    if not check_mongodb_connection():
        print("\n❌ Setup failed. Please ensure MongoDB is running.")
        return

    # Create default admin
    create_default_admin()

    # Create sample data
    create_sample_data()

    print("\n" + "=" * 50)
    print("✅ Setup completed successfully!")
    print("\n📝 Quick Start:")
    print("   1. Run: python app.py")
    print("   2. Open: http://localhost:5000")
    print("   3. Login with: admin / admin123")
    print("\n🎯 For students, use: student001 / password123")
    print("=" * 50)

if __name__ == '__main__':
    main()
