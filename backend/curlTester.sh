#!/bin/bash

# list existed tasks
# curl -X GET "http://127.0.0.1:3001/tasks" -H "Content-type: application/json" -H "authorization: YWRtaW4ta2V5"

# add new task
# curl -X POST "http://127.0.0.1:3001/tasks" -H "Content-type: application/json" -H "authorization: YWRtaW4ta2V5" -d '{"text": "Dopisać do aplikacji obsługę autoryzaji tokenem API", "completed": true}'

# usuniecie taska
# curl -X DELETE "http://127.0.0.1:3001/tasks/5" -H "Content-type: application/json" -H "authorization: YWRtaW4ta2V5"

# update task status
# curl -X PUT "http://127.0.0.1:3001/tasks/1" -H "Content-type: application/json" -H "authorization: YWRtaW4ta2V5" -d '{"completed": false}'
echo \