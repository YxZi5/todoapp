#!/bin/bash

# list existed tasks
curl -X GET "http://127.0.0.1:3001/tasks" -H "Content-type: application/json" -H "authorization: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJqYW4xMzM3IiwiZW1haWwiOiJqYW5AZ21haWwuY29tIn0.nRGft_N3J_EqUTUG3J5oy__nrybzpKL5gXI3I_IIcGM"

# add new task
# curl -X POST "http://127.0.0.1:3001/tasks" -H "Content-type: application/json" -H "authorization: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJqYW4xMzM3IiwiZW1haWwiOiJqYW5AZ21haWwuY29tIn0.nRGft_N3J_EqUTUG3J5oy__nrybzpKL5gXI3I_IIcGM" -d '{"text": "Przetestowac wszystkie endpointy REST API aplikacji", "completed": false}'

# usuniecie taska
# curl -X DELETE "http://127.0.0.1:3001/tasks/10" -H "Content-type: application/json" -H "authorization: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJqYW4xMzM3IiwiZW1haWwiOiJqYW5AZ21haWwuY29tIn0.nRGft_N3J_EqUTUG3J5oy__nrybzpKL5gXI3I_IIcGM"

# update task status
# curl -X PUT "http://127.0.0.1:3001/tasks/10" -H "Content-type: application/json" -H "authorization: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJqYW4xMzM3IiwiZW1haWwiOiJqYW5AZ21haWwuY29tIn0.nRGft_N3J_EqUTUG3J5oy__nrybzpKL5gXI3I_IIcGM" -d '{"completed": true}'

# register new user in db
# curl -X POST "http://127.0.0.1:3001/register" -H "Content-type: application/json" -d '{"username": "jan1337", "email": "jan@gmail.com", "password": "haslo123"}'

# login user
# curl -X POST "http://127.0.0.1:3001/login" -H "Content-type: application/json" -d '{"username": "jan1337", "password": "haslo123"}'
echo \