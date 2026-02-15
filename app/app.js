import { fetchTodos, addTodoAPI, updateTodoStatus, deleteTodoAPI } from './api.js';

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

	authContainer.style.display = 'block';
	mainContent.style.display = 'none';

	// displaying forms
	showLoginBtn.addEventListener('click', () => {
		loginForm.style.display = 'block';
		registerForm.style.display = 'none';
		showLoginBtn.style.display = 'none';
		showRegisterBtn.style.display = 'none';
	});

	showRegisterBtn.addEventListener('click', () => {
		registerForm.style.display = 'block';
		loginForm.style.display = 'none';
		showLoginBtn.style.display = 'none';
		showRegisterBtn.style.display = 'none';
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

	let todos = await fetchTodos();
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
		liElement.dataset.id = todo.id

		liElement.innerHTML = `
			<input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
			<span class="todo-text">${todo.text}</span>
			<button class="delete-btn" aria-label="Usuń zadanie">
				<i class="fas fa-trash">Usuń</i>
			</button>
		`;

		let checkbox = liElement.querySelector('.todo-checkbox');
		checkbox.addEventListener('change', async () => {
			await updateTodoStatus(liElement.dataset.id, !todo.completed)
		});

		let deleteBtn = liElement.querySelector('.delete-btn');
		deleteBtn.addEventListener('click', async () => {
			await deleteTodoAPI(liElement.dataset.id)
			todos = await fetchTodos();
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
		
		event.preventDefault();
		
		let taskText = todoInput.value.trim();

		if (taskText) {
		// 	todos.unshift({
		// 		'text': taskText,
		// 		'completed': false,
		// 		'createdAt': new Date().toISOString()
		// });
			let result = await addTodoAPI(taskText);

			if (result) {
				todos = await fetchTodos();
				renderTodos();
				
				todoInput.value = '';
				todoInput.focus();
			}
		}
	});

	renderTodos();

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