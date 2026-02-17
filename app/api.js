export async function fetchTodos(token) {
	try {
		let response = await fetch('http://127.0.0.1:3001/tasks', {
			headers: { 'authorization': token }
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
		throw error;
	}
}

export async function addTodoAPI(taskText, token) {
	try {
		let response = await fetch('http://127.0.0.1:3001/tasks', {
			method: 'POST',
			headers: {
				'Content-type': 'application/json',
				'authorization': token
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

export async function updateTodoStatus(id, completedStatus, token) {
	try {
		let response = await fetch(`http://127.0.0.1:3001/tasks/${id}`, {
			method: 'PUT',
			headers: {
				'Content-type': 'application/json',
				'authorization': token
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

export async function deleteTodoAPI(id, token) {
	try {
		let response = await fetch(`http://127.0.0.1:3001/tasks/${id}`, {
			method: 'DELETE',
			headers: {
				'Content-type': 'application/json',
				'authorization': token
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

export async function RegisterUserAPI(Username, Email, Password) {
	try {
		let response = await fetch('http://127.0.0.1:3001/register', {
			method: 'POST',
			headers: {
				'Content-type': 'application/json'
			},
			body: JSON.stringify({
				username: Username,
				email: Email,
				password: Password
			})
		});

		let data = await response.json();

		if (!response.ok) {
			return { 'success': false, 'error': data.detail || 'Registration failed' };
		}

		localStorage.setItem('authorization_token', data.access_token);
		return { 'success': true, 'data': data };
	}
	catch (error) {
		console.log('Registration net user error:', error);
		return { 'success': false, 'error': 'Network error' };
	}
}

export async function LoginUserAPI(Username, Password) {
	try {
		let response = await fetch('http://127.0.0.1:3001/login', {
			method: 'POST',
			headers: {
				'Content-type': 'application/json'
			},
			body: JSON.stringify({
				username: Username,
				password: Password
			})
		});

		let data = await response.json();

		if (!response.ok) {
			return { 'success': false, error: data.detail || "Login failed" };
		}

		localStorage.setItem('authorization_token', data.access_token);
		return { 'success': true, 'data': data };
	}
	catch (error) {
		console.log('Login error:', error);
		return { 'success': false, 'error': "Network error" };
	}
}