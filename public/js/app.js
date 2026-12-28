// ==================== DURUM YÖNETİMİ ====================
let categories = [];
let todos = [];
let editingId = null;

// ==================== DOM ELEMANLARI ====================
const todoList = document.getElementById('todoList');
const emptyState = document.getElementById('emptyState');
const taskCount = document.getElementById('taskCount');
const categoryList = document.getElementById('categoryList');
const modalOverlay = document.getElementById('modalOverlay');
const todoForm = document.getElementById('todoForm');
const modalTitle = document.getElementById('modalTitle');

// Filtreler
const filterStatus = document.getElementById('filterStatus');
const filterPriority = document.getElementById('filterPriority');
const filterCategory = document.getElementById('filterCategory');

// Form alanları
const todoId = document.getElementById('todoId');
const todoTitle = document.getElementById('todoTitle');
const todoDescription = document.getElementById('todoDescription');
const todoPriority = document.getElementById('todoPriority');
const todoCategory = document.getElementById('todoCategory');
const todoDueDate = document.getElementById('todoDueDate');
const todoReminder = document.getElementById('todoReminder');

// ==================== API FONKSİYONLARI ====================
async function apiGet(url) {
  const res = await fetch(url);
  return res.json();
}

async function apiPost(url, data) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return res.json();
}

async function apiPut(url, data) {
  const res = await fetch(url, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return res.json();
}

async function apiDelete(url) {
  const res = await fetch(url, { method: 'DELETE' });
  return res.json();
}

async function apiPatch(url) {
  const res = await fetch(url, { method: 'PATCH' });
  return res.json();
}

// ==================== KATEGORİ İŞLEMLERİ ====================
async function loadCategories() {
  categories = await apiGet('/api/categories');
  renderCategories();
  updateCategorySelects();
}

function renderCategories() {
  categoryList.innerHTML = categories.map(cat => `
    <li class="category-item" data-id="${cat.id}">
      <div class="category-item-left">
        <span class="category-dot" style="background: ${cat.color}"></span>
        <span class="category-name">${cat.name}</span>
      </div>
      <button class="category-delete" onclick="deleteCategory(${cat.id})" title="Sil">&times;</button>
    </li>
  `).join('');
}

function updateCategorySelects() {
  const options = '<option value="">Tümü</option>' +
    categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
  filterCategory.innerHTML = options;

  const formOptions = '<option value="">Seçiniz...</option>' +
    categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
  todoCategory.innerHTML = formOptions;
}

async function addCategory() {
  const name = document.getElementById('newCategoryName').value.trim();
  const color = document.getElementById('newCategoryColor').value;
  if (!name) return;

  await apiPost('/api/categories', { name, color });
  document.getElementById('newCategoryName').value = '';
  await loadCategories();
}

async function deleteCategory(id) {
  if (!confirm('Bu kategoriyi silmek istediğinize emin misiniz?')) return;
  await apiDelete(`/api/categories/${id}`);
  await loadCategories();
  await loadTodos();
}

// ==================== GÖREV İŞLEMLERİ ====================
async function loadTodos() {
  const params = new URLSearchParams();
  if (filterStatus.value) params.set('completed', filterStatus.value);
  if (filterPriority.value) params.set('priority', filterPriority.value);
  if (filterCategory.value) params.set('category', filterCategory.value);

  const query = params.toString();
  todos = await apiGet('/api/todos' + (query ? '?' + query : ''));
  renderTodos();
}

function renderTodos() {
  if (todos.length === 0) {
    todoList.innerHTML = '';
    todoList.appendChild(emptyState);
    emptyState.style.display = 'block';
  } else {
    emptyState.style.display = 'none';
    todoList.innerHTML = todos.map(todo => createTodoCard(todo)).join('');
  }

  const activeCount = todos.filter(t => !t.completed).length;
  const totalCount = todos.length;
  taskCount.textContent = `${activeCount} aktif / ${totalCount} toplam`;
}

function createTodoCard(todo) {
  const priorityLabels = { 'yüksek': 'Yüksek', 'orta': 'Orta', 'düşük': 'Düşük' };
  const isOverdue = todo.due_date && !todo.completed && new Date(todo.due_date) < new Date();

  let dueDateText = '';
  if (todo.due_date) {
    const date = new Date(todo.due_date);
    dueDateText = date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  return `
    <div class="todo-card priority-${todo.priority} ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
      <div class="todo-checkbox ${todo.completed ? 'checked' : ''}" onclick="toggleTodo(${todo.id})">
        ${todo.completed ? '&#10003;' : ''}
      </div>
      <div class="todo-body">
        <div class="todo-header">
          <span class="todo-title">${escapeHtml(todo.title)}</span>
          <span class="badge badge-priority ${todo.priority}">${priorityLabels[todo.priority]}</span>
          ${todo.category_name ? `<span class="badge badge-category" style="background: ${todo.category_color}">${escapeHtml(todo.category_name)}</span>` : ''}
        </div>
        ${todo.description ? `<div class="todo-description">${escapeHtml(todo.description)}</div>` : ''}
        <div class="todo-meta">
          ${dueDateText ? `<span class="badge-date ${isOverdue ? 'overdue' : ''}">Son: ${dueDateText}${isOverdue ? ' (Gecikmiş!)' : ''}</span>` : ''}
        </div>
      </div>
      <div class="todo-actions">
        <button class="btn-icon" onclick="editTodo(${todo.id})" title="Düzenle">&#9998;</button>
        <button class="btn-icon delete" onclick="deleteTodo(${todo.id})" title="Sil">&#128465;</button>
      </div>
    </div>
  `;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

async function toggleTodo(id) {
  await apiPatch(`/api/todos/${id}/toggle`);
  await loadTodos();
}

async function deleteTodo(id) {
  if (!confirm('Bu görevi silmek istediğinize emin misiniz?')) return;
  await apiDelete(`/api/todos/${id}`);
  await loadTodos();
}

function editTodo(id) {
  const todo = todos.find(t => t.id === id);
  if (!todo) return;

  editingId = id;
  modalTitle.textContent = 'Görevi Düzenle';
  todoTitle.value = todo.title;
  todoDescription.value = todo.description || '';
  todoPriority.value = todo.priority;
  todoCategory.value = todo.category_id || '';
  todoDueDate.value = todo.due_date || '';
  todoReminder.value = todo.reminder || '';

  openModal();
}

// ==================== MODAL İŞLEMLERİ ====================
function openModal() {
  modalOverlay.classList.add('active');
  todoTitle.focus();
}

function closeModal() {
  modalOverlay.classList.remove('active');
  editingId = null;
  todoForm.reset();
  modalTitle.textContent = 'Yeni Görev';
}

// ==================== HATIRLATMA SİSTEMİ ====================
function checkReminders() {
  const now = new Date();
  todos.forEach(todo => {
    if (todo.reminder && !todo.completed) {
      const reminderDate = new Date(todo.reminder);
      const diff = reminderDate - now;
      // 30 saniye içindeyse bildirim göster
      if (diff >= 0 && diff < 30000) {
        showNotification(todo.title);
      }
    }
  });
}

function showNotification(title) {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('Hatırlatma', {
      body: title,
      icon: '📋'
    });
  }
}

function requestNotificationPermission() {
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
  }
}

// ==================== OLAY DİNLEYİCİLER ====================

// Yeni görev butonu
document.getElementById('btnAddTodo').addEventListener('click', () => {
  editingId = null;
  modalTitle.textContent = 'Yeni Görev';
  todoForm.reset();
  openModal();
});

// Modal kapatma
document.getElementById('btnCloseModal').addEventListener('click', closeModal);
document.getElementById('btnCancel').addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeModal();
});

// Escape tuşu ile modal kapatma
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

// Form gönderme
todoForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const data = {
    title: todoTitle.value.trim(),
    description: todoDescription.value.trim(),
    priority: todoPriority.value,
    category_id: todoCategory.value || null,
    due_date: todoDueDate.value || null,
    reminder: todoReminder.value || null
  };

  if (!data.title) return;

  if (editingId) {
    await apiPut(`/api/todos/${editingId}`, data);
  } else {
    await apiPost('/api/todos', data);
  }

  closeModal();
  await loadTodos();
});

// Filtre değişiklikleri
filterStatus.addEventListener('change', loadTodos);
filterPriority.addEventListener('change', loadTodos);
filterCategory.addEventListener('change', loadTodos);

// Kategori ekleme
document.getElementById('btnAddCategory').addEventListener('click', addCategory);
document.getElementById('newCategoryName').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addCategory();
});

// ==================== BAŞLANGIÇ ====================
async function init() {
  await loadCategories();
  await loadTodos();
  requestNotificationPermission();
  // Her 30 saniyede bir hatırlatmaları kontrol et
  setInterval(checkReminders, 30000);
}

init();
