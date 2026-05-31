const router = require('express').Router();
const PersonelDAL = require('../dal/personelDAL');

// GET /api/personel
router.get('/', async (req, res) => {
  try {
    const data = await PersonelDAL.listele();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/personel
router.post('/', async (req, res) => {
  try {
    const { ad, soyad, email, telefon, pozisyon, maas, iseBaslamaTarihi } = req.body;
    const data = await PersonelDAL.ekle(ad, soyad, email, telefon, pozisyon, maas, iseBaslamaTarihi);
    res.json({ success: true, data, message: 'Personel başarıyla eklendi' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/personel/:id
router.put('/:id', async (req, res) => {
  try {
    const { ad, soyad, email, telefon, pozisyon, maas, aktifMi } = req.body;
    await PersonelDAL.guncelle(req.params.id, ad, soyad, email, telefon, pozisyon, maas, aktifMi);
    res.json({ success: true, message: 'Personel başarıyla güncellendi' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/personel/:id
router.delete('/:id', async (req, res) => {
  try {
    await PersonelDAL.sil(req.params.id);
    res.json({ success: true, message: 'Personel başarıyla silindi' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
