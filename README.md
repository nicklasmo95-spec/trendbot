# Trendkurv – trendfølgende kryptobot (blanding af 3 strategier)

Botten køber en kurv af kryptovalutaer, når de er i optrend, og går i kontanter, når de er i nedtrend. Den gør det dagligt og systematisk. Den forsøger ikke at forudsige noget. Den lader gevinster løbe og skærer tab, når trenden knækker.

## Regler (`strategy.py`)
Botten blander tre trendstrategier i lige store dele (`"strategy": "blend"` i `config.json`):

| Del | Køb / hold | Kilde |
|---|---|---|
| A Trendkurv | Andel af 20/50/100/200-dages gennemsnit, som kursen ligger over (0–100 %) | Klassisk trendfølge |
| E Turtle 20/10 | Køb når kursen bryder 20-dages top, sælg når den bryder 10-dages bund | Turtle-systemet |
| G Momentum 28 d | Hold coinen, så længe 28-dages afkastet er positivt | Liu & Tsyvinski |

- **Størrelse:** Hver del fordeles efter omvendt volatilitet, så en vild coin får mindre end en rolig.
- **Kun long og ingen gearing.** Maks. 100 % investeret. Resten ligger i USDT.
- **Buffer:** Botten handler kun en coin, når målvægten afviger mere end 2 procentpoint fra den faktiske vægt.
- **Kill switch:** Hvis kontoen falder mere end 60 % fra toppen, køber botten ikke mere, men sælger fortsat.

Med `"strategy": "trendkurv"` kører botten kun del A.

## Backtest: apr 2019 – nov 2026, 9 coins, 0,15 % omkostning pr. handel
Backtesten simulerer præcis det, botten gør. Vægtene flytter sig med priserne, og bufferen regnes ud fra den faktiske vægt. `test_replay.py` tjekker det: i 2024 gav botten 72,8 % mod backtestens 73,5 %.

| | Hele perioden/år | Sharpe | Største fald | **2022–26/år** | **Største fald 2022–26** |
|---|---|---|---|---|---|
| **Blanding (standard)** | 68 % | 1,46 | −42 % | **+11,3 %** | **−31 %** |
| Blanding + rente på kontanter* | 71 % | 1,50 | −41 % | +13,8 % | −30 % |
| Kun Trendkurv (A) | 62 % | 1,32 | −49 % | +7,2 % | −38 % |
| Køb-og-hold samme kurv | 59 % | 0,99 | −79 % | −5,8 % | −70 % |
| BTC køb-og-hold | 42 % | 0,88 | −77 % | +5,6 % | −67 % |

*Rente regnet med cirka den amerikanske 3-måneders statsrente (`python backtest.py --cash-yield`). Botten placerer ikke selv kontanterne. Det gør du ved at holde dem et sted, der giver rente.

**Pr. år (blanding):** 2019 +20 %, 2020 +221 %, 2021 +719 %, 2022 −26 %, 2023 +54 %, 2024 +68 %, 2025 −2 %, 2026 −10 %.

**Svagheder, du skal kende:**
- **Gebyrer betyder meget.** Med 0,4 % i omkostning pr. handel falder afkastet 2022–26 fra 11,3 % til 6,2 % om året. Brug en børs eller et gebyrniveau, hvor du betaler omkring 0,1 %.
- **Survivorship bias:** De 9 coins er nogle, der overlevede til i dag. Coins, der døde undervejs, er ikke med.
- **2021 kommer ikke igen.** Store dele af afkastet det år kom fra DOGE og SOL.
- **Usikkerhed:** Afkastet efter 2022 er ikke statistisk sikkert (t ≈ 1,1). Blandingen blev valgt efter, at de enkelte strategier var testet. Se `research/strategies_compare.py`.
- Botten ligger i gennemsnit ca. 46 % investeret, og i sidelæns marked giver den falske signaler.

## Strategier fra forskning og nettet (`research/strategies_compare.py`)
11 kendte strategier blev testet på samme måde. Trendfølge klarede sig bedst: Trendkurv, Turtle, Donchian 55/20 og 28-dages momentum havde alle en Sharpe på 2,3–2,5 før 2022 og slog køb-og-hold efter. Momentum med de 3 bedste coins (−17,7 % om året efter 2022), golden cross (−5,6 %) og RSI(2) mean reversion (+2,2 %) fejlede.

## Krypto eller forex? (`research/research.py`)
Begge markeder blev testet med samme trendlogik. Alle varianter blev vurderet på data til og med 2021. Vinderen blev valgt på højeste Sharpe i den periode og først derefter kørt på 2022–2026.

| Variant | Sharpe til 2021 | Sharpe 2022–26 | Afkast/år 2022–26 |
|---|---|---|---|
| **K1 krypto long-only (valgt)** | **2,26** | 0,36 | 6,6 % |
| K2 krypto + volatilitetsmål 40 % | 2,24 | 0,44 | 8,9 % |
| K3 krypto long/short (perps) | 1,57 | 0,13 | −4,1 % |
| F1 forex long/short, 9 par, 10 % vol | −0,34 | −0,74 | −8,3 % |
| F2 forex langsom (50/100/200) | −0,11 | −0,61 | −7,2 % |
| F4 forex + guld | −0,27 | −0,36 | −4,4 % |
| G1 kun guld | 0,14 | 1,06 | 12,4 % |
| Krypto køb-og-hold (reference) | 1,92 | 0,23 | −5,8 % |

- **Forex:** Trendfølge tabte i 14 af 19 år, og allerede før omkostninger var Sharpe kun 0,04. Der var ingen edge at hente.
- **Guld:** Det gode resultat efter 2022 skyldes guldets bullmarked. Før 2022 var Sharpe kun 0,14, så det blev ikke valgt.
- **Short i krypto (perps):** Det gav ingen fordel, og funding-omkostninger er ikke engang regnet med.
- **Datafejl, der blev fundet og rettet:** Et hul på 5 måneder i LTC-dataene, et hul i ETH og forkerte enkeltkurser i EUR/USD i 2008.

## Kom i gang
```bash
pip install -r requirements.txt
python backtest.py          # genskab tallene
python test_replay.py       # tjek at bot og backtest giver samme resultat
python test_execution.py    # tjek limit-ordre-logikken mod en simuleret børs
python bot.py               # PAPER mode mod rigtige Kraken-kurser
```

**Kør paper mode i mindst 4–8 uger, før du går live.** Kør den én gang i døgnet lige efter kl. 00:00 UTC. Eksempel med cron, kl. 00:10 UTC:
```
10 0 * * * cd /sti/til/trendbot && /usr/bin/python3 bot.py >> cron.log 2>&1
```

### Live
1. Opret en API-nøgle hos din børs med **handelsrettigheder og INGEN udbetalingsrettigheder**.
2. Sæt nøglerne som miljøvariabler, aldrig i koden:
   ```bash
   export TRENDBOT_API_KEY=...
   export TRENDBOT_API_SECRET=...
   ```
3. Tjek de ordrer, botten vil sende, uden at sende dem: `python bot.py --live --dry-run`
4. Start med et beløb, du kan tåle at miste helt: `python bot.py --live`

### Limit-ordrer (`execution.py`)
Live-ordrer sendes som **post-only limit-ordrer**. De bliver kun udført som maker-ordrer, som har lavere gebyr. Sådan foregår det:
1. Botten lægger ordren til bedste bud ved køb og bedste udbud ved salg.
2. Venter `wait_seconds` (45).
3. Er ordren ikke fyldt, annulleres den, og resten lægges igen til den nye bedste pris. Delvise fyld bliver talt med.
4. Efter `max_attempts` (8) bliver resten sendt som markedsordre. Med `"fallback_market": false` venter resten i stedet til næste dags kørsel.

Salg udføres før køb. Botten køber aldrig for mere end de ledige kontanter og sælger aldrig mere, end den ejer. Alle udførte ordrer logges i `fills.csv` med andelen, der blev fyldt som maker. Med `"order_type": "market"` i `config.json` bruger botten markedsordrer i stedet.

En kørsel kan tage op til ca. 6 minutter pr. ordre, hvis intet fyldes. Planlæg cron, så to kørsler ikke overlapper. `test_execution.py` tester logikken mod en simuleret børs.

Børs, coins og minimumsordre sættes i `config.json`. Botten bruger ccxt, så Binance, Bybit, Coinbase og andre virker også. Skift `exchange` og `symbols`, så de passer til børsen.

## Skat i Danmark
Gevinst på krypto beskattes typisk som personlig indkomst, op til ca. 52 %, og fradrag for tab er begrænset. Botten lavede ca. 500 handler i 2024 i backtesten, og hver handel er en realisation. Brug et værktøj som Koinly eller CoinTracking fra dag ét, og tjek reglerne hos Skattestyrelsen eller en revisor. Skatten ændrer det reelle afkast markant.

*Ingen garanti for fremtidigt afkast. Backtest er ikke fremtid.*
