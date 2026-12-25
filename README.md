# Artivo

Satış, pazarlama ve reklam performansını tek ekranda gösteren Türkçe panel arayüzü.

> Bu bir arayüz demosudur. Tüm rakamlar ve kampanyalar örnektir. Reklam hesaplarına bağlanmaz, girilen veriler sayfa yenilenince silinir.

![Genel Bakış ekranı](docs/genel-bakis.png)

## Ekranlar

- **Genel Bakış:** gelir, harcama, reklam getirisi, yeni müşteriler ve dönem seçilebilir grafik
- **Kampanyalar:** arama, taslak oluşturma, CSV olarak dışa aktarma
- **Satış Hunisi:** erişimden satın almaya kadar dönüşüm oranları
- **Reklam Kanalları:** Meta, Google Ads, TikTok ve e-posta karşılaştırması
- **Yaratıcılar:** reklam içeriklerini görüntüleme, ekleme ve düzenleme

## Ekran görüntüleri

| Kampanyalar | Satış Hunisi |
|---|---|
| ![Kampanyalar ekranı](docs/kampanyalar.png) | ![Satış Hunisi ekranı](docs/satis-hunisi.png) |

| Reklam Kanalları | Yaratıcılar |
|---|---|
| ![Reklam Kanalları ekranı](docs/reklam-kanallari.png) | ![Yaratıcılar ekranı](docs/yaraticilar.png) |

**Mobil**

<img src="docs/mobil.png" alt="Mobil görünüm" width="300">

## Çalıştırma

Node.js 20.19 veya üstü gerekir.

```bash
npm install
npm run dev
```

Yayın sürümü için `npm run build` çalıştırın. Çıktı `dist/` klasörüne yazılır ve herhangi bir statik sunucuda barındırılabilir.

## Teknolojiler

React 19, TypeScript, Vite, Tailwind CSS 4, Recharts, Lucide
