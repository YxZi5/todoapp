import sqlite3

def init_db():
    conn = sqlite3.connect('database.db')
    cursor = conn.cursor()
    
    # Tabela users
    cursor.execute('''
        CREATE TABLE tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        text TEXT NOT NULL,
        completed BOOLEAN NOT NULL DEFAULT 0,
        createdAt TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
        user_id INTEGER NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id)
    );
    ''')
    
    conn.commit()
    conn.close()

# Wywołaj przy starcie aplikacji
init_db()