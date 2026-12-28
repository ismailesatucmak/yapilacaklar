# Yapılacaklar - Kişisel İş Planlayıcı

Kişisel iş planlarınızı kolayca takip edebileceğiniz, modern ve kullanımı kolay bir görev yönetim uygulaması.

## Teknolojiler

- **Frontend:** HTML, CSS, JavaScript (Vanilla)
- **Backend:** Node.js + Express
- **Veritabanı:** SQLite (better-sqlite3)

## Özellikler

### Görev Yönetimi (CRUD)
- Yeni görev ekleme (başlık, açıklama, öncelik, kategori, son tarih, hatırlatma)
- Görev düzenleme ve silme
- Görevleri tamamlandı olarak işaretleme / geri alma

### Kategoriler
- 4 varsayılan kategori: İş, Kişisel, Alışveriş, Sağlık
- Özel kategori ekleme (isim ve renk seçimi)
- Kategori silme

### Öncelik Seviyeleri
- **Yüksek** — Kırmızı gösterge
- **Orta** — Turuncu gösterge
- **Düşük** — Yeşil gösterge
- Görevler önceliğe göre otomatik sıralanır

### Son Tarih ve Hatırlatma
- Görevlere son tarih atanabilir
- Geciken görevler "Gecikmiş!" uyarısı ile vurgulanır
- Tarayıcı bildirimi ile hatırlatma desteği (Notification API)

### Filtreleme
- Duruma göre (Aktif / Tamamlanan)
- Önceliğe göre (Yüksek / Orta / Düşük)
- Kategoriye göre

### Arayüz
- Tamamen Türkçe arayüz
- Modern ve temiz tasarım
- Mobil ve masaüstü uyumlu (responsive)

## Kurulum

```bash
# Bağımlılıkları kur
npm install

# Sunucuyu başlat
node server.js
```

Tarayıcıda `http://localhost:3000` adresini açın.

## Proje Yapısı

```
To-Do/
├── package.json        # Proje ayarları ve bağımlılıklar
├── server.js           # Express sunucu ve API endpoint'leri
├── database.js         # SQLite bağlantısı ve tablo tanımları
├── public/
│   ├── index.html      # Ana sayfa
│   ├── css/
│   │   └── style.css   # Stiller
│   └── js/
│       └── app.js      # Frontend JavaScript
└── data/
    └── todos.db        # SQLite veritabanı (otomatik oluşur)
```

## API Endpoint'leri

| Metot   | URL                        | Açıklama                     |
|---------|----------------------------|------------------------------|
| GET     | `/api/todos`               | Tüm görevleri listele        |
| POST    | `/api/todos`               | Yeni görev ekle              |
| PUT     | `/api/todos/:id`           | Görev güncelle               |
| DELETE  | `/api/todos/:id`           | Görev sil                    |
| PATCH   | `/api/todos/:id/toggle`    | Tamamlanma durumunu değiştir |
| GET     | `/api/categories`          | Tüm kategorileri listele     |
| POST    | `/api/categories`          | Yeni kategori ekle           |
| DELETE  | `/api/categories/:id`      | Kategori sil                 |

## Lisans

Bu proje [MIT](LICENSE) lisansıyla paylaşılmıştır.

**Geliştirici:** [İsmail Esat Uçmak](https://github.com/ismailesatucmak)
