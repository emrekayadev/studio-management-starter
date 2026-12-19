# Torun Akademi — Studio Management UI

Torun Akademi, büyüklerimize telefon kullanmayı öğreten bir kurs: WhatsApp, görüntülü arama, e-Devlet ve internette güvenlik. Bu React paneli kursun üyelerini, ders programını, oturum kayıtlarını, aidatlarını ve gelir raporunu yönetir.

**Projeye özgü kural:** Temel Telefon dersini almayan üye e-Devlet gibi ileri derslere kaydedilemez.

Yönergedeki “salon” bu projede **sınıf** olarak geçer; API adresleri (`/api/rooms/…`) başlangıç projesindeki gibi kaldı. BPR215 İnternet Programcılığı I ve Yazılım Mimarisi dersleri için **Emre Kaya** tarafından hazırlandı.

Panel veriyi yalnızca kendi [Studio Management API](https://github.com/emrekayadev/studio-management-api) projemden alır; Supabase'e doğrudan bağlanmaz.

## Çalıştırma

Gereken: Node.js 22.12 veya üzeri.

1. API'yi başlatın (API deposunun README'sine bakın) ve http://localhost:5050/swagger adresinin açıldığını görün.
2. Bu depoda:
   ```sh
   npm ci
   npm run dev
   ```
3. http://localhost:5173 adresini açın.

API başka bir adresteyse `.env.example` dosyasını `.env.local` adıyla kopyalayıp `VITE_API_URL` değerini değiştirin. Testler: `npm test`, üretim derlemesi: `npm run build`.

## Canlı yayın

Arayüz `gh-pages` dalından GitHub Pages'te yayınlanır: https://emrekayadev.github.io/studio-management-starter/

Yeni sürüm için `VITE_API_URL=https://torun-akademi-emrekaya-api.onrender.com npm run build` çalıştırılır ve `dist` içeriği `gh-pages` dalına gönderilir.

## Sayfalar ve adres parametreleri

| Adres | Sayfa | Parametre |
|---|---|---|
| `#home` | Herkese açık tanıtım sayfası | |
| `#login` | Personel girişi; hiç hesap yoksa ilk yönetici kurulumu | |
| `#panel` | Genel Bakış | |
| `#staff`, `#account` | Personel (yönetici), Hesabım | |
| `#sessions`, `#sessions/new`, `#sessions/7` | Program, yeni oturum formu, 7 numaralı oturumun katılımcıları | oturum no |
| `#members`, `#members/new` | Üyeler | |
| `#registrations/5` | 5 numaralı üyenin ders türleri ve oturum kayıtları | üye no |
| `#dues`, `#dues/5` | Aidat takibi, 5 numaralı üyenin aidatı | üye no |
| `#reports` | Haftalık ve aylık rapor | |
| `#rooms`, `#trainers`, `#lessons` | Sınıflar, Eğitmenler, Ders Türleri | |

Parametre `src/App.jsx` içinde adresten okunur ve sayfaya prop olarak verilir.

## Kod düzeni

- `src/pages/`: her ekran için bir dosya.
- `src/layouts/DashboardLayout.jsx`: menü, üst çubuk ve alt bilgiden oluşan ortak yerleşim.
- `src/components/`: tekrar kullanılan parçalar (`Sidebar`, `EditForm`, `ConfirmDialog`, `ScheduleTable`…).
- `src/services/`: API adresleri ve gönderilen veri. Sayfalar `fetch` çağırmaz; bunu bir test denetler.
- `src/hooks/useResource.js`: yükleniyor, hata ve yenileme durumları.
- `src/api.js`: ortak istek ve hata çevirisi.

Örnek akış, üye silme: `MembersPage` → `ConfirmDialog` → `deleteMember(id)` (`member.service.js`) → `request()` → `DELETE /api/members/deleteMember/{id}` → başarılıysa `members.reload()` listeyi API'den yeniden alır. İstek başarısızsa pencere açık kalır ve API'nin verdiği neden gösterilir.

## Hazır gelenler ve benim eklediklerim

**Başlangıç projesinden** ([goncakoprulu/studio-management-starter](https://github.com/goncakoprulu/studio-management-starter), `a98ad0d`): sayfa iskeleti ve `#` ile gezinme, `DashboardLayout`, `useResource`, `request`, üye ve oturum ekleme/düzenleme ekranları, üye ders türü ve dönem aidatı formları.

**Değiştirdiklerim**
- Arayüz Torun Akademi için yeniden tasarlandı: `src/styles.css` baştan yazıldı, telefonda tablolar karta dönüşüyor.
- `EditForm`: her alanın altında neden geçersiz olduğu yazıyor; geçersiz form API'ye gönderilmiyor.
- Sınıflar, Eğitmenler ve Ders Türleri yalnızca listeydi; ekleme, düzenleme ve silme eklendi.
- `request`: 204 yanıtı ve 409 nedeni destekleniyor.

**Eklediklerim**
- Ders ön koşulu: ders türünde seçilir, katılımcı ekranında açıklanır, uymayan kayıtta API'nin nedeni gösterilir.
- Herkese açık tanıtım sayfası: dersler ve yedi günlük program API'nin girişsiz ucundan gelir.
- Personel girişi ve iki yetki (`auth.jsx`): yönetici her şeyi, personel günlük işleri görür. Asıl denetim API'dedir. Giriş anahtarı yalnızca o sekmede tutulur; süresi dolunca (401) giriş ekranı açılır.
- Personel sayfası: çalışan ekleme, yetki, giriş kapatma, şifre yenileme, silme. Hesabım sayfasında şifre değiştirme.
- Büyük yazı düğmesi: bütün paneli büyütür ve tercihi hatırlar (`TextSizeButton`).
- Üye, oturum, sınıf, eğitmen, ders türü ve aidat silme; ortak `ConfirmDialog`.
- Oturum katılımcıları sayfası: üye kaydetme, yanlış kaydı kaldırma, kontenjan ve bekleme listesi.
- Haftalık oturum takvimi.
- Aidat takip ekranı: ekleme, ödendi/bekliyor, filtre, silme.
- Raporlar: tahsilat ve bekleyen ayrı, günlük grafik, tahmini eğitmen ücreti, Excel için CSV ve PDF/yazdırma.

Kart üzerindeki ışık efekti [React Bits](https://reactbits.dev) Spotlight Card bileşeninden uyarlandı. Geliştirme sırasında yapay zekâ (Claude) desteği alındı.
