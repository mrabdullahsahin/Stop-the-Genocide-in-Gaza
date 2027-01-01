# StopGenocideinGAZA

**Tek bir kumaş. Gazze'de öldürülen her insan için bir ilmek.**

[Siteyi aç](https://mrabdullahsahin.github.io/Stop-the-Genocide-in-Gaza/tr/) · [Zaman çizelgesi](https://mrabdullahsahin.github.io/Stop-the-Genocide-in-Gaza/tr/zaman-cizelgesi/) · [Hata bildir](https://github.com/mrabdullahsahin/Stop-the-Genocide-in-Gaza/issues/new?template=data-correction.yml) · [English](README.md)

Tatreez, Filistin'in nakışı. Burada her ilmek bir insan: kırmızılar çocuk, siyahlar yetişkin, yeşiller 14 Mayıs 1948'den önce doğanlar. Kumaşta gezin, kendi adını ara, o adı taşıyan kaç kişinin öldürüldüğünü gör. Listedeki herkesi adı, yaşı ve cinsiyetiyle tek bir sayfada okuyabilir, arayabilir ve süzebilirsin.

[Harekete geç](https://mrabdullahsahin.github.io/Stop-the-Genocide-in-Gaza/tr/act/) sayfası soykırımın ne demek olduğunu, boykotun bugüne kadarki etkisini kaynaklarıyla ve yapabileceğin altı şeyi anlatıyor.

## Çalıştır

Node 22.23.4 veya üstü, paylaşım görselleri için de Chrome gerekiyor.

```bash
npm install
npm run dev       # geliştirme
npm test          # tipler, içerik, derleme ve bağlantılar
npm run preview   # yayına gidecek hali
```

## Neyi nereden değiştiririm?

| Ne | Dosya |
| --- | --- |
| Bir sayı | `data/stats.json` |
| Zaman çizelgesindeki bir olay | `data/events.json` |
| Bir bölümün kaynakları | `data/sources.json` |
| Diğer bütün metinler | `src/i18n/tr.json` ve öteki diller |

Metinlere sayı yazılmaz, `{total}` gibi bir yer tutucu konur. Sayı `data/stats.json` içinde değişince sekiz dilde, paylaşım görsellerinde, gömülen parçalarda ve `llms.txt` içinde birlikte değişir.

Gazze'deki toplam ölü ve yaralı sayısıyla Batı Şeria sayıları her gün kendiliğinden güncellenir. Ateşkes sonrası ölümler, isim listesi, harita ve yıkım verileri elle güncellenir. Ayrıntısı: [docs/DATA.md](docs/DATA.md).

## Yayın

`dev` dalında çalışılır, `main` dalına birleşen her şey yayına çıkar. Kurulum, özel alan adı ve geri alma: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Katkı

Sayı düzeltmesi, daha iyi çeviri, yeni kaynak: [CONTRIBUTING.md](CONTRIBUTING.md). Önce [davranış kurallarını](CODE_OF_CONDUCT.md) oku.

## Lisans

Kod [MIT](LICENSE), `src/i18n` ve `data` içindeki metinler [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.tr). Sayılar ve isimler sitede adı geçen kaynaklara aittir.
