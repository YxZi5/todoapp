import sqlite3

# def init_db():
#     conn = sqlite3.connect('database.db')
#     cursor = conn.cursor()
    
#     # Tabela users
#     cursor.execute('''
#         CREATE TABLE tasks (
#         id INTEGER PRIMARY KEY AUTOINCREMENT,
#         text TEXT NOT NULL,
#         completed BOOLEAN NOT NULL DEFAULT 0,
#         createdAt TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
#         user_id INTEGER NOT NULL,
#         FOREIGN KEY (user_id) REFERENCES users(id)
#     );
#     ''')
    
#     conn.commit()
#     conn.close()

# # Wywołaj przy starcie aplikacji
# init_db()

try:
        cursor = conn.cursor()

        cursor.execute("SELECT id FROM users WHERE username = ? OR email = ?", (userData.username, userData.email))
        if cursor.fetchone():
            raise HTTPException(status_code=400, detail="User with this data already exists")

        salt = bcrypt.gensalt()
        hashedPassword = bcrypt.hashpw(userData.password.encode('utf-8'), salt)

        TokenJWT = create_access_token(userData.username, userData.email)

        # save user data in db
        cursor.execute("""
            INSERT INTO users (username, password, email, authorization_token)
            VALUES (?, ?, ?, ?)
        """, (userData.username, hashedPassword.decode('utf-8'), userData.email, TokenJWT))

        conn.commit()

        return {
            "message": "User registered successfully",
            "access_token": TokenJWT
        }

    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=str(e))