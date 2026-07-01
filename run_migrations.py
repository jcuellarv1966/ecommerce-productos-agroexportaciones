#!/usr/bin/env python3
import psycopg2
from pathlib import Path
import os

# Configuration
DB_HOST = os.getenv('DB_HOST', 'localhost')
DB_PORT = os.getenv('DB_PORT', '5432')
DB_NAME = os.getenv('DB_NAME', 'agroancash')
DB_USER = os.getenv('DB_USER', 'postgres')
DB_PASSWORD = os.getenv('DB_PASSWORD', 'postgres')

print("=== PostgreSQL Migration Script ===")
print(f"Connecting to: {DB_HOST}:{DB_PORT}")
print(f"Database: {DB_NAME}")
print()

try:
    # Connect to PostgreSQL
    conn = psycopg2.connect(
        host=DB_HOST,
        port=DB_PORT,
        database=DB_NAME,
        user=DB_USER,
        password=DB_PASSWORD
    )
    conn.autocommit = True
    cursor = conn.cursor()
    
    print("✓ Connected successfully")
    print()
    
    # Test connection
    cursor.execute("SELECT version();")
    version = cursor.fetchone()
    print(f"PostgreSQL version: {version[0]}")
    print()
    
    # List all migration files
    migrations = sorted(Path("migrations").glob("*.sql"))
    print(f"Found {len(migrations)} migration files:")
    for i, migration in enumerate(migrations, 1):
        print(f"  {i:3d}. {migration.name}")
    print()
    
    # Execute each migration
    successful_migrations = []
    failed_migrations = []
    
    for i, migration in enumerate(migrations, 1):
        print(f"Executing migration {i:3d}: {migration.name}")
        try:
            with open(migration, 'r') as f:
                sql = f.read()
            
            # Execute the SQL
            if sql.strip():
                cursor.execute(sql)
                print(f"  ✓ Success")
                successful_migrations.append((i, migration.name))
            else:
                print(f"  ⚠ Warning: File is empty, skipping")
                
        except Exception as e:
            print(f"  ✗ Error: {str(e)}")
            failed_migrations.append((i, migration.name, str(e)))
            break  # Stop on first error
    
    print()
    print("=== Migration Summary ===")
    print(f"Total migrations: {len(migrations)}")
    print(f"Successful: {len(successful_migrations)}")
    print(f"Failed: {len(failed_migrations)}")
    
    if successful_migrations:
        print()
        print("Successful migrations:")
        for i, name in successful_migrations:
            print(f"  {i:3d}. {name}")
    
    if failed_migrations:
        print()
        print("Failed migrations:")
        for i, name, error in failed_migrations:
            print(f"  {i:3d}. {name}")
            print(f"      Error: {error}")
        
        print()
        print("ATTENTION: Migration failed. Some tables may be partially created.")
        print("You may need to:")
        print("  1. Manually drop incomplete tables")
        print("  2. Run only the successful migrations")
        print("  3. Check database structure before continuing")
    
    # Verify table existence
    print()
    print("=== Verification ===")
    
    required_tables = ['profiles', 'buyer_product_interests', 'buyer_analytics', 
                       'profiles_backup', 'buyer_product_interests_backup', 'buyer_analytics_backup']
    
    for table in required_tables:
        try:
            cursor.execute(f"""
                SELECT COUNT(*) FROM information_schema.tables 
                WHERE table_schema = 'public' AND table_name = '{table}'
            """)
            exists = cursor.fetchone()[0] > 0
            status = "✓ EXISTS" if exists else "✗ MISSING"
            print(f"  {table}: {status}")
        except Exception as e:
            print(f"  {table}: ERROR - {e}")
    
    conn.close()
    print()
    print("✓ Connection closed")
    
except psycopg2.OperationalError as e:
    print(f"✗ Connection failed: {str(e)}")
    print()
    print("Please ensure PostgreSQL is running and accessible:")
    print("  - PostgreSQL is installed and running")
    print("  - Database 'agroancash' exists")
    print("  - User 'postgres' has permissions")
    print()
    print("To install PostgreSQL:")
    print("  # Ubuntu/Debian:")
    print("  sudo apt-get update && sudo apt-get install -y postgresql postgresql-contrib")
    print()
    print("  # macOS (with Homebrew):")
    print("  brew install postgresql")
    print()
    print("  # After installation, start PostgreSQL:")
    print("  brew services start postgresql")
    
except Exception as e:
    print(f"✗ Unexpected error: {str(e)}")
    import traceback
    traceback.print_exc()

print()
print("=== Migration script completed ===")