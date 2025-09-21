#!/usr/bin/env python3
"""
Student Attendance Management System
Run script for the Flask application
"""
import os
from app import app

if __name__ == '__main__':
    # Get configuration from environment variables
    host = os.getenv('FLASK_HOST', '0.0.0.0')
    port = int(os.getenv('FLASK_PORT', 5000))
    debug = os.getenv('FLASK_DEBUG', 'True').lower() == 'true'

    print("="*50)
    print("🎓 Student Attendance Management System")
    print("="*50)
    print(f"🌐 Server: http://{host}:{port}")
    print(f"🔧 Debug Mode: {'ON' if debug else 'OFF'}")
    print("💾 Database: MongoDB")
    print("="*50)
    print("📝 Default Login Credentials:")
    print("   PIN: admin")
    print("   Password: admin123")
    print("="*50)

    try:
        app.run(host=host, port=port, debug=debug)
    except KeyboardInterrupt:
        print("\n👋 Server stopped by user")
    except Exception as e:
        print(f"❌ Error starting server: {e}")
