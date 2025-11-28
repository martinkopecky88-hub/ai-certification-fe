## FEATURE:

Vytvoriť funkčnú GitHub Dashboard aplikáciu

Na zaciatku je potrebne vytvorit a zinicializovat frontend projekt.
Pouzi typescript react 19, MUI 6 pre componenty a themu, vite na build a vitest na testovanie.
PORT localhostu nastav na 3000.

## EXAMPLES:

### Project implementation

**Štruktúra projektu:**
- Vytvor štandardnú React + Vite štruktúru s TypeScript
- Typická štruktúra: `src/`, `src/components/`, `src/pages/`, `src/theme/`, `src/types/`
- Konfiguracia: `tsconfig.json`, `vite.config.ts`, `vitest.setup.ts`

**Referencia na CLAUDE.md:**
- Pozri `CLAUDE.md` pre kompletný tech stack a pravidlá vývoja
- Port 3000 je povinný (CLAUDE.md:16, CLAUDE.md:67)

**Konfigurácia:**
- `tsconfig.json`: pouzi standardne pravidla pre React 19 + TypeScript (strict mode, ES2020+)
- `vite.config.ts`: server port 3000, React plugin, path aliases
- `package.json`: dependencies pre React 19, MUI 6, TypeScript, Vite, Vitest

**Designová referencia:**
- Figma súbor: `figma/github-user-search-app.fig`
- Implementuj podľa Figma dizajnu s MUI komponentami

## DOCUMENTATION:

### Externá dokumentácia:
- [React 19 Documentation](https://react.dev)
- [MUI v6 Documentation](https://mui.com/material-ui/getting-started/)
- [Vite Documentation](https://vitejs.dev/guide/)
- [Vitest Documentation](https://vitest.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)

### Interná dokumentácia:
- **CLAUDE.md** - Tech stack, common commands, project structure
- **priloha-c-sablona.md** - Šablóna pre dokumentáciu AI workflow (trackovanie promptov a problémov)
- **INITIAL-TEMPLATE.md** - Šablóna pre future feature descriptions

### Workflow dokumentácia:
Po implementácii:
- Dokumentuj použité prompty v `priloha-c-sablona.md` (sekcia "Zbierka Promptov")
- Zaznamenaj problémy a riešenia v `priloha-c-sablona.md` (sekcia "Problémy a Riešenia")
- Výsledný PRP môže byť uložený v `PRPs/` adresári

## OTHER CONSIDERATIONS:

### Technologie a frameworky
- **Package manager**: npm (nie yarn, nie pnpm)
- **React**: verzia 19 (použij nové API ako createRoot)
- **MUI**: verzia 6 (framework pre componenty a themu)
- **Vite**: na build a dev server
- **Vitest**: na testovanie (natívna integrácia s Vite)
- **TypeScript**: strict mode enabled

### Projekt špecifiká:
- **Port**: Development server MUSÍ bežať na porte 3000 (CLAUDE.md:67)
- **Jazyk**: Kód v angličtine, dokumentácia môže byť v slovenčine
- **AI Certification**: Tento projekt je súčasťou AI certification cvičenia (CLAUDE.md:7)
  - Trackuj čas strávený s AI nástrojmi
  - Dokumentuj všetky použité prompty
  - Zaznamenávaj problémy a learnings

### Inicializácia projektu:
Pri prvom setup:
1. Vytvor Vite React + TypeScript projekt: `npm create vite@latest . -- --template react-ts`
2. Nainštaluj MUI: `npm install @mui/material @emotion/react @emotion/styled`
3. Nainštaluj MUI icons (ak potrebné): `npm install @mui/icons-material`
4. Nastav Vitest pre testing (natívna integrácia s Vite, žiadne extra nastavenia)
5. Uprav `vite.config.ts` aby server bežal na porte 3000
6. Vytvor základnú MUI theme v `src/theme/`

### Kontrola pred commitom:
- Projekt sa buildne bez errors: `npm run build`
- Testy prechádzajú: `npm test`
- Dev server beží na porte 3000: `npm run dev`
- TypeScript nemá errors: `npx tsc --noEmit`
