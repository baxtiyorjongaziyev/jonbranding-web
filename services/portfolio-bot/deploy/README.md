# Portfolio-bot — Oracle/GCE VM'ga bepul deploy

Railway ($5/oy) o'rniga mavjud always-on VM (masalan, Oracle Cloud Free Tier —
umrbod bepul) ustida ishga tushirish. Xarajat: $0.

## 1-qadam: VM'ga kiring va skriptni ishga tushiring

```bash
ssh oracle-oisha   # yoki sizning VM ulanish buyrug'ingiz
curl -fsSL https://raw.githubusercontent.com/baxtiyorjongaziyev/jonbranding-web/main/services/portfolio-bot/deploy/setup.sh -o setup.sh
chmod +x setup.sh
./setup.sh
```

Birinchi ishga tushirishda skript repo'ni clone qiladi, bog'liqliklarni
o'rnatadi, build qiladi va `.env` faylini `.env.example` dan yaratib, keyingi
qadam uchun to'xtaydi.

## 2-qadam: `.env` faylini to'ldiring

```bash
nano ~/jonbranding-web/services/portfolio-bot/.env
```

| Kalit | Qayerdan olinadi |
|---|---|
| `TG_API_ID`, `TG_API_HASH` | https://my.telegram.org → API development tools (bepul) |
| `TG_SESSION` | 3-qadamda generatsiya qilinadi (bo'sh qoldiring) |
| `TG_CHANNEL_IDS` | Kuzatiladigan kanal, masalan `@JonBranding` |
| `GEMINI_API_KEY` | https://aistudio.google.com/app/apikey (bepul) |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | Google Cloud Console → IAM → Service Accounts → yangi key (JSON) → shu VM'ga yuklab, yo'lini yozing (masalan `/home/ubuntu/service-account.json`). Drive API'ni **Enable** qilishni unutmang, va queue papkani shu service account emailiga (`...@...iam.gserviceaccount.com`) "Viewer" sifatida ulashing |
| `SANITY_PROJECT_ID` | `h6ymmj0v` (loyihada allaqachon shu) |
| `SANITY_DATASET` | `production` |
| `SANITY_TOKEN` | sanity.io/manage → loyiha → API → Tokens → Add API token → **Editor** huquqi |
| `APIFY_API_KEY` | Instagram uchun majburiy: https://console.apify.com — bo'sh bo'lsa Instagram sync aniq xato beradi, mock portfolio yaratmaydi |
| `DRIVE_PARENT_FOLDER_ID` | **Majburiy.** Har bir loyiha uchun rasm subfolder'lari shu papka ichida bo'lishi kerak. Telegram postidan olingan loyiha/mijoz nomi shu subfolder'lar nomi bilan solishtirilib qidiriladi (link shart emas) — subfolder nomini loyiha nomiga imkon qadar yaqin qiling |
| `TG_NOTIFY_CHAT_ID` | Natija xabarlari yuboriladigan Telegram chat ID (o'zingizga yozib qo'yish uchun) |

## 3-qadam: Telegram sessiyasini generatsiya qiling (bir martalik, interaktiv)

```bash
cd ~/jonbranding-web/services/portfolio-bot
npm run auth
```

Telefon raqamingiz va SMS kod so'raladi. Oxirida chiqqan `TG_SESSION`
qatorini nusxalab, `.env` faylidagi `TG_SESSION=` ga qo'ying.

## 4-qadam: Xizmatni ishga tushiring

```bash
cd ~/jonbranding-web/services/portfolio-bot/deploy
./setup.sh
```

Bu safar `.env` mavjud bo'lgani uchun skript to'g'ridan-to'g'ri systemd
xizmatini o'rnatib, ishga tushiradi.

## Holatni tekshirish

```bash
sudo systemctl status portfolio-bot
journalctl -u portfolio-bot -f          # jonli loglar
```

## Yangilash (kod o'zgarganda)

```bash
cd ~/jonbranding-web/services/portfolio-bot/deploy
./setup.sh
```

Skript qayta ishga tushirilganda avtomatik `git pull` qiladi, qayta build
qiladi va xizmatni qayta ishga tushiradi. `.env` va Telegram sessiyasi
saqlanib qoladi.

## Qanday ishlaydi

- **Telegram** — `@JonBranding` kanaliga oddiy matn bilan post tashlansa
  (Drive linki shart emas), bot darhol o'qiydi:
  1. Gemini postdan loyiha/mijoz nomini ajratadi (tezkor chaqiruv).
  2. `DRIVE_PARENT_FOLDER_ID` ichidagi subfolder'lar orasidan shu nomga
     eng mos kelganini so'z-ustma-ustlik bo'yicha qidiradi.
  3. Topilgan papkadagi rasmlarni yuklab, Gemini'ga matn + barcha rasmlarni
     birga beradi — u to'liq case matnini, SEO meta-data'ni (sarlavha,
     tavsif, kalit so'zlar) va rasmlar ichidan eng mos **cover**'ni hamda
     qolganlarining ko'rsatilish tartibini bitta chaqiruvda aniqlaydi.
- **Instagram / Google Drive** — har soatda (`INTERVAL_MINUTES=60`, `.env`da
  o'zgartirish mumkin) tekshiriladi, xuddi shu tarzda cover/tartib va SEO
  meta-data bilan.
- Instagram postida Drive papka topilmasa, `REQUIRE_DRIVE_LINK=false` bo'lganda
  postdagi rasmlar bevosita yuklab olinadi va caption asosida Sanity portfolio
  yaratiladi. `REQUIRE_DRIVE_LINK=true` bo'lsa faqat Drive'da mos papkasi bor
  postlar chiqadi.
- Har ikkala holatda ham natija Sanity'ga case sifatida **to'g'ridan-to'g'ri
  publish** qilinadi (qo'lda tasdiqlash shart emas) → saytda 60 soniya
  ichida chiqadi.

**Muhim:** qidiruv nom bo'yicha ishlagani uchun Drive'dagi subfolder nomi
loyiha yoki mijoz nomiga imkon qadar yaqin bo'lishi kerak (masalan
"Fidda by Sevara" posti uchun `Fidda_Sevara` yoki `Fidda by Sevara` nomli
papka mos keladi, lekin butunlay bog'liqsiz nom — masalan sana yoki
raqam — topilmaydi).

## Kunlik keys sync (Telegram → sayt + LinkedIn/blog qoralamalari)

**Asosiy joy — GitHub Actions (24/7 bulutda, kompyuter yoqiq bo'lishi shart emas):**
`.github/workflows/case-sync.yml` har kuni **10:00 (Toshkent)** da ishlaydi. Actions →
"Daily case sync" → *Run workflow* orqali qo'lda ham (standart: dry-run) ishga tushiriladi.
Cloudflare Workers emas, chunki Telegram userbot (gramjs/MTProto) xom TCP ulanish talab qiladi.

GitHub → Settings → Secrets and variables → Actions ga egasi qo'yadigan secret'lar
(qiymatlar repoga va chatga yozilmaydi):

| Secret | Izoh |
|---|---|
| `TG_API_ID`, `TG_API_HASH` | my.telegram.org |
| `TG_SESSION` | `npm run auth` natijasi (yoki Oisha `USERBOT_SESSION_STRING`, kanal o'qiy olsa) |
| `TG_NOTIFY_CHAT_ID` | qoralamalar yuboriladigan chat |
| `CLAUDE_CODE_OAUTH_TOKEN` | **Asosiy LLM.** Kompyuteringizda `claude setup-token` buyrug'i (Claude obunasi bilan) chiqargan token. Bo'lsa — keys tahlili, cover tanlash, SEO va LinkedIn draft Claude orqali |
| `GEMINI_API_KEY` | Zaxira LLM — faqat `CLAUDE_CODE_OAUTH_TOKEN` yo'q bo'lsa ishlatiladi |
| `SANITY_TOKEN` | Editor huquqli token |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | **Oisha'dagi bilan bir xil**: service-account JSON'ning o'zi (fayl yo'li emas). Oisha ham shu nomli env'dan faylni tiklaydi (`src/entrypoint/daemon_tasks.py`). Portfolio papkasi shu service account emailiga "Viewer" qilib ulashilgan bo'lishi shart |
| `DRIVE_PARENT_FOLDER_ID` | `JonBranding/Portfolio` papkasining Drive ID'si (URL'dagi `folders/<ID>`) |

Secret'lar qo'yilmaguncha workflow xatosiz o'tkazib yuboriladi (notice). Holat fayli
`actions/cache` da saqlanadi, hisobot — run artifact'ida (30 kun).

VM varianti (`setup.sh`) ham saqlangan: u qo'shimcha ravishda `portfolio-bot-daily.timer`
o'rnatadi. **Ikkalasini birga yoqmang** — bittasini tanlang (dublikat bo'lmaydi, lekin
qoralamalar ikki marta kelishi mumkin).

Har ikkala joyda `dist/daily.js` bir marta ishlaydi:

1. `TG_CHANNEL_IDS` dagi birinchi kanalning oxirgi `DAILY_LIMIT` (40) xabarini o'qiydi,
   albomlarni bitta postga birlashtiradi.
2. Keys postlarini ajratadi (`src/case-filter.ts`: xizmat reklamasi, aksiya, qisqa
   postlar o'tkaziladi; yakuniy qarorni Gemini `isPortfolioCase` qiladi).
3. **Dublikat bo'lmaydi** — uch qatlam:
   - holat fayli `state/daily-state.json` (kanal:post ID; `failed` keyingi kuni qayta uriniladi);
   - post matnidan hisoblangan Sanity `_id` (`portfolioDocId`, webhook bilan bir xil);
   - saytdagi mavjud keyslar mijoz nomi bo'yicha (`matchExistingCase`: "RASH MILK" ~ "Rashmilk",
     "Zayyan (sobiq Bekmarket)" → ikkalasi ham). Saytda bor keys qayta chiqmaydi, qoralama ham yuborilmaydi.
4. Yangi keys uchun mavjud pipeline ishlaydi: rasmlar **Drive papkasidan** (nom bo'yicha),
   topilmasa **Telegram albomidan**; LLM (Claude — `CLAUDE_CODE_OAUTH_TOKEN` bo'lsa, aks holda Gemini) cover/tartib/SEO; Sanity'ga publish.
5. `TG_NOTIFY_CHAT_ID` ga ikki xabar keladi:
   - **LinkedIn draft (EN)** — faqat post faktlari, kontaktlarsiz. Egasi tekshirib,
     Jon Branding Agency sahifasiga (page id `106096719`) o'zi joylaydi.
   - **Blog misoli (UZ)** — qaysi maqolaga (`src/posts/uz/...`) qo'shish tavsiyasi bilan.
6. Hisobot: `state/reports/YYYY-MM-DD.md`.

### Nega LinkedIn'ga avtomatik joylanmaydi

Kompaniya sahifasiga API orqali post qilish uchun LinkedIn **Community Management API**
kerak (`w_organization_social` scope). U faqat LinkedIn tasdiqlagan ilovaga beriladi
(Developer portal → Products → Community Management API → ariza, tasdiq bir necha hafta).
Tasdiq kelguncha job faqat qoralama yuboradi. Muqobil: Postiz (o'z serverida, LinkedIn Page
ulanadi) — ulansa, `drafts.ts` dagi matnni Postiz API'ga "draft" sifatida yuborish qo'shiladi.
Ikkala holatda ham **joylashdan oldin egasi tasdiqlaydi**.

### Qo'lda sinash (hech narsa yozmaydi)

```bash
cd ~/jonbranding-web/services/portfolio-bot
npm run build
DRY_RUN=1 node dist/daily.js                  # Telegram'dan o'qiydi, Sanity/TG'ga yozmaydi
node dist/daily.js --dry-run --fixture f.json  # sessiyasiz: saqlangan xabarlar JSON'i
npm test                                       # filtr/dedup/holat testlari
sudo systemctl start portfolio-bot-daily       # hozir bir marta jonli ishga tushirish
```

`.env` ixtiyoriy kalitlari: `DAILY_LIMIT`, `DAILY_STATE_FILE`, `DAILY_REPORT_DIR`, `SITE_URL`.

### Claude (LLM) — VM'da

GitHub Actions workflow Claude Code CLI'ni o'zi o'rnatadi. VM'da (`setup.sh`) `CLAUDE_CODE_OAUTH_TOKEN` qo'ysangiz,
CLI'ni alohida o'rnating: `npm install -g @anthropic-ai/claude-code` (systemd xizmati ko'radigan `PATH`da bo'lsin).
CLI topilmasa yoki xato bersa va `GEMINI_API_KEY` bo'lsa — avtomatik Gemini'ga o'tiladi.
Claude'ga faqat rasm papkasini o'qish ruxsati va minimal env beriladi (Sanity/Telegram sirlari uzatilmaydi).
