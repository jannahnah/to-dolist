const taskList = document.getElementById("taskList");
const taskInput = document.getElementById("taskInput");

window.onload = loadTasks;

function addTask() {
    const colorPicker = document.getElementById("colorPicker");
    const taskText = taskInput.value.trim();
    
    if (taskText === "") return alert("Please enter a task!");

    const task = {
        text: taskText,
        completed: false,
        color: colorPicker.value,
        // Set initial random position
        x: Math.random() * (window.innerWidth - 200) + "px",
        y: Math.random() * (window.innerHeight - 300) + 150 + "px"
    };

    saveTask(task);
    renderTask(task);
    taskInput.value = "";
}

function renderTask(task) {
    const li = document.createElement("li");
    li.style.background = task.color;
    li.style.left = task.x;
    li.style.top = task.y;

    if (task.completed) li.classList.add("completed");

    li.innerHTML = `
        <span>${task.text}</span>
        <div class="task-buttons">
            <button onclick="toggleComplete(this)">✓</button>
            <button onclick="deleteTask(this)">✕</button>
        </div>
    `;

    // --- DRAG LOGIC (Inside renderTask) ---
    let isDragging = false;
    let offsetX, offsetY;

    li.addEventListener("mousedown", (e) => {
        // Don't drag if clicking buttons
        if (e.target.tagName === "BUTTON") return; 
        
        isDragging = true;
        offsetX = e.clientX - li.offsetLeft;
        offsetY = e.clientY - li.offsetTop;
        li.style.zIndex = 1000; 
        li.style.cursor = "grabbing";
    });

    document.addEventListener("mousemove", (e) => {
        if (!isDragging) return;
        li.style.left = (e.clientX - offsetX) + "px";
        li.style.top = (e.clientY - offsetY) + "px";
    });

    document.addEventListener("mouseup", () => {
        if (isDragging) {
            isDragging = false;
            li.style.cursor = "grab";
            saveAllPositions(); // Save coordinates to LocalStorage
        }
    });

    taskList.appendChild(li);
}

function saveAllPositions() {
    const tasks = [];
    document.querySelectorAll("#taskList li").forEach(li => {
        tasks.push({
            text: li.querySelector("span").innerText,
            color: li.style.backgroundColor,
            completed: li.classList.contains("completed"),
            x: li.style.left,
            y: li.style.top
        });
    });
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function saveTask(task) {
    const tasks = getTasks();
    tasks.push(task);
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function getTasks() {
    return JSON.parse(localStorage.getItem("tasks")) || [];
}

function loadTasks() {
    const tasks = getTasks();
    tasks.forEach(task => renderTask(task));
}

function toggleComplete(button) {
    const li = button.closest("li");
    li.classList.toggle("completed");
    saveAllPositions();
}

function deleteTask(button) {
    const li = button.closest("li");
    li.remove();
    saveAllPositions();
}

taskInput.addEventListener("keypress", e => {
    if (e.key === "Enter") addTask();
});