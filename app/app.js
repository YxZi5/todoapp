import { fetchTodos, addTodoAPI, updateTodoStatus, deleteTodoAPI } from './api.js';
import { LoginUserAPI, RegisterUserAPI } from './api.js';

const AppState = {
	logged_in: false,
	// logged_as: null,

	updateView() {
		const authContainer = document.getElementById('authContainer');
		const mainContent = document.getElementById('mainContent');
		// const userGreeting = document.getElementById('userGreeting');

		if (this.logged_in) {
			authContainer.style.display = 'none';
			mainContent.style.display = 'block';

			// if (userGreeting) {
			// 	userGreeting.textContent = `Zalogowano jako: ${this.logged_as}`;
			// }
		}
		else {
			authContainer.style.display = 'block';
			mainContent.style.display = 'none';
		}
	},

	SetLoggedIn(status, username = null) {
		this.logged_in = status;
		// this.logged_as = username;
		this.updateView();
	}
};

document.addEventListener('DOMContentLoaded', async () => {
	// object references
	let todoForm = document.getElementById('todoForm');
	let todoInput = document.getElementById('todoInput');
	let emptyState = document.getElementById('emptyState');
	let todosContainer = document.getElementById('todos-container');
	let counter = document.getElementById('counter');

	// auth elements
	let authContainer = document.getElementById('authContainer');
	let mainContent = document.getElementById('mainContent');
	let showLoginBtn = document.getElementById('showLoginBtn');
	let showRegisterBtn = document.getElementById('showRegisterBtn');
	let loginForm = document.getElementById('loginForm');
	let registerForm = document.getElementById('registerForm');
	let cancelLogin = document.getElementById('cancelLogin');
	let cancelRegister = document.getElementById('cancelRegister');

	const token = localStorage.getItem('authorization_token');
	let todos = [];

	if (token) {
		try {
			todos = await fetchTodos(token);
			AppState.SetLoggedIn(true);
			renderTodos();
		}
		catch (error) {
			localStorage.removeItem('authorization_token');
			AppState.SetLoggedIn(false);
		}
	}
	else {
		AppState.SetLoggedIn(false);
	}

		// obsługa logowania
	loginForm.addEventListener('submit', async (e) => {
		e.preventDefault();
		let username = document.getElementById('loginUsername').value;
		let password = document.getElementById('loginPassword').value;

		let loginError = document.getElementById('loginError');

		let result = await LoginUserAPI(username, password);

		if (result.success) {
			loginError.style.display = 'none';
			AppState.SetLoggedIn(true);
			todos = await fetchTodos(localStorage.getItem('authorization_token'));
			renderTodos();
			loginForm.reset();
		}
		else {
			loginError.textContent = result.error;
			loginError.style.display = 'block';
		}
	});

	// obsługa rejestracji
	registerForm.addEventListener('submit', async (e) => {
		e.preventDefault();

		let username = document.getElementById('registerUsername').value;
		let email = document.getElementById('registerEmail').value;
		let password = document.getElementById('registerPassword').value;

		let registerError = document.getElementById('registerError');

		let result = await RegisterUserAPI(username, email, password);

		if (result.success) {
			registerError.style.display = 'none';
			AppState.SetLoggedIn(true);
			todos = await fetchTodos(localStorage.getItem('authorization_token'));
			renderTodos();
			registerForm.reset();
		}
		else {
			registerError.textContent = result.error;
			registerError.style.display = 'block';

			setTimeout(() => {
				registerError.style.display = 'none';
			}, 5000);
		}
	});

	// displaying forms
	showLoginBtn.addEventListener('click', () => {
		loginForm.style.display = 'block';
		registerForm.style.display = 'none';
		showLoginBtn.style.display = 'none';
		showRegisterBtn.style.display = 'none';

		loginForm.classList.remove('auth-form');
		void loginForm.offsetWidth;
		loginForm.classList.add('auth-form');
	});

	showRegisterBtn.addEventListener('click', () => {
		registerForm.style.display = 'block';
		loginForm.style.display = 'none';
		showLoginBtn.style.display = 'none';
		showRegisterBtn.style.display = 'none';

		registerForm.classList.remove('auth-form');
		void registerForm.offsetWidth;
		registerForm.classList.add('auth-form');
	});

	cancelLogin.addEventListener('click', () => {
		loginForm.style.display = 'none';
		showLoginBtn.style.display = 'block';
		showRegisterBtn.style.display = 'block';
	});

	cancelRegister.addEventListener('click', () => {
		registerForm.style.display = 'none';
		showLoginBtn.style.display = 'block';
		showRegisterBtn.style.display = 'block';
	});

	// let todos = await fetchTodos();
	// let todos = JSON.parse(localStorage.getItem('todos')) || [];


	function updateCounter() {
		let NumOftodos = todos.length;
		if (NumOftodos == 0) {
			counter.textContent = '0 zadań';
		}
		else {
			counter.textContent = `${NumOftodos} zadań`;
		}
	}

	function toogleEmptyState() {

		if (todos.length == 0) {
			emptyState.style.display = 'block';
			todosContainer.innerHTML = '';
		}
		else {
			emptyState.style.display = 'none';
		}
	}

	function createTodoElement(todo, index) {
		let liElement = document.createElement('li');
		liElement.className = 'todo-item';
		liElement.dataset.index = index;
		liElement.dataset.id = todo.id;

		liElement.innerHTML = `
			<input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
			<span class="todo-text">${todo.text}</span>
			<button class="delete-btn" aria-label="Usuń zadanie">
				<i class="fas fa-trash">Usuń</i>
			</button>
		`;

		let checkbox = liElement.querySelector('.todo-checkbox');
		checkbox.addEventListener('change', async () => {
			await updateTodoStatus(liElement.dataset.id, !todo.completed, localStorage.getItem('authorization_token'));
		});

		let deleteBtn = liElement.querySelector('.delete-btn');
		deleteBtn.addEventListener('click', async () => {
			await deleteTodoAPI(liElement.dataset.id, localStorage.getItem('authorization_token'))
			todos = await fetchTodos(localStorage.getItem('authorization_token'));
			renderTodos();
		});

		return liElement;
	}

	function renderTodos() {
		todosContainer.innerHTML = '';

		for (let i = 0; i < todos.length; i++) {
			let todoElement = createTodoElement(todos[i], i);
			todosContainer.appendChild(todoElement);
		}

		toogleEmptyState();
		updateCounter();
	}

	todoForm.addEventListener('submit', async (event) => {
		// ten blok instrukcji wykonuje sie w momencie nacisniecia buttona oraz jezeli w formularzu znajdowal sie jakis tekst
		console.log('Formularz wyslany');
		
		event.preventDefault();
		
		let taskText = todoInput.value.trim();

		if (taskText) {
			let result = await addTodoAPI(taskText, localStorage.getItem('authorization_token'));

			if (result) {
				todos = await fetchTodos(localStorage.getItem('authorization_token'));
				renderTodos();
				
				todoInput.value = '';
				todoInput.focus();
			}
		}
	});

	// renderTodos();

	// header animation
	let header = document.querySelector('.header h1');
	header.style.opacity = '0';
	header.style.transform = 'translateY(-20px)';

	setTimeout(() => {
		 header.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
		 header.style.opacity = '1';
		 header.style.transform = 'translateY(0)';
	}, 300);

});