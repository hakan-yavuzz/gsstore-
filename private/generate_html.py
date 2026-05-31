import os
import sys

def create_html_report(project_dir):
    print("HTML Rapor oluşturma işlemi başlatıldı...")
    
    html_template = """<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>GS Store Proje Raporu - Hakan Yavuz</title>
    <style>
        :root {
            --gs-red: #C8102E;
            --gs-gold: #FDB813;
            --dark-bg: #0f0f1a;
            --card-bg: #1a1a2e;
            --text-color: #f1f1f1;
            --text-muted: #a0a0b0;
        }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: var(--dark-bg);
            color: var(--text-color);
            line-height: 1.6;
            margin: 0;
            padding: 0;
        }
        .container {
            max-width: 1000px;
            margin: 0 auto;
            padding: 40px 20px;
        }
        .cover {
            text-align: center;
            padding: 100px 0;
            border-bottom: 2px solid var(--gs-red);
            margin-bottom: 60px;
        }
        .logo {
            font-size: 2rem;
            color: var(--gs-gold);
            margin-bottom: 20px;
            font-weight: bold;
        }
        h1 {
            color: var(--gs-red);
            font-size: 2.5rem;
            margin-bottom: 10px;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        .subtitle {
            font-size: 1.2rem;
            color: var(--gs-gold);
            margin-bottom: 60px;
            font-weight: 500;
        }
        .student-info {
            background-color: var(--card-bg);
            border-left: 4px solid var(--gs-red);
            display: inline-block;
            padding: 20px 40px;
            border-radius: 4px;
            text-align: left;
            margin-bottom: 60px;
        }
        .student-info h3 {
            margin: 0 0 10px 0;
            color: var(--gs-gold);
        }
        .student-info p {
            margin: 5px 0;
            font-size: 1.1rem;
        }
        .date {
            color: var(--text-muted);
            font-size: 0.9rem;
        }
        h2 {
            color: var(--gs-gold);
            border-bottom: 1px solid rgba(253, 184, 19, 0.2);
            padding-bottom: 10px;
            margin-top: 50px;
            font-size: 1.8rem;
        }
        h3 {
            color: var(--gs-red);
            margin-top: 30px;
        }
        p, li {
            color: #d1d1d1;
        }
        ul {
            padding-left: 20px;
        }
        li {
            margin-bottom: 10px;
        }
        .badge {
            background-color: var(--gs-red);
            color: white;
            padding: 2px 8px;
            border-radius: 4px;
            font-size: 0.85rem;
            font-weight: bold;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
            background-color: var(--card-bg);
            border-radius: 4px;
            overflow: hidden;
        }
        th, td {
            padding: 12px 15px;
            text-align: left;
            border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }
        th {
            background-color: var(--gs-red);
            color: white;
            font-weight: bold;
        }
        tr:hover {
            background-color: rgba(255, 255, 255, 0.02);
        }
        pre {
            background-color: #08080f;
            border: 1px solid rgba(200, 16, 46, 0.3);
            border-left: 4px solid var(--gs-red);
            padding: 15px;
            border-radius: 4px;
            overflow-x: auto;
            font-family: 'Consolas', 'Courier New', Courier, monospace;
            font-size: 0.9rem;
            color: #e0e0e0;
        }
        .ss-placeholder {
            border: 2px dashed var(--gs-gold);
            background-color: rgba(253, 184, 19, 0.05);
            padding: 40px;
            text-align: center;
            border-radius: 4px;
            margin: 20px 0;
            color: var(--gs-gold);
            font-weight: bold;
        }
        .back-to-top {
            position: fixed;
            bottom: 20px;
            right: 20px;
            background-color: var(--gs-red);
            color: white;
            padding: 10px 15px;
            border-radius: 4px;
            text-decoration: none;
            font-weight: bold;
            font-size: 0.9rem;
            border: 1px solid var(--gs-gold);
        }
    </style>
</head>
<body>
    <div class="container">
        
        <!-- KAPAK -->
        <div class="cover">
            <div class="logo">🦁 GALATASARAY SPOR KULÜBÜ 🦁</div>
            <h1>GS Store Taraftar Mağazası</h1>
            <div class="subtitle">Satış ve Stok Otomasyonu Veritabanı Proje Raporu</div>
            
            <div class="student-info">
                <h3>Öğrenci Bilgileri</h3>
                <p><strong>Ad Soyad:</strong> Hakan Yavuz</p>
                <p><strong>Öğrenci Numarası:</strong> 23010708050</p>
                <p><strong>Ders:</strong> BTS304 - Veritabanı Yönetim Sistemleri-II</p>
            </div>
            
            <div class="date">Haziran 2026</div>
        </div>

        <!-- ADIM 1 -->
        <section id="adim1">
            <h2>Adım 1: Proje Senaryosu</h2>
            <p><strong>GS Store</strong>, Galatasaray Spor Kulübü'nün resmi taraftar ürünleri mağazası zinciridir. Mağazada lisanslı futbol formaları, eşofmanlar, antrenman ürünleri, atkı, bere, şapka, kupa, anahtarlık gibi aksesuarlar ile çocuk ve ev-yaşam ürünleri satılmaktadır. Bu proje kapsamında geliştirilen otomasyon sistemi, bir GS Store şubesinin veya genel merkez depolarının ürün yönetimini, kategorizasyonunu, stok giriş-çıkış işlemlerini, tedarikçi yönetimini, müşteri siparişlerini ve satışları yöneten personel operasyonlarını otomatize etmek amacıyla tasarlanmıştır.</p>
            <p>Sistemin ana işleyiş senaryosu şu şekildedir:</p>
            <ul>
                <li><strong>Müşteriler:</strong> Sistem üzerinde kayıtlıdır. Ad, soyad, e-posta, telefon ve adres bilgileri tutulur.</li>
                <li><strong>Ürünler ve Kategoriler:</strong> Tüm ürünler kategorilendirilmiş olup fiyat, beden, renk gibi varyasyonlarla saklanır.</li>
                <li><strong>Tedarikçiler ve Stok Hareketleri:</strong> Tedarikçilerden gelen mallar stok girişi olarak kaydedilir. Sipariş oluşturulduğunda stoklar otomatik düşer.</li>
                <li><strong>Personeller:</strong> Satışları onaylayan ve mağazada çalışan kişileri temsil eder.</li>
                <li><strong>Siparişler:</strong> Sipariş detayı girildiğinde otomatik çalışan tetikleyicilerle (trigger) stoklar güncellenir ve toplam sipariş tutarları hesaplanır.</li>
            </ul>
        </section>

        <!-- ADIM 2 -->
        <section id="adim2">
            <h2>Adım 2: Varlık İlişki (ER) Diyagramı ve İlişkiler</h2>
            
            <h3>2.1. Varlıklar ve Nitelikleri</h3>
            <table>
                <thead>
                    <tr>
                        <th>Varlık Adı</th>
                        <th>Birincil Anahtar (PK)</th>
                        <th>Nitelikler ve Kısıtlar</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><strong>Kategoriler</strong></td>
                        <td>KategoriID</td>
                        <td>KategoriID (PK), KategoriAdi (Unique, Not Null), Aciklama</td>
                    </tr>
                    <tr>
                        <td><strong>Urunler</strong></td>
                        <td>UrunID</td>
                        <td>UrunID (PK), UrunAdi, KategoriID (FK), Fiyat, Beden, Renk, Aciklama, GorselURL, AktifMi, EklenmeTarihi</td>
                    </tr>
                    <tr>
                        <td><strong>Musteriler</strong></td>
                        <td>MusteriID</td>
                        <td>MusteriID (PK), Ad, Soyad, Email (Unique), Telefon, Adres, KayitTarihi</td>
                    </tr>
                    <tr>
                        <td><strong>Personel</strong></td>
                        <td>PersonelID</td>
                        <td>PersonelID (PK), Ad, Soyad, Email (Unique), Telefon, Pozisyon, Maas, IseBaslamaTarihi, AktifMi</td>
                    </tr>
                    <tr>
                        <td><strong>Tedarikcilar</strong></td>
                        <td>TedarikciID</td>
                        <td>TedarikciID (PK), TedarikciAdi, YetkiliKisi, Telefon, Email, Adres</td>
                    </tr>
                    <tr>
                        <td><strong>Siparisler</strong></td>
                        <td>SiparisID</td>
                        <td>SiparisID (PK), MusteriID (FK), PersonelID (FK), SiparisTarihi, ToplamTutar, Durum</td>
                    </tr>
                    <tr>
                        <td><strong>SiparisDetay</strong></td>
                        <td>DetayID</td>
                        <td>DetayID (PK), SiparisID (FK), UrunID (FK), Miktar, BirimFiyat, ToplamFiyat</td>
                    </tr>
                    <tr>
                        <td><strong>StokHareketleri</strong></td>
                        <td>HareketID</td>
                        <td>HareketID (PK), UrunID (FK), TedarikciID (FK), HareketTipi, Miktar, HareketTarihi, Aciklama</td>
                    </tr>
                </tbody>
            </table>

            <h3>2.2. İlişkiler ve Kardinaliteler</h3>
            <table>
                <thead>
                    <tr>
                        <th>İlişkili Tablolar</th>
                        <th>İlişki Tipi</th>
                        <th>Açıklama</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>Kategoriler &rarr; Urunler</td>
                        <td>1:N</td>
                        <td>Bir kategoride çok sayıda ürün bulunabilir.</td>
                    </tr>
                    <tr>
                        <td>Musteriler &rarr; Siparisler</td>
                        <td>1:N</td>
                        <td>Bir müşteri birden fazla sipariş verebilir.</td>
                    </tr>
                    <tr>
                        <td>Personel &rarr; Siparisler</td>
                        <td>1:N</td>
                        <td>Bir personel birden fazla siparişi yönetebilir.</td>
                    </tr>
                    <tr>
                        <td>Siparisler &rarr; SiparisDetay</td>
                        <td>1:N (Cascade)</td>
                        <td>Bir sipariş silindiğinde detay satırları otomatik silinir.</td>
                    </tr>
                    <tr>
                        <td>Urunler &rarr; SiparisDetay</td>
                        <td>1:N</td>
                        <td>Bir ürün birden çok siparişte satılabilir.</td>
                    </tr>
                    <tr>
                        <td>Urunler &rarr; StokHareketleri</td>
                        <td>1:N</td>
                        <td>Bir ürünün birden çok stok girdisi/çıktısı olabilir.</td>
                    </tr>
                </tbody>
            </table>

            <h3>2.3. ER Diyagramı Görseli</h3>
            <div class="ss-placeholder">
                [LÜTFEN BURAYA VERİTABANININ ER DİYAGRAMI EKRAN GÖRÜNTÜSÜNÜ EKLEYİNİZ]<br>
                (MySQL Workbench EER Diagram görüntüsü)
            </div>
        </section>

        <!-- ADIM 3 -->
        <section id="adim3">
            <h2>Adım 3: Fiziksel Tasarım ve SQL Kodları</h2>
            
            <h3>3.1. Tablo Oluşturma Scripti (01_create_database.sql)</h3>
            <pre><code>{sql_01}</code></pre>

            <h3>3.2. Stored Procedure'ler (02_stored_procedures.sql)</h3>
            <pre><code>{sql_02}</code></pre>

            <h3>3.3. Kullanıcı Tanımlı Fonksiyonlar (03_functions.sql)</h3>
            <pre><code>{sql_03}</code></pre>

            <h3>3.4. Tetikleyiciler - Triggers (04_triggers.sql)</h3>
            <pre><code>{sql_04}</code></pre>

            <h3>3.5. Örnek Veri Seti (05_sample_data.sql)</h3>
            <pre><code>{sql_05}</code></pre>
        </section>

        <!-- ADIM 4 -->
        <section id="adim4">
            <h2>Adım 4: Uygulama Geliştirme ve Mimari</h2>
            <h3>4.1. N-Katmanlı Mimari Açıklaması</h3>
            <p>Uygulamamız 3-Katmanlı Mimari (3-Tier/N-Tier) standartlarına sadık kalınarak kodlanmıştır:</p>
            <ul>
                <li><strong>Presentation Layer:</strong> public/ klasöründe yer alan HTML, CSS ve vanilla JS.</li>
                <li><strong>Business Layer:</strong> Express API routes (server/routes/). Gelen parametreleri doğrular ve DAL'a yönlendirir.</li>
                <li><strong>Data Access Layer (DAL):</strong> server/dal/ klasöründeki JS dosyaları. <strong>Proje kuralı gereğince DAL içinde SADECE "CALL sp_xxx()" stored procedure çağrıları yapılmıştır.</strong> Doğrudan sql SELECT/INSERT kodları bulunmaz.</li>
            </ul>

            <h3>4.2. Express Sunucu Başlangıç Kodu (server/server.js)</h3>
            <pre><code>{server_js}</code></pre>
        </section>

        <!-- ADIM 5 -->
        <section id="adim5">
            <h2>Adım 5: Uygulama Kurulumu ve Ekran Görüntüleri Kılavuzu</h2>
            <h3>5.1. Kurulum ve Çalıştırma Adımları</h3>
            <ol>
                <li>Veritabanını database/ altındaki SQL scriptleriyle MySQL'de ayağa kaldırın.</li>
                <li>Proje ana dizininde <code>npm install</code> komutuyla paketleri kurun.</li>
                <li><code>npm run dev</code> yazarak sunucuyu başlatın (port 3000).</li>
                <li>Tarayıcıda <code>http://localhost:3000</code> adresine gidin.</li>
            </ol>

            <h3>5.2. Ekran Görüntüsü Alanları</h3>
            <div class="ss-placeholder">Dashboard Sayfası Ekran Görüntüsü Alanı</div>
            <div class="ss-placeholder">Ürün Yönetimi Sayfası Ekran Görüntüsü Alanı</div>
            <div class="ss-placeholder">Sipariş Yönetimi Sayfası Ekran Görüntüsü Alanı</div>
            <div class="ss-placeholder">Stok Yönetimi Sayfası Ekran Görüntüsü Alanı</div>
        </section>

    </div>
    <a href="#" class="back-to-top">Yukarı Çık</a>
</body>
</html>"""

    # Read SQL files
    sql_contents = {}
    for filename, key in [
        ("01_create_database.sql", "sql_01"),
        ("02_stored_procedures.sql", "sql_02"),
        ("03_functions.sql", "sql_03"),
        ("04_triggers.sql", "sql_04"),
        ("05_sample_data.sql", "sql_05")
    ]:
        path = os.path.join(project_dir, 'database', filename)
        if os.path.exists(path):
            with open(path, 'r', encoding='utf-8') as f:
                sql_contents[key] = f.read().replace("<", "&lt;").replace(">", "&gt;")
        else:
            sql_contents[key] = f"-- HATA: {filename} dosyası bulunamadı."
            
    # Read server.js
    server_path = os.path.join(project_dir, 'server', 'server.js')
    if os.path.exists(server_path):
        with open(server_path, 'r', encoding='utf-8') as f:
            sql_contents["server_js"] = f.read().replace("<", "&lt;").replace(">", "&gt;")
    else:
        sql_contents["server_js"] = "// HATA: server.js bulunamadı."

    # Format HTML safely by replacing tags
    final_html = html_template
    for key, val in sql_contents.items():
        final_html = final_html.replace(f"{{{key}}}", val)
    
    # Save HTML Rapor
    output_path = os.path.join(project_dir, "rapor.html")
    with open(output_path, 'w', encoding='utf-8') as f:
        f.write(final_html)
    print(f"HTML Raporu başarıyla oluşturuldu: {output_path}")

if __name__ == "__main__":
    if len(sys.argv) > 1:
        path = sys.argv[1]
    else:
        path = os.getcwd()
    create_html_report(path)
