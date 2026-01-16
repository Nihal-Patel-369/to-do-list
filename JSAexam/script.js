
const TASKS_KEY = 'tasks_v1';

let tasks = [];
let editingId = null;


const taskForm = document.getElementById('taskForm');
const titleInput = document.getElementById('title');
const descInput = document.getElementById('description');
const dueInput = document.getElementById('dueDate');
const priorityInput = document.getElementById('priority');
const tasksList = document.getElementById('tasksList');
const submitBtn = document.getElementById('submitBtn');
const clearBtn = document.getElementById('clearBtn');
const filterPriority = document.getElementById('filterPriority');
const searchInput = document.getElementById('searchInput');


function generateId() {
  return Date.now().toString();
}


function saveTasks() {
  localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
}

function loadTasks() {
  const storedData = localStorage.getItem(TASKS_KEY);
  tasks = storedData ? JSON.parse(storedData) : [];
}


function clearForm() {
  taskForm.reset();
  editingId = null;
  submitBtn.textContent = 'Add Task';
}


function validateForm(title, dueDate) {
  if (!title || !title.trim()) {
    return 'Title is required.';
  }
  
  if (!dueDate) {
    return 'Due date is required.';
  }
  
  return null;
}


function addOrUpdateTask(event) {
  event.preventDefault();

  const title = titleInput.value.trim();
  const description = descInput.value.trim();
  const dueDate = dueInput.value;
  const priority = priorityInput.value;


  const errorMessage = validateForm(title, dueDate);
  if (errorMessage) {
    alert(errorMessage);
    return;
  }


  if (editingId) {
    const taskIndex = tasks.findIndex(task => task.id === editingId);
    if (taskIndex > -1) {
      tasks[taskIndex].title = title;
      tasks[taskIndex].description = description;
      tasks[taskIndex].dueDate = dueDate;
      tasks[taskIndex].priority = priority;
    }
  } else {
    const newTask = {
      id: generateId(),
      title,
      description,
      dueDate,
      priority
    };
    tasks.push(newTask);
  }

  saveTasks();
  displayTasks();
  clearForm();
}


function formatDate(dateString) {
  try {
    return new Date(dateString).toLocaleDateString();
  } catch (error) {
    return dateString;
  }
}


function displayTasks() {
  const selectedPriority = filterPriority.value;
  const searchTerm = (searchInput.value || '').toLowerCase();

 
  const filteredTasks = tasks.filter(task => {
    
    if (selectedPriority !== 'all' && task.priority !== selectedPriority) {
      return false;
    }

   
    if (searchTerm) {
      const taskContent = (task.title + ' ' + (task.description || '')).toLowerCase();
      return taskContent.includes(searchTerm);
    }

    return true;
  });

 
  tasksList.innerHTML = '';


  if (filteredTasks.length === 0) {
    tasksList.innerHTML = '<li>No tasks found.</li>';
    return;
  }


  filteredTasks.forEach(task => {
    const listItem = document.createElement('li');
    listItem.className = 'task-item';

    const mainSection = document.createElement('div');
    mainSection.className = 'task-main';

    const taskTitle = document.createElement('p');
    taskTitle.className = 'task-title';
    taskTitle.textContent = task.title;

    const taskMeta = document.createElement('div');
    taskMeta.className = 'task-meta';
    taskMeta.innerHTML = `${task.description ? (task.description + '<br>') : ''}<strong>Due:</strong> ${formatDate(task.dueDate)}`;


    const priorityBadge = document.createElement('span');
    priorityBadge.className = `badge ${task.priority}`;
    priorityBadge.textContent = task.priority;

    mainSection.appendChild(taskTitle);
    mainSection.appendChild(taskMeta);


    const actionsSection = document.createElement('div');
    actionsSection.className = 'task-actions';

    const editButton = document.createElement('button');
    editButton.textContent = 'Edit';
    editButton.className = 'btn-edit';
    editButton.addEventListener('click', () => {
      editTask(task.id);
    });

    const deleteButton = document.createElement('button');
    deleteButton.textContent = 'Delete';
    deleteButton.className = 'btn-delete';
    deleteButton.addEventListener('click', () => {
      deleteTask(task.id);
    });

    actionsSection.appendChild(priorityBadge);
    actionsSection.appendChild(editButton);
    actionsSection.appendChild(deleteButton);

    listItem.appendChild(mainSection);
    listItem.appendChild(actionsSection);
    tasksList.appendChild(listItem);
  });
}

function editTask(taskId) {
  const task = tasks.find(t => t.id === taskId);
  if (!task) return;

  editingId = taskId;
  titleInput.value = task.title;
  descInput.value = task.description || '';
  dueInput.value = task.dueDate;
  priorityInput.value = task.priority || 'low';
  submitBtn.textContent = 'Update Task';
}

function deleteTask(taskId) {
  const confirmed = confirm('Delete this task?');
  if (!confirmed) return;

  tasks = tasks.filter(task => task.id !== taskId);
  saveTasks();
  displayTasks();
}

taskForm.addEventListener('submit', addOrUpdateTask);
clearBtn.addEventListener('click', clearForm);
filterPriority.addEventListener('change', displayTasks);
searchInput.addEventListener('input', displayTasks);

loadTasks();
displayTasks();
