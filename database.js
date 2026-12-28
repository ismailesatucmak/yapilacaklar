const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'data', 'todos.db');
const db = new Database(dbPath);

// WAL modu performans için
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Tabloları oluştur
db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    color TEXT NOT NULL DEFAULT '#6366f1'
  );

  CREATE TABLE IF NOT EXISTS todos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    priority TEXT DEFAULT 'orta' CHECK(priority IN ('düşük', 'orta', 'yüksek')),
    category_id INTEGER,
    due_date TEXT,
    reminder TEXT,
    completed INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now', 'localtime')),
    updated_at TEXT DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
  );
`);

// Varsayılan kategorileri ekle
const defaultCategories = [
  { name: 'İş', color: '#3b82f6' },
  { name: 'Kişisel', color: '#8b5cf6' },
  { name: 'Alışveriş', color: '#f59e0b' },
  { name: 'Sağlık', color: '#10b981' }
];

const insertCategory = db.prepare(
  'INSERT OR IGNORE INTO categories (name, color) VALUES (?, ?)'
);

for (const cat of defaultCategories) {
  insertCategory.run(cat.name, cat.color);
}

module.exports = db;
