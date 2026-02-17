#!/usr/bin/python3
from fastapi import FastAPI, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from auth.jwt_handler import create_access_token, verify_token
import sqlite3
import json
import bcrypt

app = FastAPI()

# W development - zezwala na wszystko, aplikacja uruchamiana z lokalizacji
# file:// równiez moze sie wtedy odwolywac do api
app.add_middleware(
	CORSMiddleware,
	allow_origins=["*"],
	allow_credentials=True,
	allow_methods=["*"],
	allow_headers=["*"],
)

class Task(BaseModel):
	text: str
	completed: bool

def getDbConnection():
	con = sqlite3.connect("database.db")
	return con

def GetUserIdByToken(token: str):
	conn = getDbConnection()
	try:
		cursor = conn.cursor()
		cursor.execute("SELECT id FROM users WHERE authorization_token = ?", (token,))

		user = cursor.fetchone()
		if not user:
			return None

		return user[0]
	finally:
		conn.close()

@app.post("/tasks")
async def create_task(
	request: Task,
	authorization: Optional[str] = Header(None)
):

	if not authorization:
		raise HTTPException(status_code=401, detail="Missing authorization header")
	
	user_id = GetUserIdByToken(authorization)
	if not user_id:
		raise HTTPException(status_code=401, detail="Invalid token")

	conn = getDbConnection()
	try:
		cursor = conn.cursor()
		cursor.execute(
			"INSERT INTO tasks (text, completed, user_id) VALUES (?, ?, ?)",
			(request.text, 1 if request.completed else 0, user_id)
		)
		conn.commit()

		return {"message": "success"}
	except Exception as e:
		raise HTTPException(status_code=500, detail=str(e))
	finally:
		conn.close()


@app.get("/tasks")
async def get_tasks(authorization: Optional[str] = Header(None)):

	if not authorization:
		raise HTTPException(status_code=401, detail="Missing authorization header")

	user_id = GetUserIdByToken(authorization)
	if not user_id:
		raise HTTPException(status_code=401, detail="Invalid token")

	conn = getDbConnection()
	try:
		cursor = conn.cursor()
		res = cursor.execute('SELECT * FROM tasks WHERE user_id = ?', (user_id,))

		columns = [col[0] for col in cursor.description]
		rows = res.fetchall()

		result = []
		for row in rows:
			result.append(dict(zip(columns, row)))

		return {"data": result}
	except Exception as e:
		raise HTTPException(status_code=500, detail=str(e))
	finally:
		conn.close()

# Endpoint for deleting tasks
@app.delete("/tasks/{task_id}")
async def delete_task(
		task_id: int,
		authorization: Optional[str] = Header(None)
):
	
	if not authorization:
		raise HTTPException(status_code=401, detail="Invalid API Key")

	user_id = GetUserIdByToken(authorization)
	if not user_id:
		raise HTTPException(status_code=401, detail="Invalid token")

	conn = getDbConnection();

	try:
		cursor = conn.cursor()

		# deleting by task_id and user_id to verify that the user is the owner of deleting task
		cursor.execute("""
				DELETE FROM tasks WHERE id = ? AND user_id = ?
				RETURNING id, text, completed
			""", (task_id, user_id))

		deleted_task = cursor.fetchone()

		if not deleted_task:
			raise HTTPException(status_code=404, detail="Task not found or access denied")

		conn.commit()
		
		deleted_task_dict = {
			"id": deleted_task[0],
			"text": deleted_task[1],
			"completed": bool(deleted_task[2]),
			"createdAt": deleted_task[3] if len(deleted_task) > 3 else None
		}

		return {
			"message": "Task deleted successfuly",
			"deleted_task": deleted_task_dict
		}

	except Exception as e:
		conn.rollback()
		raise HTTPException(status_code=500, detail=str(e))
	finally:
		conn.close()

# object required by endpoint for updating status of task
class TaskStatusUpdate(BaseModel):
	completed: bool

# Endpoint for updating status of task
@app.put("/tasks/{task_id}")
async def update_task(
	task_id: int,
	status: TaskStatusUpdate,
	authorization: Optional[str] = Header(None)
):
	
	if not authorization:
		raise HTTPException(status_code=401, detail="Missing authorization header")

	user_id = GetUserIdByToken(authorization)
	if not user_id:
		raise HTTPException(status_code=401, detail="Invalid token")

	conn = getDbConnection()
	try:
		cursor = conn.cursor()
		cursor.execute("""
			UPDATE tasks
			SET completed = ?
			WHERE id = ? AND user_id = ?
			RETURNING id, text, completed, createdAt
		""", (1 if status.completed else 0, task_id, user_id))

		updated = cursor.fetchone()
		if not updated:
			raise HTTPException(status_code=404, detail="Task not found")

		conn.commit()
		
		return {
			"id": updated[0],
			"text": updated[1],
			"completed": updated[2],
			"createdAt": updated[3]
		}

	except Exception as e:
		conn.rollback()
		raise HTTPException(status_code=500, detail=str(e))
	finally:
		conn.close()

class UserRegister(BaseModel):
	username: str
	email: str
	password: str

@app.post("/register")
async def register(userData: UserRegister):
	conn = getDbConnection()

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
	except HTTPException:
		raise
	except Exception as e:
		conn.rollback()
		raise HTTPException(status_code=500, detail=str(e))
	finally:
		conn.close()

class UserLogin(BaseModel):
	username: str
	password: str

@app.post("/login")
async def login(userData: UserLogin):
	conn = getDbConnection()

	try:
		cursor = conn.cursor()

		cursor.execute("SELECT id, username, email, password, authorization_token FROM users WHERE username = ?", (userData.username,))

		user = cursor.fetchone()
		if not user:
			raise HTTPException(status_code=401, detail="Invalid username or password")

		# check password
		stored_hash = user[3].encode('utf-8')
		UserInputedPassword = userData.password.encode('utf-8')
		if not bcrypt.checkpw(UserInputedPassword, stored_hash):
			raise HTTPException(status_code=401, detail="Invalid username or password")

		return {
			"message": "Login successful",
			"access_token": user[4],
			"username": user[1]
		}
	except HTTPException:
		raise
	except Exception as e:
		conn.rollback()
		raise HTTPException(status_code=500, detail=str(e))
	finally:
		conn.close()
