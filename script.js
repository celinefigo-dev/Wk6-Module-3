
// Load saved tasks from Local Storage
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

let currentFilter = "all";

// Get HTML elements
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const dueDate = document.getElementById("dueDate");
const priority = document.getElementById("priority");
const taskList = document.getElementById("taskList");

// Save tasks
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Add a new task
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    try {
        const name = taskInput.value.trim();

        if (name === "") {
            throw new Error("Please enter a task name.");
        }

        if (dueDate.value === "") {
            throw new Error("Please select a due date.");
        }

        const task = {
            id: Date.now(),
            name: name,
            dueDate: dueDate.value,
            priority: priority.value,
            completed: false
        };

        tasks.push(task);

        saveTasks();
        displayTasks();
        taskForm.reset();

        Swal.fire({
            icon: "success",
            title: "Task Added!",
            text: "Your task was added successfully.",
            timer: 1500,
            showConfirmButton: false
        });

    } catch (error) {
        Swal.fire({
            icon: "error",
            title: "Invalid Input",
            text: error.message
        });
    }
});

// Display tasks
function displayTasks() {
    taskList.innerHTML = "";

    let filteredTasks = tasks;

    // ES6 filter function
    if (currentFilter === "completed") {
        filteredTasks = tasks.filter(task => task.completed);
    } else if (currentFilter === "pending") {
        filteredTasks = tasks.filter(task => !task.completed);
    }

    if (filteredTasks.length === 0) {
        taskList.textContent = "No tasks available.";
    }

    // ES6 forEach function
    filteredTasks.forEach(task => {
        const li = document.createElement("li");

        li.className = task.completed
            ? "task-item completed"
            : "task-item";

        const details = document.createElement("div");
        details.className = "task-details";

        const name = document.createElement("strong");
        name.className = "task-name";
        name.textContent = task.name;

        const date = document.createElement("p");
        date.textContent = "Due Date: " + task.dueDate;

        const priorityText = document.createElement("p");
        priorityText.className = task.priority.toLowerCase();
        priorityText.textContent = task.priority + " Priority";

        details.append(name, date, priorityText);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const completeButton = document.createElement("button");
        completeButton.className = "complete-btn";
        completeButton.textContent = task.completed
            ? "Undo"
            : "Complete";

        completeButton.onclick = () => completeTask(task.id);

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.textContent = "Edit";
        editButton.onclick = () => editTask(task.id);

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.onclick = () => deleteTask(task.id);

        actions.append(
            completeButton,
            editButton,
            deleteButton
        );

        li.append(details, actions);
        taskList.appendChild(li);
    });

    updateStatistics();
}

// Mark a task as completed using map()
function completeTask(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return {
                ...task,
                completed: !task.completed
            };
        }

        return task;
    });

    saveTasks();
    displayTasks();
}

// Edit a task using find()
async function editTask(id) {
    const task = tasks.find(task => task.id === id);

    if (!task) {
        return;
    }

    const result = await Swal.fire({
        title: "Edit Task",
        input: "text",
        inputValue: task.name,
        showCancelButton: true,
        confirmButtonText: "Save",
        inputValidator: value => {
            if (!value.trim()) {
                return "Task name cannot be empty.";
            }
        }
    });

    if (result.isConfirmed) {
        task.name = result.value.trim();

        saveTasks();
        displayTasks();

        Swal.fire("Updated!", "Your task was updated.", "success");
    }
}

// Delete a task using filter()
async function deleteTask(id) {
    const result = await Swal.fire({
        title: "Delete Task?",
        text: "Are you sure you want to delete this task?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, Delete",
        confirmButtonColor: "#dc2626"
    });

    if (result.isConfirmed) {
        tasks = tasks.filter(task => task.id !== id);

        saveTasks();
        displayTasks();

        Swal.fire("Deleted!", "Your task was deleted.", "success");
    }
}

// Filter tasks
function filterTasks(filter) {
    currentFilter = filter;
    displayTasks();
}

// Recursion function to count completed tasks
function countCompletedTasks(taskArray, index = 0) {
    // Base case
    if (index >= taskArray.length) {
        return 0;
    }

    // Recursion case
    return (taskArray[index].completed ? 1 : 0)
        + countCompletedTasks(taskArray, index + 1);
}

// Update task statistics
function updateStatistics() {
    const total = tasks.length;

    // Using recursion
    const completed = countCompletedTasks(tasks);

    // Using ES6 reduce()
    const pending = tasks.reduce((count, task) => {
        return count + (task.completed ? 0 : 1);
    }, 0);

    document.getElementById("totalTasks").textContent = total;

    document.getElementById("completedTasks").textContent = completed;

    document.getElementById("pendingTasks").textContent = pending;

    const progress = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("progressBar").value = progress;

    document.getElementById("progressText").textContent =
        progress + "% Completed";
}

// Display saved tasks when the page loads
displayTasks();
