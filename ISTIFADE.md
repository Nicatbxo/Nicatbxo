# NOVA PARFUM — sayt paketi

## Fayllar
- `index.html` — müştəri saytı, səbət, sifariş forması, tərəfdaş kabineti və admin paneli.
- `styles.css` — qara/qızılı mobil uyğun dizayn.
- `app.js` — axtarış, filtrlər, səbət, kampaniya qiymətləri, WhatsApp sifarişi, tərəfdaş komissiyası və admin funksiyaları.
- `data/perfumes.json` — 404 adda kataloq məlumatları.

## Açmaq
1. ZIP-i çıxart.
2. `index.html` faylını brauzerdə aç. `file://` rejimində JSON `fetch` bloklana bilər; buna görə tətbiq daxilində 404 adda kataloq ehtiyat variantı var.
3. Tövsiyə edilən: qovluğu GitHub Pages, Netlify və ya başqa statik hostinqə yüklə.
4. WhatsApp nömrəsi `app.js` faylında `WHATSAPP` dəyişənindədir: `994771756163`.
5. Admin açarı `app.js` faylının əvvəlində `ADMIN_KEY` dəyişənindədir: `NOVA-ADMIN-2026`.

## Vacib — real istehsal istifadəsi
Bu paket işlək brauzer prototipidir. Sifarişlər, tərəfdaş balansları və admin məlumatları `localStorage`-da, yəni yalnız həmin cihaz/brauzerdə saxlanır. Başqa telefondan və ya admin cihazından görünməz; brauzer məlumatları silinsə itə bilər. Admin açarı JavaScript-də göründüyünə görə texniki bilən şəxs onu görə və admin yoxlamasını keçə bilər. Buna görə bu versiyanı real müştəri məlumatları və pul hesablaşmaları üçün təhlükəsiz, çoxistifadəçili sistem saymaq olmaz.

Real tam onlayn sistem üçün server tərəfli autentifikasiya, verilənlər bazası, sifariş API-si, admin rolları və komissiya əməliyyatlarının serverdə hesablanması lazımdır. Bu paketdə komissiya yalnız admin sifarişi “Təsdiqləndi” etdikdə həmin brauzerin tərəfdaş balansına yazılır. Ödənişlər avtomatik icra edilmir; tərəfdaş WhatsApp-la çıxarış sorğusu göndərir, admin isə ödənişi özü edir və paneldə təsdiqləyir.

## Kampaniya hesablanması
Səbət avtomatik olaraq mümkün qədər 10-luq paketləri 95 AZN, sonra 5-lik paketləri 50 AZN, qalan tək məhsulları 13 AZN hesablayır. Kampaniya bitdikdən sonra qiymətləri `app.js` içindəki `priceFor()` funksiyasından dəyişmək lazımdır.


## Kataloq qeydi
404 ətir adı əvvəl yüklənmiş Ekspress Parfum mal siyahısından daxil edilib. Qiymət başlanğıc olaraq 13 AZN (köhnə qiymət 16 AZN) qoyulub. Təchizatçı siyahısında olmayan qalıcılıq, şleyf və qoxu notları uydurulmayıb; həmin sahələr məhsul kartında sonradan doldurulmalıdır. Stok miqdarı məlum olmadığı üçün başlanğıc stok rəqəmi uydurulmayıb.
