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
```

## EXAMPLES:

### Project Structure
**Existing Codebase Context:**
- **Entry point:** `src/main.tsx:12-18` - MUI ThemeProvider setup s CssBaseline
- **Current App:** `src/App.tsx` - Základný komponent s MUI Container, Typography a Button
- **Theme:** `src/theme/index.ts:4-24` - MUI theme definícia (treba upraviť podľa Figma farieb)
- **Types:** `src/types/index.ts:2-7` - Existujúca User interface (rozšíriť o GitHub API fields)
- **Vite config:** `vite.config.ts:8-15` - Path aliasy: @, @components, @pages, @theme, @types

**Odporúčaná štruktúra pre implementáciu:**
```
src/
  components/
    SearchBar/           # Nový komponent pre vyhľadávanie
    UserProfile/         # Nový komponent pre zobrazenie profilu
    ThemeToggle/         # Nový komponent pre prepínanie light/dark mode
  pages/
    Dashboard/           # Hlavná stránka s search a profile
  services/
    api/
      githubApi.ts       # API volania na GitHub API
  theme/
    index.ts             # Upraviť existujúci theme podľa Figma
  types/
    index.ts             # Rozšíriť existujúcu User interface
```

### API Layer
**GitHub API:**
- GET https://api.github.com/users/{username}
- **Response fields potrebné pre UI:**
  - `login` (username)
  - `avatar_url`
  - `name`
  - `bio`
  - `location`
  - `blog` (website)
  - `public_repos`
  - `followers`
  - `following`
  - `created_at` (join date)

**Implementácia:**
- Vytvor `src/services/api/githubApi.ts` pre API volania
- Rozšír `src/types/index.ts:2` User interface o GitHub API fields
- Použiť fetch API alebo axios (treba pridať do dependencies v `package.json`)

### Tests
**Testing setup (už nakonfigurované):**
- **Framework:** Vitest (`package.json:11-13`)
- **Test environment:** jsdom (`vite.config.ts:24-28`)
- **Testing Library:** React Testing Library (`package.json:28-30`)
- **Setup file:** `vitest.setup.ts` - cleanup a jest-dom matchers
- **Príklad testu:** `src/App.test.tsx:6-17` - render test s ThemeProvider wrapper

**Vytvor testy pre:**
1. **USE CASE testy:**
   - Search functionality - zadanie username, odoslanie requestu
   - Display data - zobrazenie všetkých properties (avatar, name, bio, location, website, stats, join date)
   - Error handling - user not found, API errors
   - Loading states

2. **Design testy (porovnanie s Figma):**
   - Light mode styling - farby, spacing, typography podľa Figma
   - Dark mode styling - farby, spacing, typography podľa Figma
   - Responsive design - mobile a desktop layouty
   - Typography - font sizes a weights podľa Figma Typography guidelines

**Testing best practices:**
- Použiť ThemeProvider wrapper ako v `src/App.test.tsx:8-11`
- Testovať s MUI theme kontextom
- Použiť screen queries z @testing-library/react
- Použiť user-event pre interakcie

## DOCUMENTATION:

**External Documentation:**
- [GitHub Users API](https://docs.github.com/en/rest/users/users#get-a-user)
- [MUI Documentation](https://mui.com/material-ui/getting-started/)
- [Vitest Documentation](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)

**Internal Documentation:**
- **CLAUDE.md** - Project overview, tech stack, common commands, development workflow
- **priloha-c-sablona.md** - AI workflow template pre dokumentovanie prompts a problems
- **PRPs/** - Directory pre Prompt-Response-Problem dokumentáciu

## OTHER CONSIDERATIONS:

### Stylovanie
**MUI Theme Configuration:**
- **Existujúci theme:** `src/theme/index.ts:4-24` - treba upraviť podľa Figma guidelines
- **Theme setup:** `src/main.tsx:14` - ThemeProvider už nakonfigurovaný s CssBaseline

**Figma Design System:**
- Pre stylovanie pouzit primarne MUI themu a podla styly zapracovat podla FIGMY:
	- **Color:** https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=1-313&t=22MjGHqnc3d7rVfA-4
	- **Typography:** https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=1-131&t=22MjGHqnc3d7rVfA-4
	- **Spacing:** https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=1-164&t=22MjGHqnc3d7rVfA-4
	- **Radius:** https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=1-251&t=22MjGHqnc3d7rVfA-4
	- **Logo:** https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=3-994&t=22MjGHqnc3d7rVfA-4
	- **Icons:** https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=5-134&t=22MjGHqnc3d7rVfA-4
	- **Profile:** https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=5-659&t=22MjGHqnc3d7rVfA-4
	- **Search:** https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=5-172&t=22MjGHqnc3d7rVfA-4
	- **Search bar - light mode:** https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=5-351&t=22MjGHqnc3d7rVfA-4
	- **Search bar - dark mode:** https://www.figma.com/design/CSKrPZ4ETBC5JY5zjRoTXn/github-user-search-app?node-id=5-587&t=22MjGHqnc3d7rVfA-4
    - Vytvorit aj Dark mode pomocou MUI theme.palette.mode ('light' | 'dark')

**MUI Icons:**
- **Package:** @mui/icons-material (`package.json:18`)
- Použiť pre search icon, location icon, website icon, atď.

### Testovacie podmienky
**Testing Framework:**
- **Pre testovanie pouzit Vitest** (nie jest) - už nakonfigurované v `package.json:11-13` a `vite.config.ts:24-28`
- **Commands:**
  - `npm test` - run tests
  - `npm test -- --watch` - watch mode
  - `npm run test:ui` - Vitest UI
  - `npm run test:coverage` - coverage report

**Otestovat:**
1. Funkcionalita - všetky use cases
2. Dizajn - porovnanie s Figma (light aj dark mode)
3. Responsive design - mobile a desktop
4. Error states - user not found, network errors
5. Loading states - počas API requestu

### Development Server
- **Port:** 3000 (nakonfigurované v `vite.config.ts:18-19`, strictPort: true)
- **Start command:** `npm run dev` (podľa `CLAUDE.md:25`)

### Path Aliases
**Používaj tieto aliasy pre importy** (nakonfigurované v `vite.config.ts:9-15`):
- `@/` - src directory
- `@components/` - src/components
- `@pages/` - src/pages
- `@theme/` - src/theme
- `@types/` - src/types

**Príklad importu:**
```typescript
import { User } from '@types'
import theme from '@theme'
import SearchBar from '@components/SearchBar'
```
