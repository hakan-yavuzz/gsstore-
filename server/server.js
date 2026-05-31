const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Centralized Data Mapping and Route Rewrite Middleware
app.use((req, res, next) => {
  // 1. Route rewrite for siparis-detay
  if (req.url.startsWith('/api/siparis-detay')) {
    req.url = req.url.replace('/api/siparis-detay', '/api/siparisler/siparis-detay');
  }
  
  // 2. Request body key mapping (snake_case -> camelCase/PascalCase)
  if (req.body && typeof req.body === 'object') {
    const mappings = {
      kategori_adi: 'kategoriAdi',
      kategori_id: 'kategoriID',
      urun_adi: 'urunAdi',
      urun_id: 'urunID',
      musteri_id: 'musteriID',
      personel_id: 'personelID',
      tedarikci_id: 'tedarikciID',
      tedarikci_adi: 'tedarikciAdi',
      yetkili_kisi: 'yetkiliKisi',
      siparis_id: 'siparisID',
      birim_fiyat: 'birimFiyat',
      toplam_tutar: 'toplamTutar',
      hareket_tipi: 'hareketTipi',
      gorsel_url: 'gorselURL',
      aktif_mi: 'aktifMi',
      ise_baslama_tarihi: 'iseBaslamaTarihi',
      eposta: 'email'
    };
    
    for (const [snakeKey, camelKey] of Object.entries(mappings)) {
      if (req.body[snakeKey] !== undefined) {
        req.body[camelKey] = req.body[snakeKey];
      }
    }
  }
  next();
});

// Serve static files from 'public' directory
app.use(express.static(path.join(__dirname, '..', 'public')));

// API Routes
app.use('/api/kategoriler', require('./routes/kategoriRoutes'));
app.use('/api/urunler', require('./routes/urunRoutes'));
app.use('/api/musteriler', require('./routes/musteriRoutes'));
app.use('/api/personel', require('./routes/personelRoutes'));
app.use('/api/tedarikcilar', require('./routes/tedarikciRoutes'));
app.use('/api/siparisler', require('./routes/siparisRoutes'));
app.use('/api/stok-hareketleri', require('./routes/stokRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));

// SPA catch-all route
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`GS Store server http://localhost:${PORT} portunda çalışıyor`);
});
