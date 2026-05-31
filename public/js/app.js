// ============================================================
//  GS STORE - Galatasaray Fan Store Management Panel
//  Single Page Application - Main JavaScript
// ============================================================

const API_BASE = 'http://localhost:3000/api';

// ===== CACHE FOR DROPDOWN DATA =====
let kategorilerCache = [];
let musterilerCache = [];
let personelCache = [];
let urunlerCache = [];
let tedarikcilarCache = [];
let currentSiparisDetayId = null;

// ============================================================
//  UTILITY FUNCTIONS
// ============================================================

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span>${type === 'success' ? '✅' : '❌'}</span> ${escapeHtml(message)}`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('toast-out');
    toast.addEventListener('animationend', () => toast.remove());
  }, 3500);
}

function openModal(title, bodyHTML) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = bodyHTML;
  document.getElementById('modal-overlay').classList.add('show');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('show');
  document.body.style.overflow = '';
}

function formatCurrency(amount) {
  if (amount == null || isNaN(amount)) return '₺0,00';
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(amount);
}

function formatDate(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const pad = n => String(n).padStart(2, '0');
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function showLoading(tbodyId) {
  const tbody = document.getElementById(tbodyId);
  if (tbody) {
    const colCount = tbody.closest('table')?.querySelector('thead tr')?.children.length || 5;
    tbody.innerHTML = `<tr class="empty-row"><td colspan="${colCount}"><div class="loading-container"><div class="spinner"></div></div></td></tr>`;
  }
}

function showEmpty(tbodyId, message = 'Kayıt bulunamadı', colCount = 5) {
  const tbody = document.getElementById(tbodyId);
  if (tbody) {
    tbody.innerHTML = `<tr class="empty-row"><td colspan="${colCount}">${escapeHtml(message)}</td></tr>`;
  }
}

function getStatusBadge(status) {
  if (!status) return '';
  const normalized = status.toLowerCase().replace(/\s+/g, '').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ğ/g, 'g');
  const labels = {
    'beklemede': 'Beklemede',
    'hazirlaniyor': 'Hazırlanıyor',
    'kargoda': 'Kargoda',
    'teslim_edildi': 'Teslim Edildi',
    'teslimedildi': 'Teslim Edildi',
    'iptal_edildi': 'İptal Edildi',
    'iptaledildi': 'İptal Edildi'
  };
  const cssClass = normalized.replace(/_/g, '');
  const label = labels[normalized] || status;
  return `<span class="badge badge-${cssClass}">${label}</span>`;
}

function getStockStatusBadge(stok, minStok) {
  const s = Number(stok) || 0;
  const m = Number(minStok) || 0;
  if (s <= 0) return `<span class="badge badge-iptaledildi">Stok Yok</span>`;
  if (s <= m) return `<span class="badge badge-beklemede">Düşük Stok</span>`;
  return `<span class="badge badge-teslimedildi">Yeterli</span>`;
}

// ============================================================
//  API HELPER
// ============================================================

function normalizeData(item) {
  if (!item || typeof item !== 'object') return item;
  const normalized = { ...item };
  for (const key in item) {
    // Convert 'UrunID' to 'UrunId' so regex works better
    let baseKey = key.replace(/ID$/, 'Id');
    // Convert CamelCase/PascalCase to snake_case
    let newKey = baseKey.replace(/([A-Z])/g, '_$1').toLowerCase();
    if (newKey.startsWith('_')) newKey = newKey.slice(1);
    
    normalized[newKey] = item[key];
    
    // Map any ID column (like UrunID, KategoriID) to 'id'
    if (key.endsWith('ID') || key.endsWith('Id')) {
      normalized['id'] = item[key];
    }
  }
  return normalized;
}

async function apiCall(endpoint, method = 'GET', body = null) {
  try {
    const options = {
      method,
      headers: { 'Content-Type': 'application/json' }
    };
    if (body && method !== 'GET') {
      options.body = JSON.stringify(body);
    }
    const res = await fetch(`${API_BASE}${endpoint}`, options);
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || data.message || `HTTP ${res.status}`);
    }
    
    // Normalize data keys so frontend mapping works seamlessly
    if (data && data.data) {
      if (Array.isArray(data.data)) {
        data.data = data.data.map(normalizeData);
      } else {
        data.data = normalizeData(data.data);
      }
    } else if (Array.isArray(data)) {
      return data.map(normalizeData);
    }
    
    return data;
  } catch (err) {
    console.error(`API Error [${method} ${endpoint}]:`, err);
    throw err;
  }
}

// ============================================================
//  PAGE NAVIGATION
// ============================================================

function setupNavigation() {
  const links = document.querySelectorAll('.nav-links a[data-page]');
  links.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const page = link.getAttribute('data-page');
      navigateTo(page);
      // Close mobile sidebar
      if (window.innerWidth <= 768) {
        toggleSidebar();
      }
    });
  });

  // Close modal on overlay click
  document.getElementById('modal-overlay').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeModal();
  });

  // Escape key closes modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
}

function navigateTo(page) {
  // Update active link
  document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
  const activeLink = document.querySelector(`.nav-links a[data-page="${page}"]`);
  if (activeLink) activeLink.classList.add('active');

  // Show target page
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const targetPage = document.getElementById(`page-${page}`);
  if (targetPage) targetPage.classList.add('active');

  // Load page data
  const loaders = {
    'dashboard': loadDashboard,
    'urunler': loadUrunler,
    'kategoriler': loadKategoriler,
    'musteriler': loadMusteriler,
    'siparisler': loadSiparisler,
    'stok': loadStok,
    'personel': loadPersonel,
    'tedarikcilar': loadTedarikcilar
  };
  if (loaders[page]) loaders[page]();
}

function toggleSidebar() {
  document.querySelector('.sidebar').classList.toggle('open');
  document.querySelector('.sidebar-overlay').classList.toggle('show');
}

// ============================================================
//  SEARCH FUNCTIONALITY
// ============================================================

function searchTable(tableKey) {
  const input = document.getElementById(`search-${tableKey}`);
  if (!input) return;
  const filter = input.value.toLowerCase().trim();
  const table = document.getElementById(`table-${tableKey}`);
  if (!table) return;
  const rows = table.querySelectorAll('tbody tr:not(.empty-row)');
  let visibleCount = 0;

  rows.forEach(row => {
    const text = row.textContent.toLowerCase();
    const match = !filter || text.includes(filter);
    row.style.display = match ? '' : 'none';
    if (match) visibleCount++;
  });
}

// ============================================================
//  DASHBOARD
// ============================================================

async function loadDashboard() {
  try {
    const [dashboardRes, stokDurumuRes] = await Promise.all([
      apiCall('/dashboard').catch(() => null),
      apiCall('/stok-hareketleri/stok-durumu').catch(() => [])
    ]);

    const stats = dashboardRes && dashboardRes.data ? (Array.isArray(dashboardRes.data) ? dashboardRes.data[0] : dashboardRes.data) : null;
    const stockData = Array.isArray(stokDurumuRes) ? stokDurumuRes : (stokDurumuRes && stokDurumuRes.data ? stokDurumuRes.data : []);

    const lowStockItems = stockData.filter(item => {
      const stok = Number(item.stok_miktari ?? item.stokMiktari ?? item.stok ?? 0);
      const minStok = Number(item.min_stok ?? item.minStok ?? item.minimum_stok ?? 0);
      return stok <= minStok;
    });

    if (stats) {
      document.getElementById('stat-urun').textContent = stats.toplam_urun ?? stats.toplamUrun ?? 0;
      document.getElementById('stat-musteri').textContent = stats.toplam_musteri ?? stats.toplamMusteri ?? 0;
      document.getElementById('stat-siparis').textContent = stats.toplam_siparis ?? stats.toplamSiparis ?? 0;
      document.getElementById('stat-gelir').textContent = formatCurrency(stats.toplam_gelir ?? stats.toplamGelir ?? 0);
      document.getElementById('stat-bekleyen').textContent = stats.bekleyen_siparis ?? stats.bekleyenSiparis ?? 0;
      document.getElementById('stat-dusukstok').textContent = stats.dusuk_stok ?? stats.dusukStok ?? lowStockItems.length;
    }

    // Low stock table
    const tbody = document.getElementById('low-stock-table-body');

    if (lowStockItems.length === 0) {
      tbody.innerHTML = '<tr class="empty-row"><td colspan="5">Tüm stoklar yeterli seviyede 🎉</td></tr>';
      return;
    }

    tbody.innerHTML = lowStockItems.map(item => {
      const stok = Number(item.stok_miktari ?? item.stokMiktari ?? item.stok ?? 0);
      const minStok = Number(item.min_stok ?? item.minStok ?? item.minimum_stok ?? 0);
      return `<tr>
        <td><strong>${escapeHtml(item.urun_adi ?? item.urunAdi ?? item.ad ?? '')}</strong></td>
        <td>${escapeHtml(item.kategori_adi ?? item.kategoriAdi ?? item.kategori ?? '-')}</td>
        <td class="low-stock">${stok}</td>
        <td>${minStok}</td>
        <td>${getStockStatusBadge(stok, minStok)}</td>
      </tr>`;
    }).join('');

  } catch (err) {
    showToast('Dashboard verileri yüklenemedi', 'error');
  }
}

// ============================================================
//  KATEGORİLER
// ============================================================

async function loadKategoriler() {
  showLoading('kategoriler-table-body');
  try {
    const data = await apiCall('/kategoriler');
    kategorilerCache = Array.isArray(data) ? data : (data.data || []);
    renderKategoriler(kategorilerCache);
  } catch (err) {
    showEmpty('kategoriler-table-body', 'Veriler yüklenemedi', 4);
    showToast('Kategoriler yüklenemedi', 'error');
  }
}

function renderKategoriler(list) {
  const tbody = document.getElementById('kategoriler-table-body');
  if (!list.length) {
    showEmpty('kategoriler-table-body', 'Henüz kategori eklenmemiş', 4);
    return;
  }
  tbody.innerHTML = list.map(k => `<tr>
    <td>${k.id}</td>
    <td><strong>${escapeHtml(k.kategori_adi ?? k.kategoriAdi ?? k.ad ?? '')}</strong></td>
    <td>${escapeHtml(k.aciklama ?? k.açıklama ?? '-')}</td>
    <td class="actions">
      <button class="btn btn-edit btn-sm" onclick='showKategoriForm(${JSON.stringify(k)})'>✏️ Düzenle</button>
      <button class="btn btn-delete btn-sm" onclick="deleteKategori(${k.id})">🗑️ Sil</button>
    </td>
  </tr>`).join('');
}

function showKategoriForm(data = null) {
  const isEdit = data !== null;
  const title = isEdit ? 'Kategori Düzenle' : 'Yeni Kategori Ekle';
  const html = `
    <form onsubmit="event.preventDefault(); saveKategori(${isEdit ? data.id : 'null'})">
      <div class="form-group">
        <label>Kategori Adı</label>
        <input type="text" class="form-control" id="form-kategori-adi" 
               value="${isEdit ? escapeHtml(data.kategori_adi ?? data.kategoriAdi ?? data.ad ?? '') : ''}" required placeholder="Örn: Formalar">
      </div>
      <div class="form-group">
        <label>Açıklama</label>
        <textarea class="form-control" id="form-kategori-aciklama" placeholder="Kategori açıklaması...">${isEdit ? escapeHtml(data.aciklama ?? data.açıklama ?? '') : ''}</textarea>
      </div>
      <div class="form-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">İptal</button>
        <button type="submit" class="btn btn-primary">${isEdit ? '💾 Güncelle' : '➕ Ekle'}</button>
      </div>
    </form>`;
  openModal(title, html);
}

async function saveKategori(id = null) {
  const body = {
    kategori_adi: document.getElementById('form-kategori-adi').value.trim(),
    aciklama: document.getElementById('form-kategori-aciklama').value.trim()
  };
  if (!body.kategori_adi) { showToast('Kategori adı gerekli', 'error'); return; }

  try {
    if (id) {
      await apiCall(`/kategoriler/${id}`, 'PUT', body);
      showToast('Kategori güncellendi');
    } else {
      await apiCall('/kategoriler', 'POST', body);
      showToast('Kategori eklendi');
    }
    closeModal();
    loadKategoriler();
  } catch (err) {
    showToast(err.message || 'İşlem başarısız', 'error');
  }
}

async function deleteKategori(id) {
  if (!confirm('Bu kategoriyi silmek istediğinize emin misiniz?')) return;
  try {
    await apiCall(`/kategoriler/${id}`, 'DELETE');
    showToast('Kategori silindi');
    loadKategoriler();
  } catch (err) {
    showToast(err.message || 'Silme işlemi başarısız', 'error');
  }
}

// ============================================================
//  ÜRÜNLER
// ============================================================

async function loadUrunler() {
  showLoading('urunler-table-body');
  try {
    const [data, kats] = await Promise.all([
      apiCall('/urunler'),
      apiCall('/kategoriler').catch(() => [])
    ]);
    urunlerCache = Array.isArray(data) ? data : (data.data || []);
    kategorilerCache = Array.isArray(kats) ? kats : (kats.data || []);
    renderUrunler(urunlerCache);
  } catch (err) {
    showEmpty('urunler-table-body', 'Veriler yüklenemedi', 7);
    showToast('Ürünler yüklenemedi', 'error');
  }
}

function renderUrunler(list) {
  const tbody = document.getElementById('urunler-table-body');
  if (!list.length) {
    showEmpty('urunler-table-body', 'Henüz ürün eklenmemiş', 7);
    return;
  }
  tbody.innerHTML = list.map(u => {
    const stok = Number(u.stok_miktari ?? u.stokMiktari ?? u.stok ?? 0);
    const minStok = Number(u.min_stok ?? u.minStok ?? u.minimum_stok ?? 0);
    const kategoriAdi = u.kategori_adi ?? u.kategoriAdi ?? '';
    const stokClass = stok <= minStok ? 'low-stock' : '';
    return `<tr>
      <td>${u.id}</td>
      <td><strong>${escapeHtml(u.urun_adi ?? u.urunAdi ?? u.ad ?? '')}</strong></td>
      <td>${escapeHtml(kategoriAdi) || '-'}</td>
      <td>${formatCurrency(u.fiyat ?? u.birim_fiyat ?? 0)}</td>
      <td class="${stokClass}">${stok}</td>
      <td>${minStok}</td>
      <td class="actions">
        <button class="btn btn-edit btn-sm" onclick='showUrunForm(${JSON.stringify(u)})'>✏️ Düzenle</button>
        <button class="btn btn-delete btn-sm" onclick="deleteUrun(${u.id})">🗑️ Sil</button>
      </td>
    </tr>`;
  }).join('');
}

function showUrunForm(data = null) {
  const isEdit = data !== null;
  const title = isEdit ? 'Ürün Düzenle' : 'Yeni Ürün Ekle';
  const katOptions = kategorilerCache.map(k =>
    `<option value="${k.id}" ${isEdit && (data.kategori_id === k.id || data.kategoriId === k.id) ? 'selected' : ''}>${escapeHtml(k.kategori_adi ?? k.kategoriAdi ?? k.ad ?? '')}</option>`
  ).join('');

  const html = `
    <form onsubmit="event.preventDefault(); saveUrun(${isEdit ? data.id : 'null'})">
      <div class="form-group">
        <label>Ürün Adı</label>
        <input type="text" class="form-control" id="form-urun-adi" 
               value="${isEdit ? escapeHtml(data.urun_adi ?? data.urunAdi ?? data.ad ?? '') : ''}" required placeholder="Örn: 2024/25 İç Saha Forması">
      </div>
      <div class="form-group">
        <label>Kategori</label>
        <select class="form-control" id="form-urun-kategori" required>
          <option value="">Kategori seçin...</option>
          ${katOptions}
        </select>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Fiyat (₺)</label>
          <input type="number" step="0.01" min="0" class="form-control" id="form-urun-fiyat" 
                 value="${isEdit ? (data.fiyat ?? data.birim_fiyat ?? '') : ''}" required placeholder="0.00">
        </div>
        <div class="form-group">
          <label>Stok Miktarı</label>
          <input type="number" min="0" class="form-control" id="form-urun-stok" 
                 value="${isEdit ? (data.stok_miktari ?? data.stokMiktari ?? data.stok ?? '') : ''}" required placeholder="0">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Minimum Stok</label>
          <input type="number" min="0" class="form-control" id="form-urun-minstok" 
                 value="${isEdit ? (data.min_stok ?? data.minStok ?? data.minimum_stok ?? '') : ''}" placeholder="10">
        </div>
        <div class="form-group">
          <label>Beden / Boyut</label>
          <input type="text" class="form-control" id="form-urun-beden" 
                 value="${isEdit ? escapeHtml(data.beden ?? data.boyut ?? '') : ''}" placeholder="S, M, L, XL">
        </div>
      </div>
      <div class="form-group">
        <label>Açıklama</label>
        <textarea class="form-control" id="form-urun-aciklama" placeholder="Ürün açıklaması...">${isEdit ? escapeHtml(data.aciklama ?? '') : ''}</textarea>
      </div>
      <div class="form-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">İptal</button>
        <button type="submit" class="btn btn-primary">${isEdit ? '💾 Güncelle' : '➕ Ekle'}</button>
      </div>
    </form>`;
  openModal(title, html);
}

async function saveUrun(id = null) {
  const body = {
    urun_adi: document.getElementById('form-urun-adi').value.trim(),
    kategori_id: parseInt(document.getElementById('form-urun-kategori').value),
    fiyat: parseFloat(document.getElementById('form-urun-fiyat').value),
    stok_miktari: parseInt(document.getElementById('form-urun-stok').value),
    min_stok: parseInt(document.getElementById('form-urun-minstok').value) || 10,
    beden: document.getElementById('form-urun-beden').value.trim(),
    aciklama: document.getElementById('form-urun-aciklama').value.trim()
  };
  if (!body.urun_adi) { showToast('Ürün adı gerekli', 'error'); return; }
  if (!body.kategori_id) { showToast('Kategori seçin', 'error'); return; }

  try {
    if (id) {
      await apiCall(`/urunler/${id}`, 'PUT', body);
      showToast('Ürün güncellendi');
    } else {
      await apiCall('/urunler', 'POST', body);
      showToast('Ürün eklendi');
    }
    closeModal();
    loadUrunler();
  } catch (err) {
    showToast(err.message || 'İşlem başarısız', 'error');
  }
}

async function deleteUrun(id) {
  if (!confirm('Bu ürünü silmek istediğinize emin misiniz?')) return;
  try {
    await apiCall(`/urunler/${id}`, 'DELETE');
    showToast('Ürün silindi');
    loadUrunler();
  } catch (err) {
    showToast(err.message || 'Silme işlemi başarısız', 'error');
  }
}

// ============================================================
//  MÜŞTERİLER
// ============================================================

async function loadMusteriler() {
  showLoading('musteriler-table-body');
  try {
    const data = await apiCall('/musteriler');
    musterilerCache = Array.isArray(data) ? data : (data.data || []);
    renderMusteriler(musterilerCache);
  } catch (err) {
    showEmpty('musteriler-table-body', 'Veriler yüklenemedi', 6);
    showToast('Müşteriler yüklenemedi', 'error');
  }
}

function renderMusteriler(list) {
  const tbody = document.getElementById('musteriler-table-body');
  if (!list.length) {
    showEmpty('musteriler-table-body', 'Henüz müşteri eklenmemiş', 6);
    return;
  }
  tbody.innerHTML = list.map(m => `<tr>
    <td>${m.id}</td>
    <td><strong>${escapeHtml(m.ad ?? '')} ${escapeHtml(m.soyad ?? '')}</strong></td>
    <td>${escapeHtml(m.eposta ?? m.email ?? m.e_posta ?? '-')}</td>
    <td>${escapeHtml(m.telefon ?? '-')}</td>
    <td>${escapeHtml(m.adres ?? '-')}</td>
    <td class="actions">
      <button class="btn btn-edit btn-sm" onclick='showMusteriForm(${JSON.stringify(m)})'>✏️ Düzenle</button>
      <button class="btn btn-delete btn-sm" onclick="deleteMusteri(${m.id})">🗑️ Sil</button>
    </td>
  </tr>`).join('');
}

function showMusteriForm(data = null) {
  const isEdit = data !== null;
  const title = isEdit ? 'Müşteri Düzenle' : 'Yeni Müşteri Ekle';
  const html = `
    <form onsubmit="event.preventDefault(); saveMusteri(${isEdit ? data.id : 'null'})">
      <div class="form-row">
        <div class="form-group">
          <label>Ad</label>
          <input type="text" class="form-control" id="form-musteri-ad" 
                 value="${isEdit ? escapeHtml(data.ad ?? '') : ''}" required placeholder="Adı">
        </div>
        <div class="form-group">
          <label>Soyad</label>
          <input type="text" class="form-control" id="form-musteri-soyad" 
                 value="${isEdit ? escapeHtml(data.soyad ?? '') : ''}" required placeholder="Soyadı">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>E-posta</label>
          <input type="email" class="form-control" id="form-musteri-eposta" 
                 value="${isEdit ? escapeHtml(data.eposta ?? data.email ?? data.e_posta ?? '') : ''}" placeholder="ornek@email.com">
        </div>
        <div class="form-group">
          <label>Telefon</label>
          <input type="text" class="form-control" id="form-musteri-telefon" 
                 value="${isEdit ? escapeHtml(data.telefon ?? '') : ''}" placeholder="0555 123 4567">
        </div>
      </div>
      <div class="form-group">
        <label>Adres</label>
        <textarea class="form-control" id="form-musteri-adres" placeholder="Adres bilgileri...">${isEdit ? escapeHtml(data.adres ?? '') : ''}</textarea>
      </div>
      <div class="form-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">İptal</button>
        <button type="submit" class="btn btn-primary">${isEdit ? '💾 Güncelle' : '➕ Ekle'}</button>
      </div>
    </form>`;
  openModal(title, html);
}

async function saveMusteri(id = null) {
  const body = {
    ad: document.getElementById('form-musteri-ad').value.trim(),
    soyad: document.getElementById('form-musteri-soyad').value.trim(),
    eposta: document.getElementById('form-musteri-eposta').value.trim(),
    telefon: document.getElementById('form-musteri-telefon').value.trim(),
    adres: document.getElementById('form-musteri-adres').value.trim()
  };
  if (!body.ad || !body.soyad) { showToast('Ad ve soyad gerekli', 'error'); return; }

  try {
    if (id) {
      await apiCall(`/musteriler/${id}`, 'PUT', body);
      showToast('Müşteri güncellendi');
    } else {
      await apiCall('/musteriler', 'POST', body);
      showToast('Müşteri eklendi');
    }
    closeModal();
    loadMusteriler();
  } catch (err) {
    showToast(err.message || 'İşlem başarısız', 'error');
  }
}

async function deleteMusteri(id) {
  if (!confirm('Bu müşteriyi silmek istediğinize emin misiniz?')) return;
  try {
    await apiCall(`/musteriler/${id}`, 'DELETE');
    showToast('Müşteri silindi');
    loadMusteriler();
  } catch (err) {
    showToast(err.message || 'Silme işlemi başarısız', 'error');
  }
}

// ============================================================
//  PERSONEL
// ============================================================

async function loadPersonel() {
  showLoading('personel-table-body');
  try {
    const data = await apiCall('/personel');
    personelCache = Array.isArray(data) ? data : (data.data || []);
    renderPersonel(personelCache);
  } catch (err) {
    showEmpty('personel-table-body', 'Veriler yüklenemedi', 7);
    showToast('Personel yüklenemedi', 'error');
  }
}

function renderPersonel(list) {
  const tbody = document.getElementById('personel-table-body');
  if (!list.length) {
    showEmpty('personel-table-body', 'Henüz personel eklenmemiş', 7);
    return;
  }
  tbody.innerHTML = list.map(p => `<tr>
    <td>${p.id}</td>
    <td><strong>${escapeHtml(p.ad ?? '')} ${escapeHtml(p.soyad ?? '')}</strong></td>
    <td>${escapeHtml(p.pozisyon ?? p.gorev ?? '-')}</td>
    <td>${escapeHtml(p.telefon ?? '-')}</td>
    <td>${escapeHtml(p.eposta ?? p.email ?? p.e_posta ?? '-')}</td>
    <td>${formatCurrency(p.maas ?? p.maaş ?? 0)}</td>
    <td class="actions">
      <button class="btn btn-edit btn-sm" onclick='showPersonelForm(${JSON.stringify(p)})'>✏️ Düzenle</button>
      <button class="btn btn-delete btn-sm" onclick="deletePersonel(${p.id})">🗑️ Sil</button>
    </td>
  </tr>`).join('');
}

function showPersonelForm(data = null) {
  const isEdit = data !== null;
  const title = isEdit ? 'Personel Düzenle' : 'Yeni Personel Ekle';
  const html = `
    <form onsubmit="event.preventDefault(); savePersonel(${isEdit ? data.id : 'null'})">
      <div class="form-row">
        <div class="form-group">
          <label>Ad</label>
          <input type="text" class="form-control" id="form-personel-ad" 
                 value="${isEdit ? escapeHtml(data.ad ?? '') : ''}" required placeholder="Adı">
        </div>
        <div class="form-group">
          <label>Soyad</label>
          <input type="text" class="form-control" id="form-personel-soyad" 
                 value="${isEdit ? escapeHtml(data.soyad ?? '') : ''}" required placeholder="Soyadı">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Pozisyon / Görev</label>
          <input type="text" class="form-control" id="form-personel-pozisyon" 
                 value="${isEdit ? escapeHtml(data.pozisyon ?? data.gorev ?? '') : ''}" placeholder="Satış Sorumlusu">
        </div>
        <div class="form-group">
          <label>Maaş (₺)</label>
          <input type="number" step="0.01" min="0" class="form-control" id="form-personel-maas" 
                 value="${isEdit ? (data.maas ?? data.maaş ?? '') : ''}" placeholder="0.00">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Telefon</label>
          <input type="text" class="form-control" id="form-personel-telefon" 
                 value="${isEdit ? escapeHtml(data.telefon ?? '') : ''}" placeholder="0555 123 4567">
        </div>
        <div class="form-group">
          <label>E-posta</label>
          <input type="email" class="form-control" id="form-personel-eposta" 
                 value="${isEdit ? escapeHtml(data.eposta ?? data.email ?? data.e_posta ?? '') : ''}" placeholder="ornek@email.com">
        </div>
      </div>
      <div class="form-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">İptal</button>
        <button type="submit" class="btn btn-primary">${isEdit ? '💾 Güncelle' : '➕ Ekle'}</button>
      </div>
    </form>`;
  openModal(title, html);
}

async function savePersonel(id = null) {
  const body = {
    ad: document.getElementById('form-personel-ad').value.trim(),
    soyad: document.getElementById('form-personel-soyad').value.trim(),
    pozisyon: document.getElementById('form-personel-pozisyon').value.trim(),
    maas: parseFloat(document.getElementById('form-personel-maas').value) || 0,
    telefon: document.getElementById('form-personel-telefon').value.trim(),
    eposta: document.getElementById('form-personel-eposta').value.trim()
  };
  if (!body.ad || !body.soyad) { showToast('Ad ve soyad gerekli', 'error'); return; }

  try {
    if (id) {
      await apiCall(`/personel/${id}`, 'PUT', body);
      showToast('Personel güncellendi');
    } else {
      await apiCall('/personel', 'POST', body);
      showToast('Personel eklendi');
    }
    closeModal();
    loadPersonel();
  } catch (err) {
    showToast(err.message || 'İşlem başarısız', 'error');
  }
}

async function deletePersonel(id) {
  if (!confirm('Bu personeli silmek istediğinize emin misiniz?')) return;
  try {
    await apiCall(`/personel/${id}`, 'DELETE');
    showToast('Personel silindi');
    loadPersonel();
  } catch (err) {
    showToast(err.message || 'Silme işlemi başarısız', 'error');
  }
}

// ============================================================
//  TEDARİKÇİLER
// ============================================================

async function loadTedarikcilar() {
  showLoading('tedarikcilar-table-body');
  try {
    const data = await apiCall('/tedarikcilar');
    tedarikcilarCache = Array.isArray(data) ? data : (data.data || []);
    renderTedarikcilar(tedarikcilarCache);
  } catch (err) {
    showEmpty('tedarikcilar-table-body', 'Veriler yüklenemedi', 7);
    showToast('Tedarikçiler yüklenemedi', 'error');
  }
}

function renderTedarikcilar(list) {
  const tbody = document.getElementById('tedarikcilar-table-body');
  if (!list.length) {
    showEmpty('tedarikcilar-table-body', 'Henüz tedarikçi eklenmemiş', 7);
    return;
  }
  tbody.innerHTML = list.map(t => `<tr>
    <td>${t.id}</td>
    <td><strong>${escapeHtml(t.firma_adi ?? t.firmaAdi ?? t.ad ?? '')}</strong></td>
    <td>${escapeHtml(t.yetkili ?? t.yetkili_kisi ?? t.yetkiliKisi ?? '-')}</td>
    <td>${escapeHtml(t.telefon ?? '-')}</td>
    <td>${escapeHtml(t.eposta ?? t.email ?? t.e_posta ?? '-')}</td>
    <td>${escapeHtml(t.adres ?? '-')}</td>
    <td class="actions">
      <button class="btn btn-edit btn-sm" onclick='showTedarikciForm(${JSON.stringify(t)})'>✏️ Düzenle</button>
      <button class="btn btn-delete btn-sm" onclick="deleteTedarikci(${t.id})">🗑️ Sil</button>
    </td>
  </tr>`).join('');
}

function showTedarikciForm(data = null) {
  const isEdit = data !== null;
  const title = isEdit ? 'Tedarikçi Düzenle' : 'Yeni Tedarikçi Ekle';
  const html = `
    <form onsubmit="event.preventDefault(); saveTedarikci(${isEdit ? data.id : 'null'})">
      <div class="form-group">
        <label>Firma Adı</label>
        <input type="text" class="form-control" id="form-tedarikci-firma" 
               value="${isEdit ? escapeHtml(data.firma_adi ?? data.firmaAdi ?? data.ad ?? '') : ''}" required placeholder="Firma adı">
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Yetkili Kişi</label>
          <input type="text" class="form-control" id="form-tedarikci-yetkili" 
                 value="${isEdit ? escapeHtml(data.yetkili ?? data.yetkili_kisi ?? data.yetkiliKisi ?? '') : ''}" placeholder="Yetkili adı">
        </div>
        <div class="form-group">
          <label>Telefon</label>
          <input type="text" class="form-control" id="form-tedarikci-telefon" 
                 value="${isEdit ? escapeHtml(data.telefon ?? '') : ''}" placeholder="0555 123 4567">
        </div>
      </div>
      <div class="form-group">
        <label>E-posta</label>
        <input type="email" class="form-control" id="form-tedarikci-eposta" 
               value="${isEdit ? escapeHtml(data.eposta ?? data.email ?? data.e_posta ?? '') : ''}" placeholder="ornek@email.com">
      </div>
      <div class="form-group">
        <label>Adres</label>
        <textarea class="form-control" id="form-tedarikci-adres" placeholder="Adres bilgileri...">${isEdit ? escapeHtml(data.adres ?? '') : ''}</textarea>
      </div>
      <div class="form-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">İptal</button>
        <button type="submit" class="btn btn-primary">${isEdit ? '💾 Güncelle' : '➕ Ekle'}</button>
      </div>
    </form>`;
  openModal(title, html);
}

async function saveTedarikci(id = null) {
  const body = {
    firma_adi: document.getElementById('form-tedarikci-firma').value.trim(),
    yetkili: document.getElementById('form-tedarikci-yetkili').value.trim(),
    telefon: document.getElementById('form-tedarikci-telefon').value.trim(),
    eposta: document.getElementById('form-tedarikci-eposta').value.trim(),
    adres: document.getElementById('form-tedarikci-adres').value.trim()
  };
  if (!body.firma_adi) { showToast('Firma adı gerekli', 'error'); return; }

  try {
    if (id) {
      await apiCall(`/tedarikcilar/${id}`, 'PUT', body);
      showToast('Tedarikçi güncellendi');
    } else {
      await apiCall('/tedarikcilar', 'POST', body);
      showToast('Tedarikçi eklendi');
    }
    closeModal();
    loadTedarikcilar();
  } catch (err) {
    showToast(err.message || 'İşlem başarısız', 'error');
  }
}

async function deleteTedarikci(id) {
  if (!confirm('Bu tedarikçiyi silmek istediğinize emin misiniz?')) return;
  try {
    await apiCall(`/tedarikcilar/${id}`, 'DELETE');
    showToast('Tedarikçi silindi');
    loadTedarikcilar();
  } catch (err) {
    showToast(err.message || 'Silme işlemi başarısız', 'error');
  }
}

// ============================================================
//  SİPARİŞLER
// ============================================================

async function loadSiparisler() {
  showLoading('siparisler-table-body');
  closeSiparisDetay();
  try {
    const [data, musteriData, personelData] = await Promise.all([
      apiCall('/siparisler'),
      apiCall('/musteriler').catch(() => []),
      apiCall('/personel').catch(() => [])
    ]);

    const siparisler = Array.isArray(data) ? data : (data.data || []);
    musterilerCache = Array.isArray(musteriData) ? musteriData : (musteriData.data || []);
    personelCache = Array.isArray(personelData) ? personelData : (personelData.data || []);

    renderSiparisler(siparisler);
  } catch (err) {
    showEmpty('siparisler-table-body', 'Veriler yüklenemedi', 7);
    showToast('Siparişler yüklenemedi', 'error');
  }
}

function renderSiparisler(list) {
  const tbody = document.getElementById('siparisler-table-body');
  if (!list.length) {
    showEmpty('siparisler-table-body', 'Henüz sipariş eklenmemiş', 7);
    return;
  }

  const musteriMap = {};
  musterilerCache.forEach(m => { musteriMap[m.id] = `${m.ad ?? ''} ${m.soyad ?? ''}`.trim(); });
  const personelMap = {};
  personelCache.forEach(p => { personelMap[p.id] = `${p.ad ?? ''} ${p.soyad ?? ''}`.trim(); });

  tbody.innerHTML = list.map(s => {
    const musteriAdi = s.musteri_adi ?? s.musteriAdi ?? musteriMap[s.musteri_id ?? s.musteriId] ?? '-';
    const personelAdi = s.personel_adi ?? s.personelAdi ?? personelMap[s.personel_id ?? s.personelId] ?? '-';
    return `<tr>
      <td>${s.id}</td>
      <td><strong>${escapeHtml(musteriAdi)}</strong></td>
      <td>${escapeHtml(personelAdi)}</td>
      <td>${formatDate(s.siparis_tarihi ?? s.siparisTarihi ?? s.tarih ?? s.created_at)}</td>
      <td>${formatCurrency(s.toplam_tutar ?? s.toplamTutar ?? s.toplam ?? 0)}</td>
      <td>${getStatusBadge(s.durum ?? 'Beklemede')}</td>
      <td class="actions">
        <button class="btn btn-info btn-sm" onclick="showSiparisDetay(${s.id})">📋 Detay</button>
        <button class="btn btn-edit btn-sm" onclick='showSiparisForm(${JSON.stringify(s)})'>✏️</button>
        <button class="btn btn-delete btn-sm" onclick="deleteSiparis(${s.id})">🗑️</button>
      </td>
    </tr>`;
  }).join('');
}

function showSiparisForm(data = null) {
  const isEdit = data !== null;
  const title = isEdit ? 'Sipariş Düzenle' : 'Yeni Sipariş Oluştur';

  const musteriOptions = musterilerCache.map(m =>
    `<option value="${m.id}" ${isEdit && (data.musteri_id === m.id || data.musteriId === m.id) ? 'selected' : ''}>${escapeHtml(`${m.ad ?? ''} ${m.soyad ?? ''}`.trim())}</option>`
  ).join('');

  const personelOptions = personelCache.map(p =>
    `<option value="${p.id}" ${isEdit && (data.personel_id === p.id || data.personelId === p.id) ? 'selected' : ''}>${escapeHtml(`${p.ad ?? ''} ${p.soyad ?? ''}`.trim())}</option>`
  ).join('');

  const currentDurum = isEdit ? (data.durum ?? 'Beklemede') : 'Beklemede';
  const durumOptions = ['Beklemede', 'Hazirlaniyor', 'Kargoda', 'Teslim_Edildi', 'Iptal_Edildi'].map(d =>
    `<option value="${d}" ${currentDurum.toLowerCase().replace(/\s+/g, '_') === d.toLowerCase() ? 'selected' : ''}>${d.replace(/_/g, ' ')}</option>`
  ).join('');

  const html = `
    <form onsubmit="event.preventDefault(); saveSiparis(${isEdit ? data.id : 'null'})">
      <div class="form-group">
        <label>Müşteri</label>
        <select class="form-control" id="form-siparis-musteri" required>
          <option value="">Müşteri seçin...</option>
          ${musteriOptions}
        </select>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Personel</label>
          <select class="form-control" id="form-siparis-personel">
            <option value="">Personel seçin...</option>
            ${personelOptions}
          </select>
        </div>
        <div class="form-group">
          <label>Durum</label>
          <select class="form-control" id="form-siparis-durum">
            ${durumOptions}
          </select>
        </div>
      </div>
      ${isEdit ? '' : `
      <div class="form-group">
        <label>Toplam Tutar (₺)</label>
        <input type="number" step="0.01" min="0" class="form-control" id="form-siparis-toplam" placeholder="0.00">
      </div>`}
      <div class="form-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">İptal</button>
        <button type="submit" class="btn btn-primary">${isEdit ? '💾 Güncelle' : '➕ Oluştur'}</button>
      </div>
    </form>`;
  openModal(title, html);
}

async function saveSiparis(id = null) {
  const body = {
    musteri_id: parseInt(document.getElementById('form-siparis-musteri').value),
    personel_id: parseInt(document.getElementById('form-siparis-personel').value) || null,
    durum: document.getElementById('form-siparis-durum').value
  };
  if (!body.musteri_id) { showToast('Müşteri seçin', 'error'); return; }

  const toplamEl = document.getElementById('form-siparis-toplam');
  if (toplamEl) {
    body.toplam_tutar = parseFloat(toplamEl.value) || 0;
  }

  try {
    if (id) {
      await apiCall(`/siparisler/${id}`, 'PUT', body);
      showToast('Sipariş güncellendi');
    } else {
      await apiCall('/siparisler', 'POST', body);
      showToast('Sipariş oluşturuldu');
    }
    closeModal();
    loadSiparisler();
  } catch (err) {
    showToast(err.message || 'İşlem başarısız', 'error');
  }
}

async function deleteSiparis(id) {
  if (!confirm('Bu siparişi silmek istediğinize emin misiniz?')) return;
  try {
    await apiCall(`/siparisler/${id}`, 'DELETE');
    showToast('Sipariş silindi');
    loadSiparisler();
  } catch (err) {
    showToast(err.message || 'Silme işlemi başarısız', 'error');
  }
}

// ===== SİPARİŞ DETAY =====

async function showSiparisDetay(siparisId) {
  currentSiparisDetayId = siparisId;
  const panel = document.getElementById('siparis-detay-panel');
  panel.classList.remove('hidden');
  document.getElementById('detay-siparis-id').textContent = `#${siparisId}`;
  showLoading('siparis-detay-items-body');

  try {
    const [detay, urunData] = await Promise.all([
      apiCall(`/siparisler/${siparisId}/detay`),
      apiCall('/urunler').catch(() => [])
    ]);

    urunlerCache = Array.isArray(urunData) ? urunData : (urunData.data || []);

    // Show order meta info
    const items = Array.isArray(detay) ? detay : (detay.data ?? detay.detaylar ?? []);

    // Try to find the order in siparisler to show meta
    const metaEl = document.getElementById('detay-meta');
    metaEl.innerHTML = `
      <div class="detail-meta-item">
        <span>Sipariş No</span>
        <strong>#${siparisId}</strong>
      </div>
      <div class="detail-meta-item">
        <span>Kalem Sayısı</span>
        <strong>${items.length}</strong>
      </div>
      <div class="detail-meta-item">
        <span>Toplam Tutar</span>
        <strong class="text-gold">${formatCurrency(items.reduce((sum, i) => sum + (Number(i.toplam ?? i.ara_toplam ?? ((i.birim_fiyat ?? i.fiyat ?? 0) * (i.miktar ?? i.adet ?? 0))) || 0), 0))}</strong>
      </div>
    `;

    renderSiparisDetayItems(items);

    // Scroll to detail
    panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (err) {
    showEmpty('siparis-detay-items-body', 'Detaylar yüklenemedi', 5);
    showToast('Sipariş detayları yüklenemedi', 'error');
  }
}

function renderSiparisDetayItems(items) {
  const tbody = document.getElementById('siparis-detay-items-body');
  if (!items.length) {
    showEmpty('siparis-detay-items-body', 'Bu siparişte henüz kalem yok', 5);
    return;
  }

  tbody.innerHTML = items.map(item => {
    const fiyat = Number(item.birim_fiyat ?? item.fiyat ?? 0);
    const miktar = Number(item.miktar ?? item.adet ?? 0);
    const toplam = Number(item.toplam ?? item.ara_toplam ?? (fiyat * miktar));
    return `<tr>
      <td><strong>${escapeHtml(item.urun_adi ?? item.urunAdi ?? '-')}</strong></td>
      <td>${formatCurrency(fiyat)}</td>
      <td>${miktar}</td>
      <td class="text-gold fw-600">${formatCurrency(toplam)}</td>
      <td class="actions">
        <button class="btn btn-delete btn-sm" onclick="deleteSiparisDetayItem(${item.id})">🗑️ Kaldır</button>
      </td>
    </tr>`;
  }).join('');
}

function closeSiparisDetay() {
  document.getElementById('siparis-detay-panel').classList.add('hidden');
  currentSiparisDetayId = null;
}

function showSiparisDetayItemForm() {
  if (!currentSiparisDetayId) return;

  const urunOptions = urunlerCache.map(u =>
    `<option value="${u.id}" data-fiyat="${u.fiyat ?? u.birim_fiyat ?? 0}">${escapeHtml(u.urun_adi ?? u.urunAdi ?? u.ad ?? '')}</option>`
  ).join('');

  const html = `
    <form onsubmit="event.preventDefault(); saveSiparisDetayItem()">
      <div class="form-group">
        <label>Ürün</label>
        <select class="form-control" id="form-detay-urun" required onchange="autoFillPrice()">
          <option value="">Ürün seçin...</option>
          ${urunOptions}
        </select>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Adet</label>
          <input type="number" min="1" class="form-control" id="form-detay-miktar" value="1" required>
        </div>
        <div class="form-group">
          <label>Birim Fiyat (₺)</label>
          <input type="number" step="0.01" min="0" class="form-control" id="form-detay-fiyat" required placeholder="0.00">
        </div>
      </div>
      <div class="form-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">İptal</button>
        <button type="submit" class="btn btn-primary">➕ Ekle</button>
      </div>
    </form>`;
  openModal('Sipariş Kalemi Ekle', html);
}

function autoFillPrice() {
  const select = document.getElementById('form-detay-urun');
  const option = select.selectedOptions[0];
  if (option && option.dataset.fiyat) {
    document.getElementById('form-detay-fiyat').value = option.dataset.fiyat;
  }
}

async function saveSiparisDetayItem() {
  const body = {
    siparis_id: currentSiparisDetayId,
    urun_id: parseInt(document.getElementById('form-detay-urun').value),
    miktar: parseInt(document.getElementById('form-detay-miktar').value),
    birim_fiyat: parseFloat(document.getElementById('form-detay-fiyat').value)
  };
  if (!body.urun_id) { showToast('Ürün seçin', 'error'); return; }
  if (!body.miktar || body.miktar < 1) { showToast('Geçerli bir adet girin', 'error'); return; }

  try {
    await apiCall('/siparis-detay', 'POST', body);
    showToast('Kalem eklendi');
    closeModal();
    showSiparisDetay(currentSiparisDetayId);
  } catch (err) {
    showToast(err.message || 'Ekleme başarısız', 'error');
  }
}

async function deleteSiparisDetayItem(itemId) {
  if (!confirm('Bu kalemi silmek istediğinize emin misiniz?')) return;
  try {
    await apiCall(`/siparis-detay/${itemId}`, 'DELETE');
    showToast('Kalem silindi');
    if (currentSiparisDetayId) showSiparisDetay(currentSiparisDetayId);
  } catch (err) {
    showToast(err.message || 'Silme başarısız', 'error');
  }
}

// ============================================================
//  STOK YÖNETİMİ
// ============================================================

async function loadStok() {
  await Promise.all([
    loadStokDurumu(),
    loadStokHareketleri()
  ]);
}

function switchStokTab(tabId) {
  document.querySelectorAll('#page-stok .tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabId);
  });
  document.querySelectorAll('#page-stok .tab-content').forEach(tc => {
    tc.classList.toggle('active', tc.id === `tab-${tabId}`);
  });
}

async function loadStokDurumu() {
  showLoading('stok-durumu-table-body');
  try {
    const data = await apiCall('/stok-hareketleri/stok-durumu');
    const list = Array.isArray(data) ? data : (data.data || []);
    renderStokDurumu(list);
  } catch (err) {
    showEmpty('stok-durumu-table-body', 'Veriler yüklenemedi', 5);
  }
}

function renderStokDurumu(list) {
  const tbody = document.getElementById('stok-durumu-table-body');
  if (!list.length) {
    showEmpty('stok-durumu-table-body', 'Stok verisi bulunamadı', 5);
    return;
  }
  tbody.innerHTML = list.map(item => {
    const stok = Number(item.stok_miktari ?? item.stokMiktari ?? item.stok ?? 0);
    const minStok = Number(item.min_stok ?? item.minStok ?? item.minimum_stok ?? 0);
    const stokClass = stok <= minStok ? 'low-stock' : '';
    return `<tr>
      <td><strong>${escapeHtml(item.urun_adi ?? item.urunAdi ?? item.ad ?? '')}</strong></td>
      <td>${escapeHtml(item.kategori_adi ?? item.kategoriAdi ?? item.kategori ?? '-')}</td>
      <td class="${stokClass}">${stok}</td>
      <td>${minStok}</td>
      <td>${getStockStatusBadge(stok, minStok)}</td>
    </tr>`;
  }).join('');
}

async function loadStokHareketleri() {
  showLoading('stok-hareketleri-table-body');
  try {
    const [data, urunData, tedData] = await Promise.all([
      apiCall('/stok-hareketleri'),
      apiCall('/urunler').catch(() => []),
      apiCall('/tedarikcilar').catch(() => [])
    ]);

    urunlerCache = Array.isArray(urunData) ? urunData : (urunData.data || []);
    tedarikcilarCache = Array.isArray(tedData) ? tedData : (tedData.data || []);

    const list = Array.isArray(data) ? data : (data.data || []);
    renderStokHareketleri(list);
  } catch (err) {
    showEmpty('stok-hareketleri-table-body', 'Veriler yüklenemedi', 7);
  }
}

function renderStokHareketleri(list) {
  const tbody = document.getElementById('stok-hareketleri-table-body');
  if (!list.length) {
    showEmpty('stok-hareketleri-table-body', 'Henüz stok hareketi yok', 7);
    return;
  }

  const urunMap = {};
  urunlerCache.forEach(u => { urunMap[u.id] = u.urun_adi ?? u.urunAdi ?? u.ad ?? ''; });
  const tedMap = {};
  tedarikcilarCache.forEach(t => { tedMap[t.id] = t.firma_adi ?? t.firmaAdi ?? t.ad ?? ''; });

  tbody.innerHTML = list.map(h => {
    const urunAdi = h.urun_adi ?? h.urunAdi ?? urunMap[h.urun_id ?? h.urunId] ?? '-';
    const tedAdi = h.tedarikci_adi ?? h.tedarikciAdi ?? tedMap[h.tedarikci_id ?? h.tedarikciId] ?? '-';
    const tur = (h.hareket_tipi ?? h.hareketTipi ?? h.tur ?? h.tip ?? 'giris').toLowerCase();
    return `<tr>
      <td>${h.id}</td>
      <td><strong>${escapeHtml(urunAdi)}</strong></td>
      <td><span class="badge badge-${tur === 'giris' || tur === 'giriş' ? 'giris' : 'cikis'}">${tur === 'giris' || tur === 'giriş' ? '📥 Giriş' : '📤 Çıkış'}</span></td>
      <td>${h.miktar ?? h.adet ?? 0}</td>
      <td>${escapeHtml(tedAdi)}</td>
      <td>${formatDate(h.tarih ?? h.hareket_tarihi ?? h.created_at)}</td>
      <td class="actions">
        <button class="btn btn-delete btn-sm" onclick="deleteStokHareketi(${h.id})">🗑️ Sil</button>
      </td>
    </tr>`;
  }).join('');
}

function showStokHareketiForm() {
  const urunOptions = urunlerCache.map(u =>
    `<option value="${u.id}">${escapeHtml(u.urun_adi ?? u.urunAdi ?? u.ad ?? '')}</option>`
  ).join('');

  const tedOptions = tedarikcilarCache.map(t =>
    `<option value="${t.id}">${escapeHtml(t.firma_adi ?? t.firmaAdi ?? t.ad ?? '')}</option>`
  ).join('');

  const html = `
    <form onsubmit="event.preventDefault(); saveStokHareketi()">
      <div class="form-group">
        <label>Ürün</label>
        <select class="form-control" id="form-stok-urun" required>
          <option value="">Ürün seçin...</option>
          ${urunOptions}
        </select>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Hareket Tipi</label>
          <select class="form-control" id="form-stok-tip" required>
            <option value="giris">📥 Giriş</option>
            <option value="cikis">📤 Çıkış</option>
          </select>
        </div>
        <div class="form-group">
          <label>Miktar</label>
          <input type="number" min="1" class="form-control" id="form-stok-miktar" required placeholder="0">
        </div>
      </div>
      <div class="form-group">
        <label>Tedarikçi</label>
        <select class="form-control" id="form-stok-tedarikci">
          <option value="">Tedarikçi seçin (opsiyonel)...</option>
          ${tedOptions}
        </select>
      </div>
      <div class="form-group">
        <label>Açıklama</label>
        <textarea class="form-control" id="form-stok-aciklama" placeholder="Hareket açıklaması..."></textarea>
      </div>
      <div class="form-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">İptal</button>
        <button type="submit" class="btn btn-primary">➕ Kaydet</button>
      </div>
    </form>`;
  openModal('Yeni Stok Hareketi', html);
}

async function saveStokHareketi() {
  const body = {
    urun_id: parseInt(document.getElementById('form-stok-urun').value),
    hareket_tipi: document.getElementById('form-stok-tip').value,
    miktar: parseInt(document.getElementById('form-stok-miktar').value),
    tedarikci_id: parseInt(document.getElementById('form-stok-tedarikci').value) || null,
    aciklama: document.getElementById('form-stok-aciklama').value.trim()
  };
  if (!body.urun_id) { showToast('Ürün seçin', 'error'); return; }
  if (!body.miktar || body.miktar < 1) { showToast('Geçerli bir miktar girin', 'error'); return; }

  try {
    await apiCall('/stok-hareketleri', 'POST', body);
    showToast('Stok hareketi kaydedildi');
    closeModal();
    loadStok();
  } catch (err) {
    showToast(err.message || 'Kayıt başarısız', 'error');
  }
}

async function deleteStokHareketi(id) {
  if (!confirm('Bu stok hareketini silmek istediğinize emin misiniz?')) return;
  try {
    await apiCall(`/stok-hareketleri/${id}`, 'DELETE');
    showToast('Stok hareketi silindi');
    loadStok();
  } catch (err) {
    showToast(err.message || 'Silme başarısız', 'error');
  }
}

// ============================================================
//  PRE-LOAD DROPDOWN DATA (for forms that need it)
// ============================================================

async function preloadDropdowns() {
  try {
    const [kats, urs, musts, pers, teds] = await Promise.all([
      apiCall('/kategoriler').catch(() => []),
      apiCall('/urunler').catch(() => []),
      apiCall('/musteriler').catch(() => []),
      apiCall('/personel').catch(() => []),
      apiCall('/tedarikcilar').catch(() => [])
    ]);
    kategorilerCache = Array.isArray(kats) ? kats : (kats.data || []);
    urunlerCache = Array.isArray(urs) ? urs : (urs.data || []);
    musterilerCache = Array.isArray(musts) ? musts : (musts.data || []);
    personelCache = Array.isArray(pers) ? pers : (pers.data || []);
    tedarikcilarCache = Array.isArray(teds) ? teds : (teds.data || []);
  } catch (e) {
    // Silently fail; dropdowns will be empty but still functional
  }
}

// ============================================================
//  INITIALIZATION
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
  setupNavigation();
  loadDashboard();
  preloadDropdowns();
});
