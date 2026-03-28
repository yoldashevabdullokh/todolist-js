const todoInput = document.getElementById('todo-input');
const btnAdd = document.getElementById('btn-add');
const todoList = document.getElementById('todo-list');
const itemCount = document.getElementById('item-count');
const btnClear = document.getElementById('btn-clear');
const filterBtns = document.querySelectorAll('.filter-btn');

let tasks = JSON.parse(localStorage.getItem('my-tasks')) || [];
let currentFilter = 'all';

function save() {
    localStorage.setItem('my-tasks', JSON.stringify(tasks));
}

function render() {
    todoList.innerHTML = '';

    const filteredTasks = tasks.filter(task => {
        if (currentFilter === 'active') return !task.completed;
        if (currentFilter === 'completed') return task.completed;
        return true;
    });

    filteredTasks.forEach(task => {
        const li = document.createElement('li');
        const dateStr = new Date(task.createdAt).toLocaleString('uz-UZ', {
            day: '2-digit', month: '2-digit', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });

        const isLong = task.text.length > 50;
        const taskHtml = isLong
            ? `<details>
                 <summary class="task-text ${task.completed ? 'completed' : ''}">${task.text.substring(0, 50)}...</summary>
                 <p class="full-text">${task.text}</p>
               </details>`
            : `<span class="task-text ${task.completed ? 'completed' : ''}">${task.text}</span>`;

        li.innerHTML = `
            <input type="checkbox" ${task.completed ? 'checked' : ''}>
            <div class="task-info">
                ${taskHtml}
                <span class="task-date">${dateStr}</span>
            </div>
            <button class="delete-btn">Delete</button>
        `;

        // Toggle logic
        const cb = li.querySelector('input');
        const text = li.querySelector('.task-text');
        const toggle = () => {
            task.completed = !task.completed;
            save();
            render();
        };
        cb.onchange = toggle;
        text.onclick = toggle;

        // Delete logic
        li.querySelector('.delete-btn').onclick = () => {
            tasks = tasks.filter(t => t.id !== task.id);
            save();
            render();
        };

        todoList.appendChild(li);
    });

    const activeCount = tasks.filter(t => !t.completed).length;
    itemCount.innerText = `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;
}

function addTask() {
    const text = todoInput.value.trim();
    if (!text) return;

    const newTask = {
        id: Date.now(),
        text: text,
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.push(newTask);
    save();
    todoInput.value = '';
    render();
}

// Event Listeners
btnAdd.onclick = addTask;
todoInput.onkeydown = (e) => { if (e.key === 'Enter') addTask(); };

btnClear.onclick = () => {
    tasks = tasks.filter(t => !t.completed);
    save();
    render();
};

filterBtns.forEach(btn => {
    btn.onclick = () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        render();
    };
});

// Initial Render
render();
