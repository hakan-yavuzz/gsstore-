-- ============================================================
-- GS STORE - GALATASARAY FAN MAĞAZASI VERİTABANI
-- Dosya: 05_sample_data.sql
-- Açıklama: Örnek (test) verilerin eklenmesi
-- Tarih: 2026-05-31
-- ============================================================

USE gsstore;

-- ************************************************************
-- 1. KATEGORİLER (6 satır)
-- Galatasaray mağazası ürün kategorileri
-- ************************************************************
INSERT INTO Kategoriler (KategoriAdi, Aciklama) VALUES
('Formalar',             'Galatasaray iç saha, deplasman ve üçüncü formalar'),
('Eşofman & Antrenman',  'Eşofman takımları, antrenman kıyafetleri ve spor giyim'),
('Atkı & Bere',          'Galatasaray atkıları, bereleri ve şapkalar'),
('Aksesuar',             'Anahtarlık, bardak, çanta ve diğer aksesuarlar'),
('Çocuk Ürünleri',       'Çocuklara özel forma setleri ve ürünler'),
('Ev & Yaşam',           'Yastık, havlu, kupa ve ev dekorasyon ürünleri');

-- ************************************************************
-- 2. ÜRÜNLER (18 satır)
-- Gerçekçi Galatasaray ürünleri, güncel fiyatlar
-- ************************************************************
INSERT INTO Urunler (UrunAdi, KategoriID, Fiyat, Beden, Renk, Aciklama, GorselURL) VALUES
-- Formalar (KategoriID = 1)
('2024-2025 İç Saha Forması',       1,  899.90, 'M',   'Sarı-Kırmızı',  'Galatasaray 2024-2025 sezonu resmi iç saha forması', '/images/forma_ic_saha.jpg'),
('2024-2025 İç Saha Forması',       1,  899.90, 'L',   'Sarı-Kırmızı',  'Galatasaray 2024-2025 sezonu resmi iç saha forması', '/images/forma_ic_saha.jpg'),
('2024-2025 Deplasman Forması',     1, 1049.90, 'M',   'Turuncu',        'Galatasaray 2024-2025 sezonu deplasman forması',      '/images/forma_deplasman.jpg'),
('2024-2025 Üçüncü Forma',         1, 1099.90, 'L',   'Siyah',          'Galatasaray 2024-2025 sezonu üçüncü forma',           '/images/forma_ucuncu.jpg'),
('2024-2025 Kaleci Forması',        1,  949.90, 'L',   'Yeşil',          'Galatasaray 2024-2025 sezonu kaleci forması',          '/images/forma_kaleci.jpg'),

-- Eşofman & Antrenman (KategoriID = 2)
('Antrenman T-Shirt',               2,  449.90, 'M',   'Sarı',           'Galatasaray resmi antrenman tişörtü',                 '/images/antrenman_tshirt.jpg'),
('Eşofman Takımı',                  2, 1299.90, 'L',   'Siyah-Sarı',     'Galatasaray resmi eşofman takımı',                    '/images/esofman_takim.jpg'),
('Yağmurluk',                       2,  699.90, 'XL',  'Siyah',          'Galatasaray rüzgarlık / yağmurluk',                   '/images/yagmurluk.jpg'),

-- Atkı & Bere (KategoriID = 3)
('Galatasaray Atkısı',              3,  149.90, NULL,  'Sarı-Kırmızı',  'Galatasaray taraftar atkısı, örgü',                   '/images/atki.jpg'),
('Galatasaray Beresi',              3,  129.90, NULL,  'Sarı-Kırmızı',  'Galatasaray kışlık bere',                             '/images/bere.jpg'),
('Galatasaray Şapka',               3,   99.90, NULL,  'Sarı',           'Galatasaray beyzbol şapkası',                         '/images/sapka.jpg'),

-- Aksesuar (KategoriID = 4)
('Galatasaray Bardak',              4,   69.90, NULL,  'Sarı-Kırmızı',  'Galatasaray logolu seramik kupa bardak',               '/images/bardak.jpg'),
('Galatasaray Anahtarlık',          4,   49.90, NULL,  'Sarı-Kırmızı',  'Galatasaray metal anahtarlık',                         '/images/anahtarlik.jpg'),
('Galatasaray Çanta',               4,  349.90, NULL,  'Siyah-Sarı',     'Galatasaray spor sırt çantası',                       '/images/canta.jpg'),

-- Çocuk Ürünleri (KategoriID = 5)
('Çocuk Forma Seti',                5,  699.90, '8-9', 'Sarı-Kırmızı',  'Galatasaray çocuk forma + şort seti',                 '/images/cocuk_forma.jpg'),
('Çocuk Eşofman Takımı',            5,  599.90, '10-11','Siyah-Sarı',    'Galatasaray çocuk eşofman takımı',                    '/images/cocuk_esofman.jpg'),

-- Ev & Yaşam (KategoriID = 6)
('Galatasaray Yastık',              6,  199.90, NULL,  'Sarı-Kırmızı',  'Galatasaray logolu dekoratif yastık',                  '/images/yastik.jpg'),
('Galatasaray Havlu',               6,  249.90, NULL,  'Sarı-Kırmızı',  'Galatasaray plaj / banyo havlusu',                     '/images/havlu.jpg');

-- ************************************************************
-- 3. MÜŞTERİLER (8 satır)
-- Türk isimleri ile gerçekçi müşteri verileri
-- ************************************************************
INSERT INTO Musteriler (Ad, Soyad, Email, Telefon, Adres) VALUES
('Ahmet',    'Yılmaz',    'ahmet.yilmaz@email.com',    '0532 111 2233', 'Beşiktaş, İstanbul'),
('Mehmet',   'Kaya',      'mehmet.kaya@email.com',      '0533 222 3344', 'Kadıköy, İstanbul'),
('Ayşe',     'Demir',     'ayse.demir@email.com',       '0534 333 4455', 'Şişli, İstanbul'),
('Fatma',    'Çelik',     'fatma.celik@email.com',      '0535 444 5566', 'Bakırköy, İstanbul'),
('Ali',      'Öztürk',    'ali.ozturk@email.com',       '0536 555 6677', 'Sarıyer, İstanbul'),
('Zeynep',   'Arslan',    'zeynep.arslan@email.com',    '0537 666 7788', 'Beyoğlu, İstanbul'),
('Hasan',    'Koç',       'hasan.koc@email.com',        '0538 777 8899', 'Mecidiyeköy, İstanbul'),
('Elif',     'Şahin',     'elif.sahin@email.com',       '0539 888 9900', 'Taksim, İstanbul');

-- ************************************************************
-- 4. PERSONEL (4 satır)
-- Mağaza çalışanları
-- ************************************************************
INSERT INTO Personel (Ad, Soyad, Email, Telefon, Pozisyon, Maas, IseBaslamaTarihi) VALUES
('Burak',    'Yıldırım',  'burak.yildirim@gsstore.com',  '0541 100 1001', 'Mağaza Müdürü',    45000.00, '2020-03-15'),
('Seda',     'Aydın',     'seda.aydin@gsstore.com',      '0542 200 2002', 'Satış Danışmanı',   28000.00, '2021-06-01'),
('Emre',     'Polat',     'emre.polat@gsstore.com',      '0543 300 3003', 'Kasiyer',           25000.00, '2022-01-10'),
('Deniz',    'Aksoy',     'deniz.aksoy@gsstore.com',     '0544 400 4004', 'Depocu',            26000.00, '2021-09-20');

-- ************************************************************
-- 5. TEDARİKÇİLER (4 satır)
-- Ürün tedarikçileri
-- ************************************************************
INSERT INTO Tedarikcilar (TedarikciAdi, YetkiliKisi, Telefon, Email, Adres) VALUES
('Nike Türkiye',           'John Smith',        '0212 555 0001', 'nike.turkey@nike.com',          'Maslak, Sarıyer, İstanbul'),
('Puma Türkiye',           'Markus Weber',      '0212 555 0002', 'puma.turkey@puma.com',          'Levent, Beşiktaş, İstanbul'),
('Anadolu Tekstil A.Ş.',  'Hüseyin Korkmaz',   '0212 555 0003', 'info@anadolutekstil.com.tr',    'Merter, Güngören, İstanbul'),
('Yıldız Promosyon Ltd.', 'Selma Ertürk',      '0212 555 0004', 'info@yildizpromosyon.com.tr',   'Bayrampaşa, İstanbul');

-- ************************************************************
-- 6. STOK HAREKETLERİ - İlk stok girişleri (Tüm ürünler)
-- Her ürün için başlangıç stok girişi (HareketTipi = 'Giris')
-- ************************************************************
INSERT INTO StokHareketleri (UrunID, TedarikciID, HareketTipi, Miktar, Aciklama) VALUES
-- Formalar - Nike tedarikçisinden (TedarikciID = 1)
(1,  1, 'Giris', 150, 'İç saha forması M beden - sezon başı stok girişi'),
(2,  1, 'Giris', 120, 'İç saha forması L beden - sezon başı stok girişi'),
(3,  1, 'Giris', 100, 'Deplasman forması - sezon başı stok girişi'),
(4,  1, 'Giris',  80, 'Üçüncü forma - sezon başı stok girişi'),
(5,  1, 'Giris',  60, 'Kaleci forması - sezon başı stok girişi'),

-- Eşofman & Antrenman - Puma tedarikçisinden (TedarikciID = 2)
(6,  2, 'Giris', 100, 'Antrenman tişört - sezon başı stok girişi'),
(7,  2, 'Giris',  80, 'Eşofman takımı - sezon başı stok girişi'),
(8,  2, 'Giris',  70, 'Yağmurluk - sezon başı stok girişi'),

-- Atkı & Bere - Anadolu Tekstil (TedarikciID = 3)
(9,  3, 'Giris', 200, 'Taraftar atkısı - sezon başı stok girişi'),
(10, 3, 'Giris', 150, 'Bere - sezon başı stok girişi'),
(11, 3, 'Giris', 120, 'Şapka - sezon başı stok girişi'),

-- Aksesuar - Yıldız Promosyon (TedarikciID = 4)
(12, 4, 'Giris', 200, 'Bardak - sezon başı stok girişi'),
(13, 4, 'Giris', 300, 'Anahtarlık - sezon başı stok girişi'),
(14, 4, 'Giris', 100, 'Çanta - sezon başı stok girişi'),

-- Çocuk Ürünleri - Nike (TedarikciID = 1)
(15, 1, 'Giris',  90, 'Çocuk forma seti - sezon başı stok girişi'),
(16, 2, 'Giris',  70, 'Çocuk eşofman - sezon başı stok girişi'),

-- Ev & Yaşam - Anadolu Tekstil (TedarikciID = 3)
(17, 3, 'Giris', 100, 'Yastık - sezon başı stok girişi'),
(18, 3, 'Giris',  80, 'Havlu - sezon başı stok girişi');

-- ************************************************************
-- 7. SİPARİŞLER (6 satır)
-- Farklı durumlarda örnek siparişler
-- ************************************************************
INSERT INTO Siparisler (MusteriID, PersonelID, SiparisTarihi, ToplamTutar, Durum) VALUES
(1, 2, '2026-05-01 10:30:00', 0, 'Beklemede'),
(2, 2, '2026-05-05 14:15:00', 0, 'Hazirlaniyor'),
(3, 3, '2026-05-10 11:00:00', 0, 'Kargoda'),
(4, 2, '2026-05-15 16:45:00', 0, 'TeslimEdildi'),
(5, 3, '2026-05-20 09:20:00', 0, 'TeslimEdildi'),
(6, 2, '2026-05-25 13:00:00', 0, 'IptalEdildi');

-- ************************************************************
-- 8. SİPARİŞ DETAYLARI
-- Her sipariş için 2-3 ürün
-- NOT: trg_SiparisDetay_AfterInsert tetikleyicisi otomatik olarak:
--   1. StokHareketleri tablosuna 'Cikis' kaydı ekleyecek
--   2. Siparisler.ToplamTutar alanını güncelleyecek
-- ************************************************************

-- Sipariş 1 (Ahmet Yılmaz - Beklemede): İç saha forması + Atkı
INSERT INTO SiparisDetay (SiparisID, UrunID, Miktar, BirimFiyat, ToplamFiyat) VALUES
(1, 1, 1,  899.90,  899.90),
(1, 9, 2,  149.90,  299.80);

-- Sipariş 2 (Mehmet Kaya - Hazırlanıyor): Deplasman forması + Çanta + Anahtarlık
INSERT INTO SiparisDetay (SiparisID, UrunID, Miktar, BirimFiyat, ToplamFiyat) VALUES
(2, 3, 1, 1049.90, 1049.90),
(2, 14, 1, 349.90,  349.90),
(2, 13, 2,  49.90,   99.80);

-- Sipariş 3 (Ayşe Demir - Kargoda): Çocuk forma seti + Çocuk eşofman
INSERT INTO SiparisDetay (SiparisID, UrunID, Miktar, BirimFiyat, ToplamFiyat) VALUES
(3, 15, 1, 699.90, 699.90),
(3, 16, 1, 599.90, 599.90);

-- Sipariş 4 (Fatma Çelik - Teslim Edildi): Eşofman takımı + Antrenman tişört + Bere
INSERT INTO SiparisDetay (SiparisID, UrunID, Miktar, BirimFiyat, ToplamFiyat) VALUES
(4, 7,  1, 1299.90, 1299.90),
(4, 6,  1,  449.90,  449.90),
(4, 10, 1,  129.90,  129.90);

-- Sipariş 5 (Ali Öztürk - Teslim Edildi): İç saha forması L + Yastık + Havlu
INSERT INTO SiparisDetay (SiparisID, UrunID, Miktar, BirimFiyat, ToplamFiyat) VALUES
(5, 2,  1, 899.90, 899.90),
(5, 17, 1, 199.90, 199.90),
(5, 18, 2, 249.90, 499.80);

-- Sipariş 6 (Zeynep Arslan - İptal Edildi): Bardak + Şapka
INSERT INTO SiparisDetay (SiparisID, UrunID, Miktar, BirimFiyat, ToplamFiyat) VALUES
(6, 12, 3,  69.90, 209.70),
(6, 11, 1,  99.90,  99.90);

-- ============================================================
-- Örnek veriler başarıyla eklendi!
-- ============================================================
SELECT 'Tüm örnek veriler başarıyla eklendi!' AS Mesaj;

-- Kontrol sorgusu: Stok durumunu göster
-- CALL sp_UrunStokDurumu();

-- Kontrol sorgusu: Dashboard istatistiklerini göster
-- CALL sp_DashboardIstatistik();
