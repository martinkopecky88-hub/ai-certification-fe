# AI Workflow Dokumentácia

**Meno:** Martin Kopecký

**Dátum začiatku:** 28.11.2025

**Dátum dokončenia:** 04.12.2025

**Zadanie:** Frontend 

---

## 1. Použité AI Nástroje

Vyplň približný čas strávený s každým nástrojom:

- [ ] **Cursor IDE:** _____ hodín
- [ ] **Claude Code:** 9 hodín  
- [ ] **GitHub Copilot:** _____ hodín
- [ ] **ChatGPT:** _____ hodín
- [ ] **Claude.ai:** _____ hodín
- [ ] **Iné:** 

**Celkový čas vývoja (približne):** 10 hodín aj s týmto dotazníkom

---

## 2. Zbierka Promptov

> 💡 **Tip:** Kopíruj presný text promptu! Priebežne dopĺňaj po každej feature.

### Prompt #1: INITIAL-setup-project.MD

**Nástroj:** Claude Code 
**Kontext:** Setup projektu

**Prompt:** 
INITIAL-setup-project.MD
```
## FEATURE:

Vytvoriť funkčnú GitHub Dashboard aplikáciu

Na začiatku je potrebné vytvoriť a zinicializovať frontend projekt.
Použi typescript react 18, MUI 6 pre komponenty a thému, vite na build a jest na testovanie.
PORT localhostu nastav na 3000.

## EXAMPLES:

### Project implementation
- použi štandardné pravidlá tsconfig, build vite

## DOCUMENTATION:

[List out any documentation (web pages, sources for an MCP server like Crawl4AI RAG, etc.) that will need to be referenced during development]

## OTHER CONSIDERATIONS:

### Technológie a frameworky
- Použi npm, react, MUI framework pre komponenty a themu, vite pre build a jest pre testovanie
```

Následne som spustil /enhance-initial a spustil /generate-prp plan mode.
Checkol vygenerovaný prompt a spustil /execute-prp nad vytvoreným PRPs/github-dashboard-initialization.md

**Výsledok:**  
✅ Fungoval perfektne (first try)  

**Čo som musel upraviť / opraviť:**
```
Nič, fungoval perfektne
```

**Poznámky / Learnings:**
```
Podľa mňa dôležité bolo, že som spustil enhance-initial a upravilo initial.md, inak by nemal dostatočné informácie pri naslednom generovaní kódu.

```
---

### Prompt #2: _________________________________

**Nástroj:** Claude Code 
**Kontext:** Setup projektu - upravy verzie Reactu

**Prompt:**
```
Odstrániť zbytočný override pre použitie react 18 s MUI 6 - nainštaluj react 19 a aktualizuj všetky dotknuté dokumentácie/prompty kde je zmienka o react 18.
```

**Výsledok:**  
✅ Fungoval perfektne (first try) 

**Čo som musel upraviť / opraviť:**
```
"Nič, fungoval perfektne"
```

**Poznámky:**
```
Zbytočne som do prvotného initial.md definoval nech má dať React 18 aj keď už je stabilná verzia 19 a musel robiť override pre MUI 6 balíček. Preto som mu povedal aby nainštaloval verziu react 19.
```

---
---

### Prompt #3: MCP Figma

**Nástroj:** Claude Code 
**Kontext:** MCP Figma

**Prompt:**
```
Spustil som claude mcp add --scope project --transport http figma https://mcp.figma.com/mcp
a následne /mcp, kde som sa autentifikoval a overil dostupnosť mcp figma serveru cez claude /mcp list
```

**Výsledok:**  
✅ Fungoval perfektne (first try)

**Čo som musel upraviť / opraviť:**
```
"Nič, fungoval perfektne"
```

**Poznámky:**

---

---

### Prompt #4: INITIAL-PUBLIC-SEARCH

**Nástroj:** Claude Code 
**Kontext:** Public search with styles and tests

**Prompt:**
INITIAL-PUBLIC-SEARCH
```
## FEATURE:
 
 - Public Search (Podľa Figmy, linky najdes v sekcii Stylovanie)
 
Features:
- Search by username
- Display public profile:
  - Avatar, meno, username
  - Bio, location, website
  - Stats: Public Repos | Followers | Following
  - Join date
  - Repos count
- Responsive design (mobile + desktop)
- Light mode / Dark mode

API:
GET https://api.github.com/users/{username}

## EXAMPLES:
### API Layer
- GET https://api.github.com/users/{username}

### Tests
- vytvor testy pre všetky USE CASE pre aplikáciu - search, displayed data so všetkými properties
- vytvor testy aj pre dizajn či sedí voči figme - light aj dark mode

## DOCUMENTATION:

## OTHER CONSIDERATIONS:

### Štýlovanie
- Pre štýlovanie použiť primárne MUI thému a podľa štýlov zapracovať podľa FIGMY:
	Color: https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=1-313&t=22MjGHqnc3d7rVfA-4
	Typography: https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=1-131&t=22MjGHqnc3d7rVfA-4
	Spacing: https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=1-164&t=22MjGHqnc3d7rVfA-4
	Radius: https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=1-251&t=22MjGHqnc3d7rVfA-4
	Logo: https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=3-994&t=22MjGHqnc3d7rVfA-4
	Icons: https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=5-134&t=22MjGHqnc3d7rVfA-4
	Profile: https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=5-659&t=22MjGHqnc3d7rVfA-4
	Search: https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=5-172&t=22MjGHqnc3d7rVfA-4
	Search bar - light mode: https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=5-351&t=22MjGHqnc3d7rVfA-4
    Vytvoriť aj Dark mode - podľa Search bar - Dark (pomocou MUI themy): https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=5-587&t=22MjGHqnc3d7rVfA-4

### Testovacie podmienky
- Pre testovanie použiť jest, otestovať aj či sedí dizajn voči figme

Následne som spustil /enhance-initial a spustil /generate-prp plan mode.
Checkol vygenerovaný prompt a spustil /execute-prp nad vytvoreným PRPs/github-user-search.md
```

**Výsledok:**  
[ ] ⭐⭐⭐ OK, potreboval viac úprav 

**Úpravy:**
```
Obsah stránky nebol správne vycentrovaný, všetko bolo vľavo.
Error message v rámci inputu sa zobrazoval pod ním namiesto toho ako bol vo Figme + drobné úpravy štýlov/ikon v theme/vymazanie zbytočného css.
```

**Poznámky:**
```
V rámci initial-public-search.md som zadefinoval komplexné zadanie aj so štýlovaním themy, Claude to spravil pomerne dobre až na pár drobností - napr. štýl pre validáciu/error message bol vo Figme ale nesprávne ho identifikoval alebo vôbec nepoužil ikony z Figmy. Asi som to mal sám zadefinovať v prompte.

Claude sa ma spýtal ako chcem riešiť default themu čo bolo fajn:
What should be the default theme mode when the app loads?

  1. Always start in light mode
     App loads in light mode by default, user can toggle to dark
  2. Always start in dark mode
     App loads in dark mode by default, user can toggle to light
❯ 3. Detect system preference
     Use user's OS/browser dark mode preference, remember their choice in localStorage
  4. Type something.
```

---

---

### Prompt #5: INITIAL-github-auth.md

**Nástroj:** Claude Code 
**Kontext:** GitHub OAuth Login

**Prompt:**
INITIAL-github-auth.md

```
## FEATURE:

- GitHub OAuth Login

**Features:**
- Login button ("Sign in with GitHub")
- OAuth flow
- Session management (login / logout)
- Display logged-in user:
  - Avatar a meno v navbar
  - Logout button


## EXAMPLES:

### Tests

## DOCUMENTATION:


## OTHER CONSIDERATIONS:

Následne som spustil /enhance-initial a spustil /generate-prp plan mode.
Checkol vygenerovaný prompt a spustil /execute-prp nad vytvoreným PRPs/github-oauth-login.md
```

**Výsledok:**  
[ ] ⭐⭐⭐ OK, potreboval viac úprav 


**Úpravy:**
```
Prihlásenie/autentifikácia voči GitHub mi nefungovala lokálne správne, lebo som si zvolil riešenie s Vercel ako serverless. To som sa rozhodol zmeniť v ďalšom prompte na Local proxy.
Zároveň som si musel zaregistrovať aplikáciu v GitHube aby som mal CLIENT ID a CLIENT SECRET.

**Poznámky:**
Claude sa ma spýtal ohľadom GitHub OAuth integrácie viacero otázok:

Where should we deploy the serverless function for OAuth token exchange? (GitHub OAuth requires a backend to keep client secret secure)

❯ 1. Vercel Functions
     Easy integration with Vite, automatic deployments, generous free tier. Recommended if deploying full app to Vercel.
  2. Netlify Functions
     Similar to Vercel, good Vite support, easy setup. Recommended if deploying to Netlify.
  3. Local proxy for now
     Run simple Node.js proxy locally during development. Can deploy to Vercel/Netlify later. Good for learning/testing.
	 
	 
	 Review your answers

⚠ You have not answered all questions

 ● Should we implement in phases (PAT first for quick development, then OAuth) or go straight to full OAuth implementation?
   → Full OAuth Immediately
 ● Where should we deploy the serverless function for OAuth token exchange? (GitHub OAuth requires a backend to keep client secret secure)
   → Vercel Functions
 ● How should we store the OAuth access token? (Security vs simplicity tradeoff)
   → localStorage (Simpler)
```
---

---

### Prompt #6: INITIAL-local-proxy.md

**Nástroj:** Claude Code 
**Kontext:** Local proxy serverless

**Prompt:**
INITIAL-local-proxy.md
```
## FEATURE:

- Zmeň spôsob serverless funkcie pre OAuth token exchange

Features:
- Vymaž Vercel serverless funkciu (`api/auth/token.ts`)
- Použi: Local proxy for development - Run simple Node.js proxy locally during development
- Zachovaj všetku existujúcu funkcionalitu (OAuth flow, PKCE, CSRF protection)

---

Následne som spustil /enhance-initial a spustil /generate-prp plan mode.
Checkol vygenerovaný prompt a spustil /execute-prp nad vytvoreným PRPs/oauth-local-proxy.md
```

**Výsledok:**
[ ] ⭐⭐⭐⭐ Dobré, potreboval malé úpravy

**Úpravy:**
```
Pridal som client id a client secret + jeden hook sa vykonával viac krát ako mal (mal sa len raz) a tým pádom blblo prihlasovanie - vyriešené dodatočnou podmienkou v danom hooku. A neboli zmazané všetky súbory k Vercelu.
```

**Poznámky:**

---

---

### Prompt #7: INITIAL-protected-dashboard-page.md

**Nástroj:** Claude Code 
**Kontext:** Protected dashboard page

**Prompt:**
INITIAL-protected-dashboard-page.md

```
## FEATURE:

- Create protected dashboard page

Protected dashboard route
  - Show public repos list (top 10):
    - Repo name (link na GitHub)
    - Description
    - Stars count
    - Primary language
    - Last updated

## EXAMPLES:

### Tests

## DOCUMENTATION:

## OTHER CONSIDERATIONS:

---

Následne som spustil /enhance-initial a spustil /generate-prp plan mode.
Checkol vygenerovaný prompt a spustil /execute-prp nad vytvoreným PRPS/protected-dashboard.md
```

**Výsledok:**
✅ Fungoval perfektne (first try)

**Úpravy:**
```
Nič, fungoval perfektne
```

**Poznámky:**
```
Pomerne dlho upravoval testy (cca 10 minút), ale poradil si s tým sám úspešne.
```

------


## 3. Problémy a Riešenia 

> 💡 **Tip:** Problémy sú cenné! Ukazujú ako riešiš problémy s AI.

### Problém #1: _________________________________

**Čo sa stalo:**
```
V rámci prvej inicializácie som mu zadefinoval, že má použiť React 18 ale tým zbytočne pridal override v rámci package.lock kvôli inému balíčku.
```

**Prečo to vzniklo:**
```
Bol to mnou zle zadefinovaná verzia Reactu.
```

**Ako som to vyriešil:**
```
Vyriešil som to promptom pre aktualizáciu Reactu na verziu 19.
```

**Čo som sa naučil:**
```
Spraviť si lepšie research použitých balíčkov a ich verzií.
```

**Screenshot / Kód:** 

---

### Problém #2: _________________________________

**Čo sa stalo:**
Pri prompte pre vygenerovanie public search stránky bol obsah naľavo a nebol dobre vycentrovaný.
```

**Prečo to vzniklo:**
Asi som mal zadefinovať v rámci promptu ako obsah stránky vykresliť (na stred stránky).

```

**Ako som to vyriešil:**
```
Vyriešil som to promptom aby obsah stránky vycentroval.
```

**Čo som sa naučil:**
```
Dať si pozor pri zadefinovaní promptu.
```
**Screenshot / Kód:**
![alt text](image.png)

---

### Problém #3: _________________________________

**Čo sa stalo:**
```
GitHub Autentifikácia nefungovala dobre po vykonaní promptu.
```

**Prečo to vzniklo:**
```
V rámci otázok som si zvolil nesprávnu technológiu (Vercel Functions namiesto Local proxy).

```

**Ako som to vyriešil:**
```
Vyriešil som to promptom aby zmenil spôsob serverless funkcie z Vercel na Local proxy.
```

**Čo som sa naučil:**
```
Lepšie sa zamyslieť pri otázkach od AI ako chcem riešiť daný problém, resp. aké chcem použiť technológie.
```

## 4. Kľúčové Poznatky

### 4.1 Čo fungovalo výborne

**1.** 
```
Inicializacia projektu - fungoval na prvy krat bez problemov.

```

**2.** 
```
Protected dashboard page - fungoval na prvy krat bez problemov.
```

**3.** 
```
Public search - az na par drobnosti to AI vytvoril vyborne.
```

---

### 4.2 Čo bolo náročné

**1.**
```
Prvotne sa nastaviť do módu context engineering aby som správne vykonal tie kroky a používal AI čo najviac počas vývoja.
```

**2.**
```
GitHub OAuth - keďže som s danou integráciou nemal doteraz skúsenosti, nevedel som sa správne rozhodnúť pri jej implementácii keď sa ma Claude spýtal aké technológie/serverless spôsob chcem použiť.
```

### 4.3 Best Practices ktoré som objavil

**1.**
```
Spraviť si research pri zadaní promptu a lepšie premyslieť čo chcem presne robiť a čo očakávam od promptu.
```

**2.**
```
Ak viem, tak presne špecifikovať verzie knižníc v prompte.
```

**3.**
```
/enhance-initial je skvelá vec, že reálne mi stačí zadefinovať prvotný initial.md aj s nie úplne detailným zadaním a dokáže sa tým promptom výrazne zlepšiť pre ďalšie prompty.
```

### 4.4 Moje Top 3 Tipy Pre Ostatných

**Tip #1:**
```
Vždy používaj /enhance-initial pred /generate-prp - AI dokáže výrazne zlepšiť tvoj prvotný prompt a doplniť chybajúce detaily, čo vedie k lepším výsledkom pri implementácii.
```

**Tip #2:**
```
Pri otázkach od AI si daj čas na research technológií - nerozhodni sa narýchlo. Napr. pri OAuth som si zvolil Vercel Functions a musel som to neskôr meniť na Local proxy.
```

**Tip #3:**
```
Špecifikuj presne verzie knižníc v prompte ak ich poznáš - predídeš zbytočným override a kompatibilným problémom (ako React 18 vs 19 s MUI 6).
```

---

## 6. Reflexia a Závery

### 6.1 Efektivita AI nástrojov

**Ktorý nástroj bol najužitočnejší?** Claude Code

**Prečo?**
```
Keď sa človek s ním naučí ovládať, je veľmi nápomocný a reálne generuje najlepšie výstupy z tých, ktoré som doteraz skúšal.
```

**Ktorý nástroj bol najmenej užitočný?** Github Copilot

**Prečo?**
```
Spravil/navrhol riešenia, ktoré nie vždy korešpondovali s tým čo mal byť cieľ alebo ako by som to implementoval sám.
```
---

### 6.2 Najväčšie prekvapenie
```
Ako dobre Claude Code zvláda komplexné úlohy s MCP Figma integráciou - dokázal implementovať dizajn z Figmy s minimálnymi odchýlkami. Prekvapilo ma aj ako dobre funguje /execute-prp workflow s plan módom.
```

---

### 6.3 Najväčšia frustrácia
```
Keď mi došiel Usage :) Prípadne ak niečo nefungovalo po dokončení featúr od AI - napr. prihlásenie.
```
---

### 6.4 Najväčší "AHA!" moment
```
Keď som zistil, že /enhance-initial dokáže z jednoduchého initial.md vytvoriť detailný prompt s kontextom. Nemusím hneď zadefinovať všetko dokonale - AI to vie doplniť a zlepšiť.
```
---

### 6.5 Čo by som urobil inak
```
Viac času by som investoval do researchu technológií pred zodpovedaním AI otázok - napr. pri OAuth implementácii. 
```

### 6.6 Hlavný odkaz pre ostatných
```
AI nie je náhrada za premýšľanie - je to nástroj, ktorý zrýchľuje implementáciu, ale musíš rozumieť čo chceš dosiahnuť. Investuj čas do dobrých promptov a /enhance-initial je tvoj najlepší priateľ. A dôležité: vždy si over výsledok a pochop čo AI vytvoril.
```
