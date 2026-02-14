#!/usr/bin/python3
from fastapi import FastAPI, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from auth.jwt_hander import create_access_token, verify_token
import sqlite3
import json

app = FastAPI()

VALID_API_KEYS = {
	"test-user": "dGVzdC1rZXk=",
	"admin-user": "YWRtaW4ta2V5"
}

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


def validateApiKey(api_key: str):

	if api_key in VALID_API_KEYS.values():
		return True
	else:
		return False


@app.post("/tasks")
async def create_task(
	request: Task,
	authorization: Optional[str] = Header(None)
):
	conn = getDbConnection()

	if not authorization or validateApiKey(authorization) == False:
		raise HTTPException(
			status_code=401,
			detail="Invalid API Key",
		)

	try:
		cursor = conn.cursor()
		cursor.execute(
			"INSERT INTO tasks (text, completed) VALUES (?, ?)",
			(request.text, 1 if request.completed else 0)
		)
		conn.commit()

		return {"message": "success"}
	except Exception as e:
		raise HTTPException(status_code=500, detail=str(e))
	finally:
		conn.close()


@app.get("/tasks")
async def get_tasks(authorization: Optional[str] = Header(None)):

	conn = getDbConnection()

	if not authorization or validateApiKey(authorization) == False:
		raise HTTPException(
			status_code=401,
			detail="Invalid API Key",
		)

	try:
		cursor = conn.cursor()
		res = cursor.execute('SELECT * FROM tasks')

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
	
	if not authorization or validateApiKey(authorization) == False:
		raise HTTPException(
			status_code=401,
			detail="Invalid API Key",
		)

	conn = getDbConnection();

	try:
		cursor = conn.cursor()
		cursor.execute("""
				DELETE FROM tasks WHERE id = ?
				RETURNING id, text, completed
			""", (task_id,))

		deleted_task = cursor.fetchone()

		if not deleted_task:
			raise HTTPException(status_code=404, detail="Task not found")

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
	
	if not authorization or validateApiKey(authorization) == False:
		raise HTTPException(status_code=404, detail="Invalid API Key")

	conn = getDbConnection()
	try:
		cursor = conn.cursor()
		cursor.execute("""
			UPDATE tasks
			SET completed = ?
			WHERE id = ?
			RETURNING id, text, completed, createdAt
		""", (1 if status.completed else 0, task_id))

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