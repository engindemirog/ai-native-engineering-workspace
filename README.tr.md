# ANEW ile başlarken: adım adım

> Bu sayfa [README.md](README.md) içindeki "Getting started, step by step" bölümünün Türkçesidir.
> İkisi farklı söylerse İngilizce olan geçerlidir. ANEW'in kendisi, yani dokümanlar, komutlar ve
> protokol alanları İngilizcedir. Projenizin hangi dilde konuşacağını ve hangi dilde
> belgeleneceğini `/bootstrap` size sorar.

Gerekenler: Node ≥ 20, git ve bir AI aracı (Claude Code, GitHub Copilot, Cursor veya Codex).
Windows'ta ayrıca [Git for Windows](https://git-scm.com/download/win) gerekir: CLI kendi bash'ini
oradan bulur ve PowerShell ile cmd'den de çalışır. Node yoksa `install.sh` kullanılır (README,
Quickstart).

Komutlar aşağıda `/ad` biçiminde yazıldı. Codex'te `/` yerine `$` yazılır (`$bootstrap`). `generic`
adaptörde istem elle yapıştırılır (`prompts/bootstrap.md`, …). Windows'ta Git Bash dışında projenin
scriptlerini CLI üzerinden çalıştırın: `./scripts/doctor` yerine `npx @anewdev/create-anew doctor`.

## Yeni bir proje (greenfield)

1. **Projeyi ANEW ile birlikte oluşturun:** `npx @anewdev/create-anew init proje-adim`. CLI hedef
   klasörü ve sürümü gösterir, bir kez onay ister. Sonra klasörü oluşturur, `git init` yapar ve
   ANEW'i ekler. (Zaten boş bir klasördeyseniz: `npx @anewdev/create-anew init`. Başka bir
   reponun içindeyseniz hedef o reponun en üst klasörü olur ve `git init` yapılmaz.)
2. **AI aracınızı bağlayın.** Yeni klasörde bir aracın izi olmadığı için CLI hangisini bağlayacağını
   sorar. `claude-code`, `github-copilot`, `cursor`, `codex` veya `generic` yazın. Atladıysanız
   proje klasöründe `npx @anewdev/create-anew init <araç>` komutunu çalıştırın.
3. **Ekleneni varsayılan dala commit edin:** önce `git add .`, sonra
   `git commit -m "chore: add ANEW"`. Windows'ta bundan önce CLI'ın yazdırdığı
   `git add --chmod=+x scripts/…` satırını çalıştırın, yoksa scriptler çalıştırılamaz hale gelir.
4. **AI aracında `/bootstrap` çalıştırın.** Önce iki dil sorar: biri konuşma, biri dokümanlar
   için. Sonra her konuyu tek tek sorar ve her soruya kendi önerisini ekler. Konular şunlardır:
   ürün ve amaç, alan terimleri, hassas alanlar, teknoloji yığını ve sürümleri, mimari ve modül
   sınırları, kurallar, test, güvenlik, git kuralları, küçük değişiklik politikası, onay biçimi
   (`auto` veya `human`) ve mod (`lite` veya `strict`). Cevaplara göre `docs/`, `AGENTS.md` ve
   `scripts/check.conf` dosyalarını doldurur ve bunları `chore/bootstrap` dalına commit eder.
   Henüz kod olmadığı için `check.conf` içindeki derleme ve test adımları yorum satırı olarak durur.
5. **Raporu onaylayın ve `chore/bootstrap` dalını merge edin.** Bunu bir PR ile ya da raporun
   önerdiği yolla yapabilirsiniz. Sonra `./scripts/doctor` çalıştırın. Walking skeleton gelene
   kadar "no steps" uyarısı vermesi normaldir.
6. **İlk iş: bootstrap'ın önerdiği walking skeleton.** Bu, derleme ve test zincirini kuran ve
   `check.conf` adımlarını devreye alan en küçük uçtan uca parçadır:
   `/new-feature "walking skeleton"` (lite) veya `/analyze "walking skeleton"` (strict).
7. **Bundan sonra** her iş şu yoldan geçer: spec → plan → uygulama → bağımsız inceleme →
   doğrulama → ship. `Approvals: auto` ayarında size her özellik için iki kez sorulur: spec onayı
   ve ship. Hassas bir alanda ya da Critical bir bulguda bulguların ayıklanması (triage) da size
   gelir.

## Var olan bir proje (brownfield)

1. **Temiz başlayın:** çalışmanızı commit ya da stash edin; böylece `git status` yalnızca ANEW'in
   eklediklerini gösterir. Sonra bir dal açın: `git switch -c chore/anew`.
2. **ANEW'i ekleyin:** reponun herhangi bir yerinden `npx @anewdev/create-anew init` çalıştırın.
   Hedef her zaman reponun en üst klasörüdür. CLI hedefi gösterir ve bir kez onay ister. Şunları
   ekler: `AGENTS.md`, `.anew-version`, `docs/`, `workflows/`, `prompts/`, `scripts/`, `adapters/`,
   `specs/` şablonları, `.gitattributes`, `.gitignore`, `.github/workflows/check.yml` ve bir PR
   şablonu. Projede `README.md` yoksa kısa bir tane de yazar. **Sizin hiçbir dosyanızın üzerine
   yazılmaz** ve hiçbir şey commit edilmez.
   - Zaten var olan bir dosya korunur. `AGENTS.md`, `.gitignore` ve `.gitattributes` için ANEW'in
     sürümü sizinkinin yanına `<ad>.anew` olarak konur; ikisini elle birleştirirsiniz.
   - AI aracınızı izinden tanır: `.claude/` veya `CLAUDE.md`; `.github/copilot-instructions.md` veya
     `.github/prompts/`; `.cursor/`; `.codex/` veya `.agents/`. Tek bir araç bulursa onu bağlamayı
     sorar. Birden fazla bulursa ya da hiç bulamazsa hangisini bağlayacağını sorar. Sonradan
     bağlamak için: `npx @anewdev/create-anew init <araç>`.
3. **Gözden geçirin, commit edin ve `chore/anew` dalını merge edin:** `*.anew` dosyalarını
   kendinizinkilerle birleştirip silin. Sonra commit edin (Windows'ta yazdırılan
   `git add --chmod=+x scripts/…` satırıyla birlikte) ve dalı her değişiklik gibi merge edin.
   - **CI:** Projede zaten `.github/workflows/check.yml` varsa sizinki korunur, ANEW'inki eklenmez.
     CI'nız başka bir dosyadaysa ya da başka bir platformdaysa, ANEW'in `check.yml` dosyası artık
     onun yanında çalışır. Ya birini seçin ya da kendi pipeline'ınızdan `./scripts/ci` çağırın
     (`docs/commands.md`, `scripts/ci`).
4. **`/bootstrap` çalıştırın.** Asıl uyarlama burada olur. Önce kodunuzu okur: teknoloji yığınını,
   derleme ve test araçlarını ve kurallarınızı bulur. Sıfırdan sormak yerine bunları size
   doğrulatır ("Java 21, Maven, JUnit 5 — doğru mu?"). Sonra koddan çıkarılamayanları sorar:
   ürün ve alan terimleri, **hassas alanlar** (ödeme, kimlik doğrulama gibi; buralardaki her düzeltme
   yeniden incelenir), modül sınırları, test, güvenlik, git ve küçük değişiklik kuralları, onay
   biçimi ve mod. `scripts/check.conf` dosyasına projenizin kendi derleme, test ve lint komutları
   yazılır; bundan sonra "bitti" demek bu komutların yeşil geçmesi demektir. Ekibinizin alıştığı
   derleme ayarlarında ve testlerin hızlı/yavaş diye bölünmesinde değişiklik yalnızca önerilir,
   dayatılmaz. Sonunda doctor, check ve kaynak sızıntısı testini (residue) çalıştırır ve sonucu
   `chore/bootstrap` dalına commit eder.
5. **Raporu onaylayın, `chore/bootstrap` dalını merge edin** ve `./scripts/doctor` çalıştırın.
6. **Var olan bir kod tabanında günlük iş:**
   - yeni bir yetenek: `/new-feature "…"` (lite) veya `/analyze "…"` (strict);
   - var olan bir davranış değişecekse: `/change "<istek> <iş kaydı>"`. İstek önce sınıflanır:
     küçük değişiklik, mini spec ya da hata. Mini spec, değişikliğin çevresinde **korunan
     davranışı** regresyon kriterleri olarak yazar;
   - bozuk bir davranış: `/fix-bug "…"`;
   - yalnızca yapı (refactor): `/refactor "…"`. Testi olmayan kod için önce mevcut davranışı
     sabitleyen **karakterizasyon testleri** yazılır.
7. **Eski kod için spec gerekmez:** ANEW bundan sonraki işleri yönetir. Bir değişikliğin dokunduğu
   davranış, o değişiklik yapılırken testle sabitlenir.

Daha sonra yeni bir ANEW sürümü çıktığında `npx @anewdev/create-anew@latest upgrade` çalıştırın;
güncelleme `chore/anew-<tag>` dalında yapılır. Ardından aracınızda `/upgrade <tag>` yazın; sizin
değiştirdiğiniz dosyalar bu adımda birleştirilir.
