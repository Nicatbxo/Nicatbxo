# NOVA PARFUM PRO — V2

## Bu paketdə olanlar
- 404 ətirlik kataloq; masaüstündə 3 sütun, telefonda 2 sütun.
- Axtarış, kişi/qadın/uniseks filtrləri, səbət və kampaniya hesablanması.
- 4 mərhələli ətir seçici: kim üçün, ay/fəsil, qoxu tərzi, istifadə vaxtı.
- WhatsApp sifariş axını: 077 175 61 63.
- Tərəfdaş qeydiyyatı: ad + şifrə; yeni hesab `pending` olur.
- Admin panelində tərəfdaş üçün birdəfəlik təsdiq kodu yaratmaq; tərəfdaş həmin kodu daxil etdikdən sonra kabinet açılır.
- Təsdiqlənmiş sifarişə görə ətir başına 2 AZN komissiya qaydası (mövcud demo admin sifariş idarəetməsi).
- Minimum 10 AZN çıxarış sorğusu.
- Admin panelində bu brauzerin demo sessiya sayı.

## Açmaq və GitHub Pages-ə yerləşdirmək
1. ZIP-i telefonda çıxart.
2. GitHub-da repozitoriyanı aç.
3. `index.html`, `styles.css`, `app.js`, `enhancements.js`, `data` qovluğu və digər faylları repozitoriyanın əsas qovluğuna yüklə.
4. GitHub repo → Settings → Pages → Deploy from a branch → `main` → `/(root)` → Save.
5. Bir neçə dəqiqə sonra GitHub Pages linkini aç.

## Admin paneli
Mövcud demo admin açarı `app.js` faylının əvvəlindədir. Bu açar yalnız ilkin prototip üçündür. Real sayta yerləşdirməzdən əvvəl onu dəyişmək belə təhlükəsizlik yaratmır, çünki brauzer JavaScript faylı hər kəs tərəfindən oxuna bilər.

## Tərəfdaş təsdiqi (demo)
1. İstifadəçi ad və şifrə ilə qeydiyyatdan keçir.
2. Hesab gözləmə statusunda qalır və WhatsApp-la adminə müraciət edir.
3. Admin panelində “Tərəfdaş hesablarının təsdiqi” bölməsindən həmin hesaba kod yaradır.
4. Admin kodu tərəfdaşa WhatsApp-la göndərir.
5. Tərəfdaş eyni ad/şifrə ilə daxil olub kodu yazır.
6. Kod qəbul ediləndən sonra kabinet aktiv olur.

## ÇOX VACİB — bu hələ serverli istehsal sistemi deyil
Bu GitHub Pages versiyası brauzer prototipidir. Tərəfdaş hesabları, şifrələrin hash-ləri, sifarişlər və admin məlumatları istifadəçinin brauzerində saxlanır. Başqa cihazlardan ortaq görünmür. Demo statistika bütün sayta daxil olanları yox, yalnız həmin brauzerin sessiyalarını sayır. Tərəfdaş təsdiq kodu mexanizmi də real serverdə yox, brauzerdə işləyir. Admin açarı da frontend faylında olduğu üçün gizli deyil.

Həqiqi peşəkar sistem üçün Supabase/Firebase kimi backend, server tərəfli autentifikasiya, rol yoxlaması, birdəfəlik kodun serverdə hash-lə saxlanması, serverdə sifariş/komissiya hesablanması və real analitika lazımdır. `SUPABASE_SCHEMA.sql` cədvəllərin başlanğıc sxemidir; tam təhlükəsiz qaydalar və server funksiyaları qoşulmadan real müştəri məlumatları və pul balansları üçün istifadə edilməməlidir. Supabase layihəsi yaratmaq və API açarlarını təhlükəsiz qoşmaq istifadəçi hesabı tələb edir; bu əməliyyatı sənin hesabına daxil olmadan mən tamamlaya bilmərəm.

## Kataloq qeydi
Ətir adları əvvəl təqdim etdiyin siyahıdan götürülüb. Təchizatçı siyahısında olmayan qoxu notları, qalıcılıq və şleyf uydurulmayıb.
