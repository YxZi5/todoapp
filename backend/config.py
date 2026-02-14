#!/usr/bin/python3

import os
from dotenv import load_dotenv

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY", "9c843bdadb95d665875e5669294bdff96aed941705044420e9d3fc14cdc6245d")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30