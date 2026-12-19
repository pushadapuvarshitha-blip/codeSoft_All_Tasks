// LOAD DATA FROM LOCAL STORAGE

let projects = JSON.parse(localStorage.getItem("projects")) || [];


// SAVE DATA

function saveData() {

    localStorage.setItem("projects", JSON.stringify(projects));

    displayProjects();

    displayTasks();

    updateDashboard();

    updateProjectOptions();

}


// CREATE PROJECT

document.getElementById("projectForm").addEventListener("submit", function(e) {

    e.preventDefault();

    let name = document.getElementById("projectName").value.trim();

    let description = document.getElementById("projectDescription").value.trim();

    let project = {

        id: Date.now(),

        name: name,

        description: description,

        tasks: []

    };

    projects.push(project);

    saveData();

    this.reset();

    alert("Project created successfully!");

});


// DISPLAY PROJECTS

function displayProjects() {

    let container = document.getElementById("projectList");

    container.innerHTML = "";

    if (projects.length === 0) {

        container.textContent = "No projects created yet.";

        return;

    }

    projects.forEach(project => {

        let total = project.tasks.length;

        let completed = project.tasks.filter(
            task => task.status === "Completed"
        ).length;

        let progress = total === 0
            ? 0
            : Math.round((completed / total) * 100);

        let card = document.createElement("div");

        card.className = "project-card";

        let title = document.createElement("h3");
        title.textContent = project.name;

        let description = document.createElement("p");
        description.textContent = project.description;

        let taskCount = document.createElement("p");
        taskCount.textContent = "Total Tasks: " + total;

        let progressText = document.createElement("p");
        progressText.textContent = "Progress: " + progress + "%";

        let bar = document.createElement("div");
        bar.className = "progress-bar";

        let fill = document.createElement("div");
        fill.className = "progress";
        fill.style.width = progress + "%";

        bar.appendChild(fill);

        let deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete Project";

        deleteButton.onclick = () => deleteProject(project.id);

        card.append(
            title,
            description,
            taskCount,
            progressText,
            bar,
            deleteButton
        );

        container.appendChild(card);

    });

}


// UPDATE PROJECT DROPDOWN

function updateProjectOptions() {

    let select = document.getElementById("taskProject");

    let previousValue = select.value;

    select.innerHTML = '<option value="">Select Project</option>';

    projects.forEach(project => {

        let option = document.createElement("option");

        option.value = project.id;

        option.textContent = project.name;

        select.appendChild(option);

    });

    if (projects.some(p => String(p.id) === previousValue)) {
        select.value = previousValue;
    }

}


// ADD TASK

document.getElementById("taskForm").addEventListener("submit", function(e) {

    e.preventDefault();

    let projectId = Number(document.getElementById("taskProject").value);

    let project = projects.find(p => p.id === projectId);

    if (!project) {

        alert("Please select a project!");

        return;

    }

    let task = {

        id: Date.now(),

        name: document.getElementById("taskName").value.trim(),

        assignedTo: document.getElementById("assignedTo").value.trim(),

        deadline: document.getElementById("deadline").value,

        status: document.getElementById("taskStatus").value

    };

    project.tasks.push(task);

    saveData();

    this.reset();

    alert("Task assigned successfully!");

});


// DISPLAY TASKS

function displayTasks() {

    let container = document.getElementById("taskList");

    container.innerHTML = "";

    projects.forEach(project => {

        project.tasks.forEach(task => {

            let card = document.createElement("div");

            card.className = "task-card";

            let info = document.createElement("div");

            info.className = "task-info";

            let title = document.createElement("h3");
            title.textContent = task.name;

            let projectName = document.createElement("p");
            projectName.textContent = "Project: " + project.name;

            let assigned = document.createElement("p");
            assigned.textContent = "Assigned to: " + task.assignedTo;

            let deadline = document.createElement("p");
            deadline.textContent = "Deadline: " + task.deadline;

            let status = document.createElement("span");
            status.className = "status " +
                (task.status === "Completed" ? "completed" :
                task.status === "In Progress" ? "inprogress" : "pending");

            status.textContent = task.status;

            info.append(
                title,
                projectName,
                assigned,
                deadline,
                status
            );

            let actions = document.createElement("div");
            actions.className = "task-actions";

            let select = document.createElement("select");

            ["Pending", "In Progress", "Completed"].forEach(value => {

                let option = document.createElement("option");

                option.value = value;

                option.textContent = value;

                select.appendChild(option);

            });

            select.value = task.status;

            select.onchange = function() {

                updateTaskStatus(project.id, task.id, this.value);

            };

            let deleteButton = document.createElement("button");

            deleteButton.className = "delete-btn";

            deleteButton.textContent = "Delete";

            deleteButton.onclick = () => deleteTask(project.id, task.id);

            actions.append(select, deleteButton);

            card.append(info, actions);

            container.appendChild(card);

        });

    });

    if (container.children.length === 0) {

        container.textContent = "No tasks available. Add your first task!";

    }

}


// UPDATE TASK STATUS

function updateTaskStatus(projectId, taskId, newStatus) {

    let project = projects.find(p => p.id === projectId);

    let task = project.tasks.find(t => t.id === taskId);

    task.status = newStatus;

    saveData();

}


// DELETE TASK

function deleteTask(projectId, taskId) {

    let project = projects.find(p => p.id === projectId);

    project.tasks = project.tasks.filter(t => t.id !== taskId);

    saveData();

}


// DELETE PROJECT

function deleteProject(projectId) {

    if (!confirm("Are you sure you want to delete this project?")) {
        return;
    }

    projects = projects.filter(p => p.id !== projectId);

    saveData();

}


// UPDATE DASHBOARD

function updateDashboard() {

    let totalProjects = projects.length;

    let allTasks = projects.flatMap(p => p.tasks);

    let totalTasks = allTasks.length;

    let completed = allTasks.filter(
        t => t.status === "Completed"
    ).length;

    let pending = allTasks.filter(
        t => t.status === "Pending"
    ).length;

    document.getElementById("totalProjects").textContent = totalProjects;

    document.getElementById("totalTasks").textContent = totalTasks;

    document.getElementById("completedTasks").textContent = completed;

    document.getElementById("pendingTasks").textContent = pending;

}


// INITIALIZE

saveData();