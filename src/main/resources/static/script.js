(() => {
	const taskInput = document.getElementById('taskInput');
	const addTaskBtn = document.getElementById('addTaskBtn');
	const taskList = document.getElementById('taskList');

	let ownerId = localStorage.getItem('sessionId');
	if (!ownerId) {
		ownerId = crypto.randomUUID();
		localStorage.setItem('sessionId', ownerId);
	}

	addTaskBtn.addEventListener('click', async () => {
		const title = taskInput.value.trim();
		if (!title) return;

		try {
			const response = await fetch(`/api/mytasks?ownerId=${ ownerId }`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ title, ownerId })
			});
			if (!response.ok) {
				throw new Error(response.status);
			}
			const task = await response.json();
			taskList.appendChild(createListItem(task));
			taskInput.value = '';
			taskInput.focus();
		} catch (error) {
			alert(error.message);
		}
	});

	const createListItem = (task = {}) => {
		const li = document.createElement('li');
		li.className = 'list-unstyled';
		li.innerHTML =
		`
			<div class="input-group mb-3">
				<div class="input-group-text">
					<input class="form-check-input mt-0" type="checkbox" ${ task.completed ? ' checked' : '' }>
				</div>
				<input class="form-control" type="text" value="${ task.title }">
				<button class="btn btn-secondary d-none" type="button" data-action="cancel"><i class="bi bi-x-lg"></i></button>
				<button class="btn btn-success rounded-end d-none" type="button" data-action="save"><i class="bi bi-floppy"></i></button>
				<button class="btn btn-danger" type="button" data-action="delete"><i class="bi bi-trash"></i></button>
			</div>
		`;

		const checkInput = li.querySelector('input[type="checkbox"]');
		const textInput = li.querySelector('input[type="text"]');
		const cancelBtn = li.querySelector('button[data-action="cancel"]');
		const saveBtn = li.querySelector('button[data-action="save"]');
		const deleteBtn = li.querySelector('button[data-action="delete"]');

		const toggleActions = () => {
			const newTitle = textInput.value.trim();
			const isNewTitle = newTitle != task.title;
			cancelBtn.classList.toggle('d-none', !isNewTitle);
			saveBtn.classList.toggle('d-none', !isNewTitle);
			deleteBtn.classList.toggle('d-none', isNewTitle);
		}

		const toggleChecked = () => {
			const isChecked = checkInput.checked;
			textInput.readOnly = isChecked;
			textInput.disabled = isChecked;
			textInput.classList.toggle('text-decoration-line-through', isChecked);
			if (isChecked) {
				textInput.value = task.title;
				toggleActions();
			}
		}

		const saveTask = async (updatedTask = {}, onSuccess = () => {}) => {
			try {
				const response = await fetch(`/api/mytasks/${ updatedTask.id }?ownerId=${ ownerId }`, {
					method: 'PUT',
					headers: {
						'Content-Type': 'application/json'
					},
					body: JSON.stringify(updatedTask)
				});
				if (!response.ok) {
					throw new Error(response.status);
				}
				onSuccess();
			} catch (error) {
				alert(error.message);
			}
		}

		checkInput.addEventListener('change', () => {
			task = { ...task, completed: checkInput.checked }
			saveTask(task, () => {
				toggleChecked();
			});
		});
		
		textInput.addEventListener('input', () => {
			toggleActions();
		});

		cancelBtn.addEventListener('click', () => {
			textInput.value = task.title;
			toggleActions();
		});

		saveBtn.addEventListener('click', () => {
			const newTitle = textInput.value.trim();
			if (!newTitle) return;
			task = { ...task, title: newTitle }
			saveTask(task, () => {
				toggleActions();
			});
		});

		deleteBtn.addEventListener('click', async () => {
			try {
				const response = await fetch(`/api/mytasks/${ task.id }?ownerId=${ ownerId }`, {
					method: 'DELETE'
				});
				if (!response.ok) {
					throw new Error(response.status);
				}
				li.remove();
			} catch (error) {
				alert(error.message);
			}
		});

		toggleChecked();

		return li;
	}

	(async () => {
		try {
			const response = await fetch(`/api/mytasks?ownerId=${ ownerId }`);
			if (!response.ok) {
				throw new Error(response.status);
			}
			const tasks = await response.json();
			tasks.forEach(task => taskList.appendChild(createListItem(task)));
		} catch (error) {
			alert(error.message);
		}
	})();
})();
