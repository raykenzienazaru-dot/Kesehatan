# 🏥 Health Reminder AI Logic

## Deskripsi Proyek

Health Reminder AI Logic adalah aplikasi web yang membantu pengguna menjaga kesehatan sehari-hari melalui sistem pengingat dan analisis kesehatan berbasis logika aturan (Rule-Based System). Aplikasi ini dibuat menggunakan HTML, CSS, dan JavaScript tanpa menggunakan database maupun API AI.

Data pengguna disimpan secara lokal menggunakan Local Storage sehingga privasi lebih terjaga dan aplikasi dapat digunakan tanpa koneksi internet.

---

# 🎯 Tujuan Proyek

Membantu pengguna menerapkan pola hidup sehat melalui:

* Pengingat minum air putih
* Pengingat obat
* Pengingat tidur
* Rekomendasi pola makan
* Analisis kesehatan sederhana berdasarkan penyakit yang dimiliki pengguna

---

# ✨ Fitur Utama

## 1. Profil Kesehatan Pengguna

Pengguna dapat mengisi:

* Nama
* Umur
* Berat badan
* Tinggi badan
* Penyakit yang dimiliki
* Keluhan kesehatan

Semua data disimpan menggunakan Local Storage Browser.

---

## 2. Analisis Kesehatan Berbasis AI Logic

Sistem menggunakan Rule-Based System untuk memberikan rekomendasi kesehatan.

Contoh:

### Diabetes

Rekomendasi:

* Kurangi konsumsi gula
* Perbanyak sayuran
* Minum air putih yang cukup
* Lakukan olahraga rutin

### Hipertensi

Rekomendasi:

* Kurangi konsumsi garam
* Hindari stres berlebihan
* Istirahat yang cukup
* Rutin berolahraga

### Asam Lambung

Rekomendasi:

* Hindari makanan pedas
* Jangan terlambat makan
* Kurangi minuman berkafein
* Tidur dengan posisi yang baik

---

## 3. Pengingat Minum Air Putih

Fitur ini membantu pengguna memenuhi kebutuhan cairan harian.

Fungsi:

* Menentukan target air harian
* Mencatat jumlah air yang telah diminum
* Menampilkan progress konsumsi air
* Memberikan notifikasi pengingat

---

## 4. Pengingat Obat

Pengguna dapat menambahkan:

* Nama obat
* Dosis
* Jadwal minum

Sistem akan mengirim notifikasi sesuai jadwal yang ditentukan.

---

## 5. Rekomendasi Pola Makan

Sistem memberikan rekomendasi makanan berdasarkan kondisi kesehatan pengguna.

Contoh:

| Penyakit     | Rekomendasi                     |
| ------------ | ------------------------------- |
| Diabetes     | Kurangi gula                    |
| Hipertensi   | Kurangi garam                   |
| Asam Lambung | Hindari makanan pedas           |
| Anemia       | Perbanyak makanan kaya zat besi |

---

## 6. Pengingat Pola Tidur

Fitur untuk membantu pengguna menjaga kualitas tidur.

Fitur:

* Menentukan target jam tidur
* Pengingat waktu tidur
* Pengingat waktu bangun
* Monitoring durasi tidur

---

## 7. Dashboard Kesehatan

Dashboard menampilkan:

* Informasi pengguna
* Penyakit yang dipilih
* Hasil analisis kesehatan
* Jadwal obat
* Progress minum air
* Jadwal tidur

---

## 8. Sistem Notifikasi Browser

Menggunakan Browser Notification API untuk:

* Pengingat minum air
* Pengingat obat
* Pengingat olahraga
* Pengingat tidur

---

# ⚙️ Teknologi yang Digunakan

## Frontend

* HTML5
* CSS3
* JavaScript (ES6)

## Penyimpanan Data

* Local Storage

## Sistem Analisis

* Rule-Based AI Logic
* Decision Tree Sederhana
* If Else Condition

## Notifikasi

* Browser Notification API

---

# 📂 Struktur Folder

```text
health-reminder/
│
├── index.html
│
├── css/
│   └── style.css
│
├── js/
│   ├── app.js
│   ├── reminder.js
│   ├── analysis.js
│   └── storage.js
│
└── assets/
    ├── images/
    └── icons/
```

---

# 💡 Cara Kerja Analisis

1. Pengguna memasukkan data kesehatan.
2. Sistem membaca penyakit yang dipilih.
3. JavaScript mencocokkan data dengan aturan kesehatan yang tersedia.
4. Sistem menghasilkan rekomendasi otomatis.
5. Pengguna menerima pengingat dan saran kesehatan secara berkala.

---

# 🔒 Keamanan dan Privasi

* Tidak menggunakan database eksternal.
* Tidak mengirim data ke server.
* Data tersimpan hanya pada browser pengguna.
* Dapat digunakan secara offline.

---

# 🚀 Pengembangan Selanjutnya

Fitur yang dapat ditambahkan:

* Grafik perkembangan kesehatan
* Perhitungan BMI otomatis
* PWA (Progressive Web App)
* Ekspor data ke PDF
* Sinkronisasi akun cloud
* Analisis kesehatan yang lebih kompleks

---

# 📌 Kesimpulan

Health Reminder AI Logic merupakan aplikasi web kesehatan yang membantu pengguna mengelola pola hidup sehat melalui sistem pengingat dan analisis kesehatan berbasis logika aturan. Dengan menggunakan HTML, CSS, JavaScript, dan Local Storage, aplikasi dapat berjalan ringan, cepat, aman, serta tidak memerlukan database maupun layanan AI eksternal.


icon menggunakan = https://www.magnific.com/idn/ikon-ikon

lalu notifikasi pake telegram ambil API nya= Done! Congratulations on your new bot. You will find it at t.me/kesehatan_jasmani_bot. You can now add a description, about section and profile picture for your bot, see /help for a list of commands. By the way, when you've finished creating your cool bot, ping our Bot Support if you want a better username for it. Just make sure the bot is fully operational before you do this.

Use this token to access the HTTP API:
8952836274:AAH4W97I9xNVJ6DobC2aI_au9_AipWgk25g
Keep your token secure and store it safely, it can be used by anyone to control your bot.

