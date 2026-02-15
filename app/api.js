export async function fetchTodos() {
	try {
		let response = await fetch('http://127.0.0.1:3001/tasks', {
			headers: {
				'authorization': 'YWRtaW4ta2V5'
			}
		});

		if (!response.ok) {
			throw new Error(`HTTP error! status: ${response.status}`);
		}

		// funkcja .json() tworzy obiekt js z jsona
		let data = await response.json();
		return data.data;
	}
	catch (error) {
		console.log(`Blad pobieradania zadan:`,error);
		return [];
	}
}

export async function addTodoAPI(taskText) {
	try {
		let response = await fetch('http://127.0.0.1:3001/tasks', {
			method: 'POST',
			headers: {
				'Content-type': 'application/json',
				'authorization': 'YWRtaW4ta2V5'
			},
			body: JSON.stringify({
				text: taskText,
				completed: false
			})
		});

		if (!response.ok) {
			throw new Error(`HTTP error! status: ${response.status}`);
		}

		let result = await response.json();
		return response;
	}
	catch (error) {
		console.error('Błąd dodawania zadania:', error);
		return null;
	}
}

export async function updateTodoStatus(id, completedStatus) {
	try {
		let response = await fetch(`http://127.0.0.1:3001/tasks/${id}`, {
			method: 'PUT',
			headers: {
				'Content-type': 'application/json',
				'authorization': 'YWRtaW4ta2V5'
			},
			body: JSON.stringify({
				completed: completedStatus
			})
		});

		if (!response.ok) {
			throw new Error(`HTTP error! status: ${response.status}`);
		}

		return await response.json();
	}
	catch (error) {
		console.log('Updating status failed:', error);
	}
}

export async function deleteTodoAPI(id) {
	try {
		let response = await fetch(`http://127.0.0.1:3001/tasks/${id}`, {
			method: 'DELETE',
			headers: {
				'Content-type': 'application/json',
				'authorization': 'YWRtaW4ta2V5'
			}
		});

		if (!response.ok) {
			throw new Error(`HTTP error! status: ${response.status}`);
		}

		return await response.json();
	}
	catch {
		console.log('Deleting element error:', error);
	}
}