#!/usr/bin/python3

import sys

sys.path.append('..')

from config import SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES
from datetime import datetime, timedelta, timezone
import jwt

def create_access_token(username: str, email: str):
	payload = {
		"sub": username,
		"email": email,
	}

	token = jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)
	return token

def verify_token(token: str):
	try:
		payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
		return {
			"valid": True,
			"username": payload.get("sub"),
			"email": payload.get("email")
		}
	except jwt.ExpiredSignatureError:
		return {"valid": False, "error": "Token wygasł"}
	except jwt.InvalidTokenError:
		return {"valid": False, "error": "Nieprawidłowy token"}


# print(create_access_token("michal55", "michal@gmail.com"))
# print(verify_token("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJtaWNoYWw1NSIsImVtYWlsIjoibWljaGFsQGdtYWlsLmNvbSJ9.OLqyq3hLbdxvO4Zh00EYS9HCzR8uWPZlXJ02PvJraf0"))