USE gsstore;

INSERT INTO Urunler (UrunAdi, KategoriID, Fiyat, Beden, Renk, Aciklama, GorselURL) VALUES
('Mauro Icardi 9 Numaralı İç Saha Forması', 1, 1499.90, 'L', 'Sarı Kırmızı', 'Icardi imzalı özel tasarım 2024 sezon forması.', 'icardi-forma.jpg'),
('Fernando Muslera 1 Numaralı Kaleci Forması', 1, 1299.90, 'XL', 'Yeşil', 'Kaptan Muslera nın efsanevi kaleci forması.', 'muslera-forma.jpg'),
('Metin Oktay Parçalı Efsane Forma', 1, 999.90, 'M', 'Parçalı', 'Taçsız Kral Metin Oktay ın anısına özel üretilmiş nostaljik forma.', 'metin-oktay.jpg'),
('Galatasaray 100. Yıl Özel Forma', 1, 1905.00, 'L', 'Altın Sarısı', 'Kulübümüzün 100. yılına özel sınırlı sayıda üretim forma.', '100yil-forma.jpg'),
('Aslan Logolu Siyah T-Shirt', 2, 450.00, 'M', 'Siyah', 'Günlük kullanıma uygun, aslan logolu pamuklu t-shirt.', 'siyah-tshirt.jpg'),
('Sarı Kırmızı Parçalı Şal', 3, 250.00, 'Standart', 'Sarı Kırmızı', 'Soğuk havalarda içinizi ısıtacak şık taraftar şalı.', 'parcali-sal.jpg'),
('Aslan Figürlü Anahtarlık', 4, 75.00, 'Standart', 'Metalik', 'Paslanmaz çelikten üretilmiş aslan logolu anahtarlık.', 'aslan-anahtarlik.jpg'),
('Galatasaray Bebek Zıbın Seti', 5, 350.00, '0-6 Ay', 'Sarı Kırmızı', 'Minik aslanlar için %100 pamuklu zıbın seti.', 'bebek-zibin.jpg'),
('Galatasaray Lisanslı Futbol Topu', 4, 600.00, '5', 'Sarı Kırmızı', 'Nijerya dikişli, yüksek kaliteli antrenman topu.', 'futbol-topu.jpg'),
('Ali Sami Yen Stadı Maketi', 6, 850.00, 'Standart', 'Renkli', 'Efsane Ali Sami Yen stadyumunun 3D maketi.', 'stad-maket.jpg'),
('Şampiyonluk Hatıra Kupa Bardak', 6, 120.00, 'Standart', 'Beyaz', '23. Şampiyonluk anısına özel kupa bardak.', 'kupa-bardak.jpg');

-- Stok Hareketlerini otomatik ekle
INSERT INTO StokHareketleri (UrunID, HareketTipi, Miktar, Aciklama)
SELECT UrunID, 'Giris', 100, 'Yeni ürün stok girişi'
FROM Urunler
WHERE UrunAdi LIKE '%Mauro Icardi%'
   OR UrunAdi LIKE '%Muslera%'
   OR UrunAdi LIKE '%Metin Oktay%'
   OR UrunAdi LIKE '%100. Yıl%'
   OR UrunAdi LIKE '%Aslan Logolu%'
   OR UrunAdi LIKE '%Parçalı Şal%'
   OR UrunAdi LIKE '%Figürlü Anahtarlık%'
   OR UrunAdi LIKE '%Bebek Zıbın%'
   OR UrunAdi LIKE '%Futbol Topu%'
   OR UrunAdi LIKE '%Ali Sami Yen%'
   OR UrunAdi LIKE '%Hatıra Kupa%';
