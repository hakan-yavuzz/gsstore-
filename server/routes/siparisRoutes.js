const router = require('express').Router();
const SiparisDAL = require('../dal/siparisDAL');
const SiparisDetayDAL = require('../dal/siparisDetayDAL');

// GET /api/siparisler
router.get('/', async (req, res) => {
  try {
    const data = await SiparisDAL.listele();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/siparisler/:id/detay
router.get('/:id/detay', async (req, res) => {
  try {
    const data = await SiparisDAL.detayGetir(req.params.id);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/siparisler
router.post('/', async (req, res) => {
  try {
    const { musteriID, personelID, durum } = req.body;
    const data = await SiparisDAL.ekle(musteriID, personelID, durum);
    res.json({ success: true, data, message: 'Sipariş başarıyla eklendi' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/siparisler/:id
router.put('/:id', async (req, res) => {
  try {
    const { musteriID, personelID, durum } = req.body;
    await SiparisDAL.guncelle(req.params.id, musteriID, personelID, durum);
    res.json({ success: true, message: 'Sipariş başarıyla güncellendi' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/siparisler/:id
router.delete('/:id', async (req, res) => {
  try {
    await SiparisDAL.sil(req.params.id);
    res.json({ success: true, message: 'Sipariş başarıyla silindi' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/siparisler/siparis-detay (Sipariş detay ekleme)
router.post('/siparis-detay', async (req, res) => {
  try {
    const { siparisID, urunID, miktar, birimFiyat } = req.body;
    const data = await SiparisDetayDAL.ekle(siparisID, urunID, miktar, birimFiyat);
    res.json({ success: true, data, message: 'Sipariş detayı başarıyla eklendi' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/siparisler/siparis-detay/:id
router.delete('/siparis-detay/:id', async (req, res) => {
  try {
    await SiparisDetayDAL.sil(req.params.id);
    res.json({ success: true, message: 'Sipariş detayı başarıyla silindi' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
