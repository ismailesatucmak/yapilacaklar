const express = require('express');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ==================== KATEGORİ API ====================

// Tüm kategorileri getir
app.get('/api/categories', (req, res) => {
  const categories = db.prepare('SELECT * FROM categories ORDER BY id').all();
  res.json(categories);
});

// Yeni kategori ekle
app.post('/api/categories', (req, res) => {
  const { name, color } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Kategori adı gerekli' });
  }
  try {
    const result = db.prepare('INSERT INTO categories (name, color) VALUES (?, ?)').run(name, color || '#6366f1');
    res.status(201).json({ id: result.lastInsertRowid, name, color: color || '#6366f1' });
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      return res.status(409).json({ error: 'Bu kategori zaten mevcut' });
    }
    res.status(500).json({ error: 'Sunucu hatası' });
  }
});

// Kategori sil
app.delete('/api/categories/:id', (req, res) => {
  const result = db.prepare('DELETE FROM categories WHERE id = ?').run(req.params.id);
  if (result.changes === 0) {
    return res.status(404).json({ error: 'Kategori bulunamadı' });
  }
  res.json({ message: 'Kategori silindi' });
});

// ==================== GÖREV API ====================

// Tüm görevleri getir (filtreleme destekli)
app.get('/api/todos', (req, res) => {
  let query = `
    SELECT t.*, c.name as category_name, c.color as category_color
    FROM todos t
    LEFT JOIN categories c ON t.category_id = c.id
    WHERE 1=1
  `;
  const params = [];

  if (req.query.category) {
    query += ' AND t.category_id = ?';
    params.push(req.query.category);
  }
  if (req.query.priority) {
    query += ' AND t.priority = ?';
    params.push(req.query.priority);
  }
  if (req.query.completed !== undefined) {
    query += ' AND t.completed = ?';
    params.push(req.query.completed);
  }

  query += ' ORDER BY t.completed ASC, CASE t.priority WHEN \'yüksek\' THEN 1 WHEN \'orta\' THEN 2 WHEN \'düşük\' THEN 3 END, t.due_date ASC NULLS LAST, t.created_at DESC';

  const todos = db.prepare(query).all(...params);
  res.json(todos);
});

// Yeni görev ekle
app.post('/api/todos', (req, res) => {
  const { title, description, priority, category_id, due_date, reminder } = req.body;
  if (!title) {
    return res.status(400).json({ error: 'Görev başlığı gerekli' });
  }
  const result = db.prepare(`
    INSERT INTO todos (title, description, priority, category_id, due_date, reminder)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(title, description || '', priority || 'orta', category_id || null, due_date || null, reminder || null);

  const todo = db.prepare(`
    SELECT t.*, c.name as category_name, c.color as category_color
    FROM todos t
    LEFT JOIN categories c ON t.category_id = c.id
    WHERE t.id = ?
  `).get(result.lastInsertRowid);

  res.status(201).json(todo);
});

// Görev güncelle
app.put('/api/todos/:id', (req, res) => {
  const { title, description, priority, category_id, due_date, reminder } = req.body;
  if (!title) {
    return res.status(400).json({ error: 'Görev başlığı gerekli' });
  }
  const result = db.prepare(`
    UPDATE todos SET title = ?, description = ?, priority = ?, category_id = ?,
    due_date = ?, reminder = ?, updated_at = datetime('now', 'localtime')
    WHERE id = ?
  `).run(title, description || '', priority || 'orta', category_id || null, due_date || null, reminder || null, req.params.id);

  if (result.changes === 0) {
    return res.status(404).json({ error: 'Görev bulunamadı' });
  }

  const todo = db.prepare(`
    SELECT t.*, c.name as category_name, c.color as category_color
    FROM todos t
    LEFT JOIN categories c ON t.category_id = c.id
    WHERE t.id = ?
  `).get(req.params.id);

  res.json(todo);
});

// Görev sil
app.delete('/api/todos/:id', (req, res) => {
  const result = db.prepare('DELETE FROM todos WHERE id = ?').run(req.params.id);
  if (result.changes === 0) {
    return res.status(404).json({ error: 'Görev bulunamadı' });
  }
  res.json({ message: 'Görev silindi' });
});

// Tamamlanma durumunu değiştir
app.patch('/api/todos/:id/toggle', (req, res) => {
  const todo = db.prepare('SELECT * FROM todos WHERE id = ?').get(req.params.id);
  if (!todo) {
    return res.status(404).json({ error: 'Görev bulunamadı' });
  }
  db.prepare(`
    UPDATE todos SET completed = ?, updated_at = datetime('now', 'localtime') WHERE id = ?
  `).run(todo.completed ? 0 : 1, req.params.id);

  const updated = db.prepare(`
    SELECT t.*, c.name as category_name, c.color as category_color
    FROM todos t
    LEFT JOIN categories c ON t.category_id = c.id
    WHERE t.id = ?
  `).get(req.params.id);

  res.json(updated);
});

app.listen(PORT, () => {
  console.log(`Sunucu http://localhost:${PORT} adresinde çalışıyor`);
});
