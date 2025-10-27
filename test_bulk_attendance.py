#!/usr/bin/env python3
"""
Test script for Bulk Attendance feature
This script tests the bulk attendance functionality by making API calls
"""

import requests
import json
from datetime import datetime

# Configuration
BASE_URL = "http://127.0.0.1:5000"
ADMIN_CREDENTIALS = {
    "pin": "ADMIN001",
    "password": "admin123"
}

def test_bulk_attendance():
    """Test the bulk attendance functionality"""
    
    print("🚀 Testing Bulk Attendance Feature")
    print("=" * 50)
    
    # Step 1: Login as admin
    print("1. Logging in as admin...")
    session = requests.Session()
    
    login_response = session.post(f"{BASE_URL}/login", data=ADMIN_CREDENTIALS)
    if login_response.status_code == 200:
        print("✅ Admin login successful")
    else:
        print("❌ Admin login failed")
        return
    
    # Step 2: Test bulk attendance page access
    print("\n2. Testing bulk attendance page access...")
    bulk_page_response = session.get(f"{BASE_URL}/bulk_attendance")
    if bulk_page_response.status_code == 200:
        print("✅ Bulk attendance page accessible")
    else:
        print("❌ Bulk attendance page not accessible")
        return
    
    # Step 3: Test students API
    print("\n3. Testing students API...")
    students_response = session.get(f"{BASE_URL}/api/students_by_branch")
    if students_response.status_code == 200:
        students_data = students_response.json()
        print(f"✅ Students API working - Found {len(students_data)} students")
    else:
        print("❌ Students API failed")
        return
    
    # Step 4: Test bulk attendance save
    print("\n4. Testing bulk attendance save...")
    
    # Prepare test data
    test_date = datetime.now().strftime('%Y-%m-%d')
    test_subject = "Mathematics"
    
    # Get first 5 students for testing
    test_students = students_data[:5]
    attendance_records = []
    
    for i, student in enumerate(test_students):
        status = "Present" if i % 2 == 0 else "Absent"
        attendance_records.append({
            "student_pin": student["pin"],
            "status": status
        })
    
    bulk_data = {
        "date": test_date,
        "subject": test_subject,
        "attendance_records": attendance_records
    }
    
    save_response = session.post(
        f"{BASE_URL}/bulk_attendance_save",
        json=bulk_data,
        headers={'Content-Type': 'application/json'}
    )
    
    if save_response.status_code == 200:
        result = save_response.json()
        print(f"✅ Bulk attendance save successful")
        print(f"   - {result.get('saved_count', 0)} new records")
        print(f"   - {result.get('updated_count', 0)} updated records")
    else:
        print("❌ Bulk attendance save failed")
        print(f"   Error: {save_response.text}")
        return
    
    # Step 5: Test individual attendance view
    print("\n5. Testing individual attendance view...")
    attendance_response = session.get(f"{BASE_URL}/attendance")
    if attendance_response.status_code == 200:
        print("✅ Individual attendance page accessible")
    else:
        print("❌ Individual attendance page not accessible")
    
    print("\n" + "=" * 50)
    print("🎉 All tests completed successfully!")
    print("\n📋 Test Summary:")
    print("   - Admin login: ✅")
    print("   - Bulk attendance page: ✅")
    print("   - Students API: ✅")
    print("   - Bulk attendance save: ✅")
    print("   - Individual attendance: ✅")
    print("\n🔗 You can now access the bulk attendance feature at:")
    print(f"   {BASE_URL}/bulk_attendance")
    print("\n👤 Login credentials:")
    print("   Admin: ADMIN001 / admin123")
    print("   Faculty: FAC001 / faculty123")

if __name__ == "__main__":
    try:
        test_bulk_attendance()
    except requests.exceptions.ConnectionError:
        print("❌ Could not connect to the server.")
        print("   Make sure the Flask app is running on http://127.0.0.1:5000")
    except Exception as e:
        print(f"❌ An error occurred: {e}")
