# NightNav ITS, Aplikasi Navigasi Multi-Tujuan (ITS & Surabaya Timur)

Aplikasi web interaktif untuk mencari dan membandingkan rute perjalanan kurir di kawasan Kampus ITS dan Surabaya Timur. Aplikasi ini dibuat menggunakan HTML, CSS, dan JavaScript murni tanpa framework, serta menggunakan peta Leaflet dan OpenStreetMap bertema malam.

## Struktur File

- `index.html` : Halaman utama aplikasi yang memuat peta dan 4 tab fitur.
- `style.css` : Mengatur tampilan tema malam hitam-biru, efek kaca (glassmorphism), latar bintang dan bulan sabit, serta tampilan responsif di HP dan laptop.
- `graph.js` : Menyimpan data simpul lokasi dan ruas jalan (meter), struktur data graf dan MinHeap, serta seluruh algoritma pencarian rute dan graf.
- `app.js` : Mengatur interaksi peta, pemilihan titik awal dan tujuan, garis rute menyala, animasi kurir, dan tampilan isi tiap tab.
- `README.md` : Dokumentasi proyek.

## Fitur Utama

1. **Simulasi Navigasi (Tab 1)**:
   - Klik pertama pada simpul peta menentukan Titik Awal (ikon bulan).
   - Klik berikutnya menentukan 2 sampai 6 Titik Tujuan (ikon bintang bernomor).
   - Tersedia tombol **Reset** untuk mengulang pilihan.
   - Mode **Sesuai Urutan** dan **Otomatis (Greedy)** menampilkan garis rute biru menyala di peta, urutan kunjungan, jarak tiap ruas jalan, dan jarak total.
   - Tombol **Bandingkan Rute** membandingkan total jarak kedua mode secara langsung.
   - Tombol **Simulasi Kurir** menjalankan animasi kurir bergerak mengikuti ruas jalan pada rute terpilih.
2. **Graph (Tab 2)**: Menampilkan Adjacency List (`Map<nodeId, Set<Edge>>`) serta simulasi langkah penelusuran BFS (Queue) dan DFS (Stack).
3. **Tree (Tab 3)**: Menampilkan Shortest Path Tree (SPT) hasil Dijkstra dari simpul root pilihan beserta daftar sisi pohon dan jarak kumulatifnya.
4. **Tabel Dijkstra (Tab 4)**: Menampilkan proses tiap iterasi algoritma Dijkstra menggunakan MinHeap buatan sendiri, mulai dari simpul yang diambil dari heap, relaksasi tetangga, perubahan `dist[]` dan `prev[]`, hingga isi MinHeap di setiap langkah.

## Cara Menjalankan

### Menjalankan di Komputer Lokal
1. Unduh atau salin semua file proyek ke dalam satu folder.
2. Buka file `index.html` langsung menggunakan browser (Chrome, Edge, atau Firefox), atau jalankan server lokal sederhana melalui terminal di dalam folder proyek:
   ```bash
   python -m http.server 8000
   ```
   Lalu buka `http://localhost:8000` di browser.

### Hosting di GitHub Pages
1. Upload seluruh file (`index.html`, `style.css`, `graph.js`, `app.js`, `README.md`) ke repository GitHub.
2. Masuk ke menu **Settings > Pages** pada repository tersebut.
3. Pada bagian **Source**, pilih **Deploy from a branch**, pilih branch `main` dengan folder `/ (root)`, lalu klik **Save**.
4. Setelah proses selesai, aplikasi bisa langsung dibuka melalui link GitHub Pages yang muncul.

## Penjelasan Tiap Algoritma

1. **Dijkstra (dengan MinHeap)**
   Algoritma ini mencari jalan terpendek dari satu titik awal ke titik tujuan pada jalan yang memiliki bobot jarak (meter). MinHeap membantu mengambil simpul dengan jarak sementara paling kecil secara cepat di setiap langkah, lalu mengecek apakah jalan lewat simpul tersebut memberi jarak yang lebih pendek ke tetangganya.

2. **Mode Sesuai Urutan**
   Kurir mengunjungi semua titik tujuan tepat sesuai urutan yang diklik oleh pengguna (Titik Awal -> Tujuan 1 -> Tujuan 2 -> ...). Jarak antar titik dihitung memakai rute jalan terpendek dari Dijkstra.

3. **Mode Otomatis (Greedy)**
   Dari posisi kurir saat ini, program selalu memilih titik tujuan yang paling dekat terlebih dahulu berdasarkan jarak jalan sebenarnya (hasil Dijkstra). Proses ini diulang terus sampai semua titik tujuan selesai dikunjungi.

4. **BFS (Breadth-First Search)**
   Penelusuran graf yang mengunjungi simpul lapis demi lapis dari simpul terdekat terlebih dahulu menggunakan struktur data Queue (antrean, masuk pertama keluar pertama).

5. **DFS (Depth-First Search)**
   Penelusuran graf yang menelusuri satu jalur sedalam mungkin sampai mentok sebelum kembali ke cabang sebelumnya, menggunakan struktur data Stack (tumpukan, masuk terakhir keluar pertama).

6. **Shortest Path Tree (SPT)**
   Struktur pohon yang terbentuk dari hasil Dijkstra penuh dari satu titik pusat (root). Pohon ini menunjukkan jalur terpendek dari titik pusat tersebut menuju semua lokasi lain beserta jarak total masing-masing.

   ## Video Demo
[Tonton Video Demo](https://drive.google.com/file/d/18zI-D0Aqyx71AycYlP6e0DpgTDZwNmkO/view?usp=drive_link)
