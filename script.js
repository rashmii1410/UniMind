
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const deadlineInput = document.getElementById("deadlineInput");
const taskList = document.getElementById("taskList");

let tasks = [];

function saveTasks() {
    try {
        localStorage.setItem("unimindTasks", JSON.stringify(tasks));
    } catch (error) {
        console.error("Could not save tasks:", error);
    }
}

function loadTasks() {
    try {
        const savedTasks = localStorage.getItem("unimindTasks");
        const parsedTasks = savedTasks ? JSON.parse(savedTasks) : [];

        if (Array.isArray(parsedTasks)) {
            tasks = parsedTasks.filter(task =>
                typeof task.id === "number" &&
                typeof task.name === "string" &&
                typeof task.deadline === "string" &&
                typeof task.completed === "boolean"
            );
        }
    } catch (error) {
        tasks = [];
    }
}

taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = taskInput.value.trim();
    const deadline = deadlineInput.value;

    if (!name || !deadline) {
        alert("Please enter a task and deadline.");
        return;
    }

    if (deadline < new Date().toLocaleDateString("en-CA")) {
        alert("Please select today or a future date.");
        return;
    }

    const newTask = {
        id: Date.now() + Math.random(),
        name: name,
        deadline: deadline,
        completed: false
    };

    tasks.push(newTask);

    saveTasks();
    renderTasks();

    taskForm.reset();
});

function renderTasks() {
    taskList.innerHTML = "";

    if (tasks.length === 0) {
        taskList.innerHTML =
            '<p class="empty">No tasks yet. Add your first task!</p>';
    }

    tasks.forEach(task => {
        const item = document.createElement("div");

        item.className = "task-item";

        if (task.completed) {
            item.classList.add("done");
        }

        const info = document.createElement("div");
        info.className = "task-info";

        const name = document.createElement("strong");
        name.className = "task-name";
        name.textContent = task.name;

        const deadline = document.createElement("p");
        deadline.textContent = "Deadline: " + task.deadline;

        info.appendChild(name);
        info.appendChild(deadline);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const completeButton = document.createElement("button");
        completeButton.textContent =
            task.completed ? "Undo" : "Complete";

        completeButton.addEventListener("click", () => {
            toggleTask(task.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", () => {
            deleteTask(task.id);
        });

        actions.appendChild(completeButton);
        actions.appendChild(deleteButton);

        item.appendChild(info);
        item.appendChild(actions);

        taskList.appendChild(item);
    });

    updateDashboard();
}

function toggleTask(id) {
    tasks = tasks.map(task =>
        task.id === id
            ? { ...task, completed: !task.completed }
            : task
    );

    saveTasks();
    renderTasks();
}

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    renderTasks();
}

function updateDashboard() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("pendingTasks").textContent = pending;

    document.getElementById("taskCount").textContent =
        total + (total === 1 ? " task" : " tasks");

    document.getElementById("progressBar").style.width =
        percentage + "%";

    document.getElementById("progressText").textContent =
        percentage + "% completed";
}

loadTasks();
renderTasks();
