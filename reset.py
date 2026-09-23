import sqlite3

conn = sqlite3.connect('mediverse.sqlite')
cursor = conn.cursor()

cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
tables = cursor.fetchall()

for table in tables:
    table_name = table[0]
    if table_name != 'sqlite_sequence':
        try:
            cursor.execute(f"DELETE FROM {table_name}")
            print(f"Cleared {table_name}")
        except Exception as e:
            print(f"Error clearing {table_name}: {e}")

conn.commit()
conn.close()
print("All demo data reset successfully.")
