-- ============================================================
-- GS STORE - GALATASARAY FAN MAĞAZASI VERİTABANI
-- Dosya: 01_create_database.sql
-- Açıklama: Veritabanı ve tüm tabloların oluşturulması
-- Tarih: 2026-05-31
-- ============================================================

-- Mevcut veritabanını sil ve yeniden oluştur
DROP DATABASE IF EXISTS gsstore;
CREATE DATABASE gsstore
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_general_ci;

USE gsstore;

-- ============================================================
-- TABLO 1: Kategoriler
-- Ürün kategorilerini tutar (Formalar, Aksesuar vb.)
-- ============================================================
CREATE TABLE Kategoriler (
    KategoriID   INT           AUTO_INCREMENT,
    KategoriAdi  VARCHAR(100)  NOT NULL UNIQUE,
    Aciklama     TEXT          NULL,
    PRIMARY KEY (KategoriID)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_general_ci
  COMMENT = 'Ürün kategorileri tablosu';

-- ============================================================
-- TABLO 2: Urunler
-- Mağazada satılan tüm ürünlerin bilgilerini tutar
-- ============================================================
CREATE TABLE Urunler (
    UrunID        INT            AUTO_INCREMENT,
    UrunAdi       VARCHAR(200)   NOT NULL,
    KategoriID    INT            NOT NULL,
    Fiyat         DECIMAL(10,2)  NOT NULL,
    Beden         VARCHAR(20)    NULL,
    Renk          VARCHAR(50)    NULL,
    Aciklama      TEXT           NULL,
    GorselURL     VARCHAR(500)   NULL,
    AktifMi       BOOLEAN        NOT NULL DEFAULT TRUE,
    EklenmeTarihi DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (UrunID),
    CONSTRAINT fk_urunler_kategori
        FOREIGN KEY (KategoriID) REFERENCES Kategoriler(KategoriID)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,
    CONSTRAINT chk_urunler_fiyat
        CHECK (Fiyat > 0)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_general_ci
  COMMENT = 'Ürünler tablosu';

-- ============================================================
-- TABLO 3: Musteriler
-- Mağaza müşterilerinin bilgilerini tutar
-- ============================================================
CREATE TABLE Musteriler (
    MusteriID   INT           AUTO_INCREMENT,
    Ad          VARCHAR(50)   NOT NULL,
    Soyad       VARCHAR(50)   NOT NULL,
    Email       VARCHAR(100)  NULL UNIQUE,
    Telefon     VARCHAR(20)   NULL,
    Adres       TEXT          NULL,
    KayitTarihi DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (MusteriID)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_general_ci
  COMMENT = 'Müşteriler tablosu';

-- ============================================================
-- TABLO 4: Personel
-- Mağaza çalışanlarının bilgilerini tutar
-- ============================================================
CREATE TABLE Personel (
    PersonelID       INT           AUTO_INCREMENT,
    Ad               VARCHAR(50)   NOT NULL,
    Soyad            VARCHAR(50)   NOT NULL,
    Email            VARCHAR(100)  NULL UNIQUE,
    Telefon          VARCHAR(20)   NULL,
    Pozisyon         VARCHAR(50)   NOT NULL,
    Maas             DECIMAL(10,2) NULL,
    IseBaslamaTarihi DATE          NOT NULL,
    AktifMi          BOOLEAN       NOT NULL DEFAULT TRUE,
    PRIMARY KEY (PersonelID),
    CONSTRAINT chk_personel_maas
        CHECK (Maas >= 0)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_general_ci
  COMMENT = 'Personel tablosu';

-- ============================================================
-- TABLO 5: Tedarikcilar
-- Ürün tedarikçilerinin bilgilerini tutar
-- ============================================================
CREATE TABLE Tedarikcilar (
    TedarikciID  INT           AUTO_INCREMENT,
    TedarikciAdi VARCHAR(200)  NOT NULL,
    YetkiliKisi  VARCHAR(100)  NULL,
    Telefon      VARCHAR(20)   NULL,
    Email        VARCHAR(100)  NULL,
    Adres        TEXT          NULL,
    PRIMARY KEY (TedarikciID)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_general_ci
  COMMENT = 'Tedarikçiler tablosu';

-- ============================================================
-- TABLO 6: Siparisler
-- Müşteri siparişlerinin ana bilgilerini tutar
-- ============================================================
CREATE TABLE Siparisler (
    SiparisID    INT            AUTO_INCREMENT,
    MusteriID    INT            NOT NULL,
    PersonelID   INT            NOT NULL,
    SiparisTarihi DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ToplamTutar  DECIMAL(12,2)  NOT NULL DEFAULT 0,
    Durum        VARCHAR(30)    NOT NULL DEFAULT 'Beklemede',
    PRIMARY KEY (SiparisID),
    CONSTRAINT fk_siparisler_musteri
        FOREIGN KEY (MusteriID) REFERENCES Musteriler(MusteriID)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,
    CONSTRAINT fk_siparisler_personel
        FOREIGN KEY (PersonelID) REFERENCES Personel(PersonelID)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,
    CONSTRAINT chk_siparisler_durum
        CHECK (Durum IN ('Beklemede', 'Hazirlaniyor', 'Kargoda', 'TeslimEdildi', 'IptalEdildi'))
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_general_ci
  COMMENT = 'Siparişler tablosu';

-- ============================================================
-- TABLO 7: SiparisDetay
-- Her siparişin ürün detaylarını tutar (sipariş kalemleri)
-- ============================================================
CREATE TABLE SiparisDetay (
    DetayID     INT            AUTO_INCREMENT,
    SiparisID   INT            NOT NULL,
    UrunID      INT            NOT NULL,
    Miktar      INT            NOT NULL,
    BirimFiyat  DECIMAL(10,2)  NOT NULL,
    ToplamFiyat DECIMAL(12,2)  NOT NULL,
    PRIMARY KEY (DetayID),
    CONSTRAINT fk_siparisdetay_siparis
        FOREIGN KEY (SiparisID) REFERENCES Siparisler(SiparisID)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    CONSTRAINT fk_siparisdetay_urun
        FOREIGN KEY (UrunID) REFERENCES Urunler(UrunID)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,
    CONSTRAINT chk_siparisdetay_miktar
        CHECK (Miktar > 0)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_general_ci
  COMMENT = 'Sipariş detayları tablosu';

-- ============================================================
-- TABLO 8: StokHareketleri
-- Ürün stok giriş/çıkış/iade hareketlerini tutar
-- ============================================================
CREATE TABLE StokHareketleri (
    HareketID     INT          AUTO_INCREMENT,
    UrunID        INT          NOT NULL,
    TedarikciID   INT          NULL,
    HareketTipi   VARCHAR(20)  NOT NULL,
    Miktar        INT          NOT NULL,
    HareketTarihi DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Aciklama      TEXT         NULL,
    PRIMARY KEY (HareketID),
    CONSTRAINT fk_stok_urun
        FOREIGN KEY (UrunID) REFERENCES Urunler(UrunID)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,
    CONSTRAINT fk_stok_tedarikci
        FOREIGN KEY (TedarikciID) REFERENCES Tedarikcilar(TedarikciID)
        ON UPDATE CASCADE
        ON DELETE SET NULL,
    CONSTRAINT chk_stok_hareket_tipi
        CHECK (HareketTipi IN ('Giris', 'Cikis', 'Iade')),
    CONSTRAINT chk_stok_miktar
        CHECK (Miktar > 0)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_general_ci
  COMMENT = 'Stok hareketleri tablosu';

-- ============================================================
-- İNDEKSLER
-- Sık kullanılan sorgular için performans indeksleri
-- ============================================================

-- Ürünler tablosu indeksleri
CREATE INDEX idx_urunler_kategori ON Urunler(KategoriID);
CREATE INDEX idx_urunler_aktif ON Urunler(AktifMi);

-- Siparişler tablosu indeksleri
CREATE INDEX idx_siparisler_musteri ON Siparisler(MusteriID);
CREATE INDEX idx_siparisler_personel ON Siparisler(PersonelID);
CREATE INDEX idx_siparisler_durum ON Siparisler(Durum);
CREATE INDEX idx_siparisler_tarih ON Siparisler(SiparisTarihi);

-- SiparisDetay tablosu indeksleri
CREATE INDEX idx_siparisdetay_siparis ON SiparisDetay(SiparisID);
CREATE INDEX idx_siparisdetay_urun ON SiparisDetay(UrunID);

-- StokHareketleri tablosu indeksleri
CREATE INDEX idx_stok_urun ON StokHareketleri(UrunID);
CREATE INDEX idx_stok_tedarikci ON StokHareketleri(TedarikciID);
CREATE INDEX idx_stok_hareket_tipi ON StokHareketleri(HareketTipi);

-- ============================================================
-- Veritabanı ve tüm tablolar başarıyla oluşturuldu!
-- ============================================================
SELECT 'GS Store veritabanı ve tablolar başarıyla oluşturuldu!' AS Mesaj;
