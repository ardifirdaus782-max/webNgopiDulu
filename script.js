// ===== OBJECT & ARRAY: data menu =====
const MENU = [
  { id: 1,  nama: "Kopi Tubruk",           kategori: "Kopi",     harga: 12000, ikon: "☕" },
  { id: 2,  nama: "Kopi Susu Gula Aren",   kategori: "Kopi",     harga: 20000, ikon: "🥤" },
  { id: 3,  nama: "Espresso",              kategori: "Kopi",     harga: 15000, ikon: "☕" },
  { id: 4,  nama: "Cappuccino",            kategori: "Kopi",     harga: 22000, ikon: "🫖" },
  { id: 5,  nama: "Matcha Latte",          kategori: "Non-Kopi", harga: 24000, ikon: "🍵" },
  { id: 6,  nama: "Chocolate",             kategori: "Non-Kopi", harga: 21000, ikon: "🍫" },
  { id: 7,  nama: "Roti Bakar",            kategori: "Makanan",  harga: 15000, ikon: "🍞" },
  { id: 8,  nama: "Kentang Goreng",        kategori: "Makanan",  harga: 17000, ikon: "🍟" },
  { id: 9,  nama: "Pisang Goreng",         kategori: "Makanan",  harga: 13000, ikon: "🍌" },
  { id: 10, nama: "Mie Goreng Telur",      kategori: "Makanan",  harga: 18000, ikon: "🍜" }
];
const KEY_CART = "keranjangNgopi", KEY_TRX = "transaksiNgopi"; // key LocalStorage
let kategoriAktif = "semua";

// ===== Function LocalStorage & bantu =====
function baca(key) { try { return JSON.parse(localStorage.getItem(key)) || []; } catch (e) { return []; } }
function tulis(key, data) { localStorage.setItem(key, JSON.stringify(data)); }
function rupiah(n) { return "Rp" + n.toLocaleString("id-ID"); }
function esc(t) { return String(t).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function cariMenu(id) { return MENU.find(function (m) { return m.id === id; }); }

// ===== jQuery: notifikasi (toast) =====
function notif(pesan) { $("#toast").stop(true, true).text(pesan).fadeIn(200).delay(2000).fadeOut(400); }

// ===== Function keranjang =====
function tambahKeKeranjang(id) {
  const cart = baca(KEY_CART);
  const ada = cart.find(function (c) { return c.id === id; });
  if (ada) { ada.jumlah++; } else { cart.push({ id: id, jumlah: 1 }); }   // selection
  tulis(KEY_CART, cart); updateBadge();
  notif(cariMenu(id).nama + " ditambahkan ke keranjang");
}
function ubahJumlah(id, delta) {
  let cart = baca(KEY_CART);
  cart.forEach(function (c) { if (c.id === id) { c.jumlah += delta; } });
  cart = cart.filter(function (c) { return c.jumlah > 0; });             // jumlah 0 = hilang
  tulis(KEY_CART, cart); updateBadge(); tampilKeranjang();
}
function hapusItem(id) {
  tulis(KEY_CART, baca(KEY_CART).filter(function (c) { return c.id !== id; }));
  updateBadge(); tampilKeranjang();
}
function hitungTotal(cart) {
  let total = 0;
  cart.forEach(function (c) { total += cariMenu(c.id).harga * c.jumlah; });  // looping
  return total;
}
function updateBadge() {
  let n = 0; baca(KEY_CART).forEach(function (c) { n += c.jumlah; });
  document.getElementById("badge").textContent = n;
}

// ===== DOM: tampilan =====
function kartu(m) {
  return '<article class="card"><div class="gambar">' + m.ikon + '</div><div class="info"><h3>' + m.nama +
    '</h3><div class="kat">' + m.kategori + '</div><div class="harga">' + rupiah(m.harga) +
    '</div><button class="btn btn-sm" data-add="' + m.id + '">+ Keranjang</button></div></article>';
}
function tampilMenu() {
  const kata = document.getElementById("cari").value.trim().toLowerCase();
  let html = "", jumlah = 0;
  MENU.forEach(function (m) {
    const cocokKat = kategoriAktif === "semua" || m.kategori === kategoriAktif;
    if (cocokKat && m.nama.toLowerCase().includes(kata)) { html += kartu(m); jumlah++; }
  });
  document.getElementById("daftarMenu").innerHTML = html;
  document.getElementById("kosong").style.display = jumlah === 0 ? "block" : "none";
}
function tampilKeranjang() {
  const cart = baca(KEY_CART);
  let html = "";
  cart.forEach(function (c) {
    const m = cariMenu(c.id);
    html += '<div class="item"><div><b>' + m.nama + '</b><br>' + rupiah(m.harga) + ' x ' + c.jumlah + ' = ' + rupiah(m.harga * c.jumlah) +
      '</div><div class="qty"><button data-minus="' + c.id + '">-</button><b>' + c.jumlah + '</b><button data-plus="' + c.id +
      '">+</button><button class="btn btn-sm btn-red" data-del="' + c.id + '">Hapus</button></div></div>';
  });
  document.getElementById("isiKeranjang").innerHTML = html || '<p>Keranjang masih kosong. <a href="menu.html">Pilih menu</a></p>';
  document.getElementById("total").textContent = rupiah(hitungTotal(cart));
}
function tampilRiwayat() {
  const trx = baca(KEY_TRX);
  if (trx.length === 0) { document.getElementById("riwayat").innerHTML = "<p>Belum ada transaksi.</p>"; return; }
  let html = "<table><tr><th>Kode</th><th>Waktu</th><th>Pelanggan</th><th>Bayar</th><th>Total</th></tr>";
  trx.slice().reverse().forEach(function (t) {
    html += "<tr><td>" + t.kode + "</td><td>" + t.waktu + "</td><td>" + esc(t.nama) + "</td><td>" + esc(t.bayar) + "</td><td>" + rupiah(t.total) + "</td></tr>";
  });
  document.getElementById("riwayat").innerHTML = html + "</table>";
}

// ===== Checkout + validasi form =====
function setErr(id, pesan) { document.getElementById("err-" + id).textContent = pesan; return pesan === ""; }
function checkout(e) {
  e.preventDefault();
  const nama = document.getElementById("nama").value.trim();
  const hp = document.getElementById("hp").value.trim();
  const tipe = document.getElementById("tipe").value;
  const bayar = document.getElementById("bayar").value;
  const cart = baca(KEY_CART);
  let ok = true;
  if (nama.length < 3) { ok = setErr("nama", "Nama minimal 3 karakter") && ok; } else { setErr("nama", ""); }
  if (!/^08\d{8,12}$/.test(hp)) { ok = setErr("hp", "Nomor HP harus diawali 08 (10-14 digit)") && ok; } else { setErr("hp", ""); }
  if (tipe === "") { ok = setErr("tipe", "Pilih tipe pesanan") && ok; } else { setErr("tipe", ""); }
  if (bayar === "") { ok = setErr("bayar", "Pilih metode bayar") && ok; } else { setErr("bayar", ""); }
  if (cart.length === 0) { notif("Keranjang masih kosong!"); return; }
  if (!ok) { return; }
  const transaksi = {                          // OBJECT transaksi
    kode: "NGD" + Date.now().toString().slice(-6),
    waktu: new Date().toLocaleString("id-ID"),
    nama: nama, hp: hp, tipe: tipe, bayar: bayar, total: hitungTotal(cart),
    item: cart.map(function (c) { return { nama: cariMenu(c.id).nama, jumlah: c.jumlah, subtotal: cariMenu(c.id).harga * c.jumlah }; })
  };
  const semua = baca(KEY_TRX); semua.push(transaksi); tulis(KEY_TRX, semua);  // simpan transaksi
  tulis(KEY_CART, []);                                                         // kosongkan keranjang
  let baris = "";
  transaksi.item.forEach(function (i) { baris += "<tr><td>" + i.nama + "</td><td>" + i.jumlah + "</td><td>" + rupiah(i.subtotal) + "</td></tr>"; });
  document.getElementById("struk").innerHTML = "<h3>🧾 Bukti Transaksi</h3><p>Kode: <b>" + transaksi.kode + "</b><br>Pelanggan: " + esc(nama) +
    " (" + esc(hp) + ")<br>Tipe: " + tipe + " | Bayar: " + bayar + "<br>Waktu: " + transaksi.waktu +
    "</p><table><tr><th>Menu</th><th>Qty</th><th>Subtotal</th></tr>" + baris + "</table><p><b>Total: " + rupiah(transaksi.total) +
    "</b></p><p>Terima kasih, pesanan Anda sedang disiapkan!</p>";
  $("#struk").hide().slideDown(400);                                           // jQuery
  document.getElementById("formCheckout").reset();
  updateBadge(); tampilKeranjang(); tampilRiwayat();
  notif("Pesanan berhasil! Kode " + transaksi.kode);
}

// ===== EventListener =====
document.getElementById("menuBtn").addEventListener("click", function () { document.getElementById("menu").classList.toggle("open"); });
document.addEventListener("click", function (e) {       // satu listener untuk semua tombol
  const b = e.target.closest("button"); if (!b) { return; }
  if (b.dataset.add) { tambahKeKeranjang(Number(b.dataset.add)); }
  else if (b.dataset.plus) { ubahJumlah(Number(b.dataset.plus), 1); }
  else if (b.dataset.minus) { ubahJumlah(Number(b.dataset.minus), -1); }
  else if (b.dataset.del) { hapusItem(Number(b.dataset.del)); }
  else if (b.dataset.kat) {
    kategoriAktif = b.dataset.kat;
    document.querySelectorAll(".filter").forEach(function (f) { f.classList.toggle("on", f === b); });
    tampilMenu();
  }
});
// Inisialisasi sesuai halaman
updateBadge();
if (document.getElementById("unggulan")) {
  let h = ""; [2, 1, 7, 8, 9, 5].forEach(function (id) { h += kartu(cariMenu(id)); });
  document.getElementById("unggulan").innerHTML = h;
}
if (document.getElementById("daftarMenu")) {
  tampilMenu();
  document.getElementById("cari").addEventListener("input", tampilMenu);
}
if (document.getElementById("isiKeranjang")) {
  tampilKeranjang(); tampilRiwayat();
  document.getElementById("formCheckout").addEventListener("submit", checkout);
}
