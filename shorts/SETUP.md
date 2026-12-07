# Opsætning: Mac først, Google Cloud senere

Valgt opsætning: **Mac + manuel upload hver søndag** (del A, B1 og C). Del B2-B4 og D er valgfri udvidelser til senere.

Oprindelig anbefaling: **Mac i de første 30 videoer** (du godkender hvert manuskript og lærer, hvad der virker), og **Google Cloud-serveren bagefter**, når formatet er bevist og Google har godkendt dit API-projekt.

Samlet tid første gang: ca. 1,5 time. Derefter ca. 1 time om ugen.

---

## A. Mac (én gang, ~30 min)

**A1. Homebrew** (pakkeinstallatør). Åbn Terminal og kør:
```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```
Kør de 2 linjer, Homebrew selv skriver til sidst ("Next steps"), så `brew` findes i din terminal.

**A2. GitHub-adgang og repoet**
```bash
brew install gh
gh auth login                     # vælg GitHub.com → HTTPS → login i browser
mkdir -p ~/Projects && cd ~/Projects
gh repo clone nicklasmo95-spec/trendbot whatifwire
cd whatifwire
git checkout claude/ecstatic-wright-yxa8or    # eller main, når branchen er merget
```
Repoet hedder `whatifwire` lokalt, så det aldrig blandes sammen med mappen, hvor tradingbotten kører.

**A3. Installér pipelinen og test den**
```bash
bash shorts/deploy/setup_mac.sh
```
Scriptet installerer Python 3.12 og ffmpeg, laver et virtuelt miljø (`.venv`) og renderer eksempelvideoen med den rigtige neurale stemme. **Tjek:** åbn `shorts/output/what-happens-if-you-never-sleep.mp4`. Stemmen skal lyde menneskelig, og review-linjen skal sige `PUBLISH` eller `FIX`, ikke espeak-fejl.

**A4. Claude Code på Mac'en**
```bash
curl -fsSL https://claude.ai/install.sh | bash
cd ~/Projects/whatifwire && claude
```
Log ind med din Claude-konto. Skill og agent loades automatisk fra `.claude/` i repoet. Test: skriv `/faceless-shorts-generator what happens if you stop drinking water`.

---

## B. YouTube-kanal (én gang, ~15 min). B2-B4 er valgfrie og springes over ved manuel upload

**B1. Kanalen**
1. Opret kanalen som **brand-konto under din eksisterende Google-konto** (samme som dine andre kanaler): på computer gå til youtube.com/channel_switcher → *Opret en kanal* → navn **What If Wire**. Lav ikke en ny Gmail.
2. YouTube Studio → *Tilpasning* → *Grundlæggende info*: handle **@whatifwire**, beskrivelse fra `shorts/brand/CHANNEL.md`.
3. *Branding*: `shorts/brand/avatar.png`, `banner.png` og `watermark.png`.
4. *Indstillinger → Kanal → Avancerede*: målgruppe "Ikke for børn".
5. Bekræft kanalen med telefonnummer (youtube.com/verify). Det kræves for at uploade videoer over 15 min og for brugerdefinerede thumbnails.

**B2. (Valgfrit, senere) Google Cloud-projekt til automatisk upload** (console.cloud.google.com, log ind med din almindelige Gmail; den ejer brand-kontoen)
1. Opret et nyt projekt: `whatifwire-uploader`. Brug et separat projekt, ikke din eksisterende server, så det er nemt at holde styr på.
2. *APIs & Services → Library*: slå **YouTube Data API v3** og **YouTube Analytics API** til.
3. *OAuth consent screen*: User type **External**, appnavn "What If Wire uploader", din e-mail. Tilføj dig selv under *Test users*.
4. Skift *Publishing status* til **In production**. Ellers udløber login-tokenet efter 7 dage. Advarslen "Google hasn't verified this app" ved login er forventet. Det er din egen app, så klik *Advanced → Go to …*.
5. *Credentials → Create credentials → OAuth client ID → Desktop app*. Download JSON, omdøb den til `client_secret.json` og læg den i `shorts/`.
6. Log ind én gang:
   ```bash
   source .venv/bin/activate
   python shorts/upload_youtube.py --auth-only     # browser åbner → vælg din Gmail → vælg kanalen **What If Wire** på listen → tillad
   ```
   Nu findes `shorts/token.json`. **Del den aldrig og commit den aldrig.** Den er allerede i `.gitignore`.

**B2b. Statistik uden at taste (kun læsning, kræver B2 og virker med manuel upload)**
```bash
source .venv/bin/activate
python shorts/track_performance.py --dry-run   # første gang: browser åbner → din Gmail → vælg kanalen What If Wire → Tillad
python shorts/track_performance.py             # skriver tallene i performance_log.csv
```
Den finder selv dine videoer på kanalen og matcher dem med manuskripterne via titlen (så ret ikke titlen i Studio). Den henter visninger, likes, kommentarer og gennemsnitlig visningstid for de første 48 timer, og et estimat af "Blev for at se mere" (engaged views ÷ views). Videoer tælles først med efter 72 timer, fordi YouTube Analytics er 1-2 dage forsinket. Læsning kræver ikke API-audit (B3); det gør kun upload.

 Indtil Google har godkendt projektet, bliver alle API-uploads låst som *private*. Søg via Googles formular "YouTube API Services – Audit and Quota Extension". Svar ærligt: personligt værktøj til at uploade din egen kanals videoer. Det tager typisk et par uger.
**Indtil da:** upload manuelt i YouTube Studio (se C4). Det tager 10-15 min om ugen.

**B4. (Valgfrit, kræver B2) Daglig statistik på Mac'en**
```bash
bash shorts/deploy/install_launchd.sh
```
Kl. 09:15 hver dag hentes visninger (`performance_log.csv`), og din YPP-status skrives i `shorts/output/daily.log`.

---

## C. Søndagsrutine (~1 time, manuel upload)

1. `cd ~/Projects/whatifwire && git pull && claude`
2. Skriv: **"Søndag: kør ugens rutine."** Claude følger rutinen i skill'en:
   - beder dig om visningstallene for sidste uges videoer (YouTube Studio → Analytics → hver video, de første 48 timer) og logger dem,
   - viser hvad der virkede, og hvad der ikke gjorde,
   - laver 7 nye manuskripter, som du godkender. Hver video renderes og testes af `short-reviewer`, og kun PUBLISH går videre,
   - åbner `shorts/output/UPLOAD_PLAN.md` med titel, beskrivelse, tags og dato for hver video.
3. **YouTube Studio → Opret → Upload videoer**: træk de 7 filer ind. For hver video: kopiér titel og beskrivelse fra planen, vælg **Planlæg** og den dato, der står i planen, kl. 17:00.
4. Skriv til Claude: **"Uploadet."** Den lægger videoerne i kopi-tjekkets historik (`shorts/library.jsonl`) og pusher historikken og visningsloggen til GitHub, så den følger med til næste session, uanset om du kører på Mac'en eller her i skyen.

Hver 8.-10. upload foreslår Claude en lang samlevideo, som du uploader på samme måde.

## D. Google Cloud-serveren (senere, ~30 min)

**D1. Tjek din eksisterende VM** (fra Mac'en):
```bash
brew install --cask google-cloud-sdk
gcloud auth login
gcloud compute instances list                       # find navn og zone
gcloud compute ssh <VM-NAVN> --zone <ZONE> -- 'nproc; free -h; df -h /; head -2 /etc/os-release; python3 --version; crontab -l'
```
Send mig outputtet, så vurderer jeg den. Tommelfingerregler:

| VM | Virker? |
|---|---|
| e2-medium (2 vCPU, 4 GB) eller større | Ja, ca. 1-2 min pr. video |
| e2-small (2 GB) | Ja, ca. 2-3 min |
| e2-micro (1 GB, gratis niveau) | Ja med 2 GB swap (scriptet tilføjer det), ca. 4-6 min. Kører om natten, så det er fint |
| Under 3 GB fri disk | Ryd op først. Hver video er ca. 15 MB |

Tradingbotten kører kl. 00:10 UTC. Shorts-jobbet kører kl. 03:00 UTC, så de rører ikke hinanden.

**D2. Installér i en separat mappe** (på serveren, via `gcloud compute ssh <VM>`):
```bash
git clone https://github.com/nicklasmo95-spec/trendbot.git ~/whatifwire
cd ~/whatifwire && git checkout claude/ecstatic-wright-yxa8or
bash shorts/deploy/setup_gcp.sh
```
Brug **ikke** tradingbottens mappe. Serverjobbet kører `git pull`, og det må aldrig opdatere den kørende bot uden at du ved det. Privat repo: brug en GitHub "deploy key" med skriveadgang, så serveren kan pushe statistik.

**D3. Kopiér login fra Mac'en** (serveren har ingen browser):
```bash
gcloud compute scp shorts/token.json shorts/client_secret.json <VM-NAVN>:~/whatifwire/shorts/ --zone <ZONE>
```

**D4. Vælg tilstand** øverst i `shorts/deploy/daily_server.sh` (eller sæt `MODE=` i crontab):

| MODE | Hvad serveren gør kl. 03:00 UTC | Hvornår |
|---|---|---|
| `track` | Henter visninger og YPP-status | Fra dag 1 |
| `publish` | + renderer og reviewer manuskripter, du lægger i `shorts/scripts/queue/`, og planlægger dem kl. 17 | Efter API-audit |
| `auto` | + Claude skriver selv ét nyt manuskript hver nat | Først efter 30+ videoer med data. Kræver Claude Code på serveren (`curl -fsSL https://claude.ai/install.sh \| bash`, derefter `claude` for login) |

**Pris:** rendering bruger få CPU-minutter om natten og ca. 15 MB upload om dagen. På en VM, du allerede betaler for, er det i praksis gratis. `auto` bruger dit Claude-abonnement eller API-forbrug.

---

## E. Vejen til penge

`python shorts/monetization.py` viser, hvor du er.

| Milepæl | Krav (rullende 90 dage) | Hvad det giver |
|---|---|---|
| YPP niveau 1 | 500 abonnenter + 3 uploads + 3 mio. Shorts-visninger | Medlemskaber, Super Thanks, Shopping |
| YPP fuld | 1.000 abonnenter + 10 mio. Shorts-visninger (eller 4.000 timers visning på lange videoer) | Andel af annonceindtægter |

- **Shorts betaler lidt** (typisk $0,03-0,10 pr. 1.000 visninger). Shorts skaffer abonnenter, men lange videoer (`compile_long.py`) betaler typisk 30-100 gange mere pr. visning.
- **Den største risiko er "inauthentic content".** YouTube afviser eller fjerner indtjening fra kanaler med masseproduceret og gentaget indhold. Derfor afviser `short-reviewer` kopier og skabelon-gentagelser. Din bedste beskyttelse: en egen mening eller "jeg"-linje i manuskriptet, og på sigt din egen stemme.
- **Indtægt uden YPP:** affiliate-link i kanalprofilen og sponsorer fra ca. 10.000 abonnenter.
