# AI Workflow Dokumentácia

**Meno: Martin Kopecký

**Dátum začiatku: 28.11.2025

**Dátum dokončenia:** 

**Zadanie:** Frontend 

---

## 1. Použité AI Nástroje

Vyplň približný čas strávený s každým nástrojom:

- [ ] **Cursor IDE:** _____ hodín
- [ ] **Claude Code:** _____ hodín  
- [ ] **GitHub Copilot:** _____ hodín
- [ ] **ChatGPT:** _____ hodín
- [ ] **Claude.ai:** _____ hodín
- [ ] **Iné:** 

**Celkový čas vývoja (priližne):** _____ hodín

---

## 2. Zbierka Promptov

> 💡 **Tip:** Kopíruj presný text promptu! Priebežne dopĺňaj po každej feature.

### Prompt #1: INITIAL.MD

**Nástroj:** Claude Code 
**Kontext:** Setup projektu

**Prompt:** 
```
## FEATURE:

Vytvoriť funkčnú GitHub Dashboard aplikáciu

Na zaciatku je potrebne vytvorit a zinicializovat frontend projekt.
Pouzi typescript react 18, MUI 6 pre componenty a themu, vite na build a jest na testovanie.
PORT localhostu nastav na 3000.

## EXAMPLES:

### Project implementation
- pouzi standardne pravidla tsconfig, build vite

## DOCUMENTATION:

[List out any documentation (web pages, sources for an MCP server like Crawl4AI RAG, etc.) that will need to be referenced during development]

## OTHER CONSIDERATIONS:

### Technologie a frameworky
- Pouzi npm, react, MUI framework pre componenty a themu, vite pre build a jest pre testovanie
```

Nasledne som spustil /enhance-initial a spustil /generate-prp plan mode.
Checkol vygenerovany prompt a spustil /generate-prp 

**Výsledok:**  
✅ Fungoval perfektne (first try)  

**Čo som musel upraviť / opraviť:**
```
"Nič, fungoval perfektne"
```

**Poznámky / Learnings:**
```
Podla mna dolezite bolo, ze som spustil enhance-initial a upravilo initial.md, inak by nemal dostatocne informacie pri naslednom generovani kodu.

```



### Prompt #2: _________________________________

**Nástroj:** Claude Code 
**Kontext:** Setup projektu

**Prompt:**
Odstran zbytocny override pre pouzitie react 18 s MUI 6 - nainstaluj react 19 a aktualizuj vsetky dotknute dokumentacie/prompty kde je zmienka o react 18.

**Výsledok:**  

**Úpravy:**
```
```

**Poznámky:**
Zbytocne som do prvotneho initial.md definoval nech ma dat react 18 aj ked uz je stabilna verzia react 19 a musel robit override pre MUI 6 balicek. Preto som mu povedal aby nainstaloval verziu react 19.

---

### Prompt #3: _________________________________

**Nástroj:** Claude Code 
**Kontext:** MCP Figma

**Prompt:**
a nasledne /mcp, kde som sa authentifikoval a overil dostupnost mcp figma serveri cez claude /mcp list

**Výsledok:**  

**Úpravy:**
```
```

**Poznámky:**


---

---

### Prompt #4: _________________________________

**Nástroj:** Claude Code 
**Kontext:** MCP Figma

**Prompt:**
## FEATURE:
 
 - Public Search (Podľa Figmy, linky najdes v sekcii Stylovanie)
 
**Features:**
- Search by username
- Display public profile:
  - Avatar, meno, username
  - Bio, location, website
  - Stats: Public Repos | Followers | Following
  - Join date
  - Repos count
- Responsive design (mobile + desktop)
- Light mode / Dark mode

**API:**
```
GET https://api.github.com/users/{username}

## EXAMPLES:

### API Layer
- GET https://api.github.com/users/{username}

### Tests
- vytvor testy pre vsetky USE CASE pre aplikaciu - search, displayed data so vsetkymi propertami
- vytvor testy aj pre dizajn ci sedi voci figme - light aj dark mode

## DOCUMENTATION:

## OTHER CONSIDERATIONS:

### Stylovanie
- Pre stylovanie pouzit primarne MUI themu a podla styly zapracovat podla FIGMY:
	Color: https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=1-313&t=22MjGHqnc3d7rVfA-4
	Typography: https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=1-131&t=22MjGHqnc3d7rVfA-4
	Spacing: https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=1-164&t=22MjGHqnc3d7rVfA-4
	Radius: https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=1-251&t=22MjGHqnc3d7rVfA-4
	Logo: https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=3-994&t=22MjGHqnc3d7rVfA-4
	Icons: https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=5-134&t=22MjGHqnc3d7rVfA-4
	Profile: https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=5-659&t=22MjGHqnc3d7rVfA-4
	Search: https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=5-172&t=22MjGHqnc3d7rVfA-4
	Searc bar - light mode: https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=5-351&t=22MjGHqnc3d7rVfA-4
    Vytvorit aj Dark mode - podla Search bar - Dark (pomocou MUI themy): https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=5-587&t=22MjGHqnc3d7rVfA-4

### Testovacie podmienky
- Pre testovanie pouzit jest, otestovat aj ci sedi dizajn voci figme

**Výsledok:**  



**Úpravy:**
Obsah stranky nie je spravne vycentrovany, vsetko je vlavo.

Podla figmy je error poznamka ze sa nic nenaslo vo vnutri inputu ale aktualne to tak nie. vid screen zo stranky:  a screen z figmy:

**Poznámky:**
What should be the default theme mode when the app loads?

  1. Always start in light mode
     App loads in light mode by default, user can toggle to dark
  2. Always start in dark mode
     App loads in dark mode by default, user can toggle to light
❯ 3. Detect system preference
     Use user's OS/browser dark mode preference, remember their choice in localStorage
  4. Type something.


---


## 3. Problémy a Riešenia 

> 💡 **Tip:** Problémy sú cenné! Ukazujú ako riešiš problémy s AI.

### Problém #1: _________________________________

**Čo sa stalo:**
```
[Detailný popis problému - čo nefungovalo? Aká bola chyba?]
```

**Prečo to vzniklo:**
```
[Tvoja analýza - prečo AI toto vygeneroval? Čo bolo v prompte zlé?]
```

**Ako som to vyriešil:**
```
[Krok za krokom - čo si urobil? Upravil prompt? Prepísal kód? Použil iný nástroj?]
```

**Čo som sa naučil:**
```
[Konkrétny learning pre budúcnosť - čo budeš robiť inak?]
```

**Screenshot / Kód:** [ ] Priložený
obsah stranky nie je spravne vycentrovany, vsetko je vlavo:
![alt text](image.png)
---

### Problém #2: _________________________________

**Čo sa stalo:**
```
```

**Prečo:**
```
```

**Riešenie:**
```
```

**Learning:**
```
```

## 4. Kľúčové Poznatky

### 4.1 Čo fungovalo výborne

**1.** 
```
[Príklad: Claude Code pre OAuth - fungoval first try, zero problémov]
```

**2.** 
```
```

**3.** 
```
```

**[ Pridaj viac ak chceš ]**

---

### 4.2 Čo bolo náročné

**1.** 
```
[Príklad: Figma MCP spacing - často o 4-8px vedľa, musel som manuálne opravovať]
```

**2.** 
```
```

**3.** 
```
```

---

### 4.3 Best Practices ktoré som objavil

**1.** 
```
[Príklad: Vždy špecifikuj verziu knižnice v prompte - "NextAuth.js v5"]
```

**2.** 
```
```

**3.** 
```
```

**4.** 
```
```

**5.** 
```
```

---

### 4.4 Moje Top 3 Tipy Pre Ostatných

**Tip #1:**
```
[Konkrétny, actionable tip]
```

**Tip #2:**
```
```

**Tip #3:**
```
```

---

## 6. Reflexia a Závery

### 6.1 Efektivita AI nástrojov

**Ktorý nástroj bol najužitočnejší?** _________________________________

**Prečo?**
```
```

**Ktorý nástroj bol najmenej užitočný?** _________________________________

**Prečo?**
```
```

---

### 6.2 Najväčšie prekvapenie
```
[Čo ťa najviac prekvapilo pri práci s AI?]
```

---

### 6.3 Najväčšia frustrácia
```
[Čo bolo najfrustrujúcejšie?]
```

---

### 6.4 Najväčší "AHA!" moment
```
[Kedy ti došlo niečo dôležité o AI alebo o developmente?]
```

---

### 6.5 Čo by som urobil inak
```
[Keby si začínal znova, čo by si zmenil?]
```

### 6.6 Hlavný odkaz pre ostatných
```
[Keby si mal povedať jednu vec kolegom o AI development, čo by to bylo?]
```
