# PRP: GitHub Dashboard - Project Initialization

**Feature:** Initialize React 19 + TypeScript + Vite + MUI 6 + Vitest project for GitHub Dashboard application

**Created:** 2025-11-28

**References:**
- INITIAL.md - Feature requirements
- CLAUDE.md - Project overview and tech stack
- figma/github-user-search-app.fig - Design reference

---

## Overview

Initialize a complete frontend development environment for a GitHub Dashboard application with the following tech stack:

- **Framework:** React 19 with TypeScript
- **UI Library:** Material-UI (MUI) v6
- **Build Tool:** Vite
- **Testing:** Vitest (NOT Jest - critical for ESM compatibility)
- **Package Manager:** npm
- **Dev Server Port:** 3000 (mandatory)

**Current State:** Empty repository (no package.json, no src/ directory)

**Goal:** Production-ready project setup with all configurations, ready for feature development

---

## Critical Context & Gotchas

### 🚨 Must-Know Issues for Success

#### 1. MUI v6 + React 19 Compatibility
**Note:** MUI v6 natively supports React 19. No special configuration or overrides needed.

#### 2. Use Vitest, NOT Jest
**Why:**
- Vite uses ESM modules natively
- Jest requires complex CommonJS transformation with babel-jest/ts-jest
- Vitest is 10-20x faster in watch mode
- Vitest shares same config/plugins as Vite (zero config needed)
- Jest-compatible API (almost drop-in replacement)

**Sources:**
- [Jest vs Vitest: Which Test Runner Should You Use in 2025?](https://medium.com/@ruverd/jest-vs-vitest-which-test-runner-should-you-use-in-2025-5c85e4f2bda9)
- [Vitest Documentation](https://vitest.dev/)

#### 3. Path Alias Configuration Location (2025)
**Critical:** In newer Vite projects with three-file tsconfig structure, path configurations MUST go in `tsconfig.app.json`, NOT `tsconfig.json`

Configure BOTH:
- `vite.config.ts` - For runtime resolution
- `tsconfig.app.json` - For TypeScript compilation

**Source:** [Best Practices for Using TypeScript in React with Vite](https://dev.to/oppaaaii/best-practices-for-using-typescript-in-react-with-vite-1dhf)

#### 3. React 19 Strict Mode Double Rendering
**Behavior:** In development, components mount → unmount → mount again. useEffect with `[]` deps runs twice.

**This is INTENTIONAL, not a bug.** Tests resilience for future React features.

**Solution:** DON'T disable Strict Mode. Implement proper cleanup:
```typescript
useEffect(() => {
  const controller = new AbortController();

  fetch('/api/data', { signal: controller.signal })
    .then(res => res.json())
    .then(data => setData(data));

  return () => controller.abort(); // Cleanup
}, []);
```

**Sources:**
- [React StrictMode Documentation](https://react.dev/reference/react/StrictMode)

#### 4. createRoot TypeScript Type Safety
**Problem:** `document.getElementById('root')` returns `HTMLElement | null`, causes TypeScript error with strictNullChecks.

**Solution:**
```typescript
const el = document.getElementById('root');
if (el === null) throw new Error('Root container missing in index.html');

const root = ReactDOM.createRoot(el);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

**Source:** [React createRoot with TypeScript](https://www.xjavascript.com/blog/react-create-root-typescript/)

#### 5. Use SWC Instead of Babel (2025 Standard)
**Performance:** SWC is 20-30x faster than Babel

**Plugin:** Use `@vitejs/plugin-react-swc` instead of `@vitejs/plugin-react`

**Source:** [Complete Guide to Setting Up React with TypeScript and Vite (2025)](https://medium.com/@robinviktorsson/complete-guide-to-setting-up-react-with-typescript-and-vite-2025-468f6556aaf2)

#### 6. TypeScript isolatedModules Required
**Must be true:** Vite uses esbuild which only performs transpilation without type information.

```json
{
  "compilerOptions": {
    "isolatedModules": true
  }
}
```

#### 7. All Emotion Dependencies Required
MUI needs ALL THREE packages:
```bash
npm install @mui/material @emotion/react @emotion/styled
```

Missing any causes runtime errors.

---

## Documentation References

### Official Documentation
1. **React 19:** https://react.dev
2. **MUI v6:** https://mui.com/material-ui/getting-started/
3. **MUI Theming:** https://mui.com/material-ui/customization/theming/
4. **Vite:** https://vite.dev/guide/
5. **Vite Server Options:** https://vite.dev/config/server-options
6. **Vitest:** https://vitest.dev/
7. **TypeScript:** https://www.typescriptlang.org/docs/
8. **React Testing Library:** https://testing-library.com/docs/react-testing-library/intro/

### Migration & Setup Guides
9. **MUI v5 to v6 Migration:** https://mui.com/material-ui/migration/upgrade-to-v6/
10. **MUI v6 Migration Guide (Refine):** https://refine.dev/docs/ui-integrations/material-ui/migration-guide/material-ui-v5-to-v6/
11. **Vitest vs Jest 2025:** https://medium.com/@ruverd/jest-vs-vitest-which-test-runner-should-you-use-in-2025-5c85e4f2bda9
12. **Vite + React + TypeScript 2025:** https://medium.com/@robinviktorsson/complete-guide-to-setting-up-react-with-typescript-and-vite-2025-468f6556aaf2
13. **React Testing Setup:** https://dev.to/kevinccbsg/react-testing-setup-vitest-typescript-react-testing-library-42c8
14. **Vite Path Aliases Fix:** https://blog.openreplay.com/vite-fix-failed-to-resolve-import-path-aliases/

---

## Implementation Blueprint

### Prerequisites
- Node.js 20.19+ or 22.12+
- npm (not yarn or pnpm)
- Empty repository (current state)

### Phase 1: Create Base Vite + React + TypeScript Project

**Task 1.1: Initialize Vite Project**
```bash
npm create vite@latest . -- --template react-ts
```

This creates:
- `package.json` with React 19 + TypeScript dependencies
- `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json` (three-file structure)
- `vite.config.ts` with basic configuration
- `src/` directory with sample App.tsx and main.tsx
- `index.html` entry point

**Task 1.2: Install Base Dependencies**
```bash
npm install
```

**Task 1.3: Verify Base Setup**
```bash
npm run dev
```
Expected: Server starts on default port (5173)

---

### Phase 2: Configure Port 3000 (Mandatory)

**Task 2.1: Update vite.config.ts**

Replace the plugin import and export with:
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    strictPort: true, // Exit if port 3000 already in use
  },
  preview: {
    port: 3001, // Different port for production preview
  },
})
```

**Changes:**
1. Use `@vitejs/plugin-react-swc` (comes with react-ts template)
2. Add `server.port: 3000`
3. Add `server.strictPort: true` to prevent auto-switching ports
4. Set preview port to 3001

**Task 2.2: Verify Port Configuration**
```bash
npm run dev
```
Expected output: `Local: http://localhost:3000/`

**Reference:** [Vite Server Options](https://vite.dev/config/server-options)

---

### Phase 3: Install and Configure MUI v6

**Task 3.1: Install MUI Packages**
```bash
npm install @mui/material @emotion/react @emotion/styled
npm install @mui/icons-material
```

**Packages:**
- `@mui/material` - Core MUI components
- `@emotion/react` - CSS-in-JS (required peer dependency)
- `@emotion/styled` - Styled components (required peer dependency)
- `@mui/icons-material` - Material Design icons (optional but useful)

**Note:** With React 19, no overrides are needed. MUI v6 supports React 19 natively.

**Task 3.2: Create MUI Theme Structure**

Create `src/theme/index.ts`:
```typescript
import { createTheme } from '@mui/material/styles';

// Hoist theme outside component for performance
const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
  typography: {
    fontFamily: [
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
    ].join(','),
  },
});

export default theme;
```

**Task 3.3: Update main.tsx with MUI Theme Provider**

Replace `src/main.tsx` content:
```typescript
import React from 'react'
import ReactDOM from 'react-dom/client'
import { ThemeProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import App from './App.tsx'
import theme from './theme'
import './index.css'

const el = document.getElementById('root')
if (el === null) throw new Error('Root container missing in index.html')

const root = ReactDOM.createRoot(el)
root.render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  </React.StrictMode>,
)
```

**Key changes:**
1. Proper null check for root element (TypeScript strict mode)
2. ThemeProvider wraps App
3. CssBaseline for consistent baseline styles
4. Theme imported from src/theme

**Task 3.4: Test MUI Integration**

Update `src/App.tsx` with MUI component:
```typescript
import { Button, Typography, Container } from '@mui/material'
import './App.css'

function App() {
  return (
    <Container>
      <Typography variant="h1" component="h1" gutterBottom>
        GitHub Dashboard
      </Typography>
      <Button variant="contained" color="primary">
        Test MUI Button
      </Button>
    </Container>
  )
}

export default App
```

**Task 3.5: Verify MUI Works**
```bash
npm run dev
```
Navigate to http://localhost:3000 - should see styled MUI components.

**References:**
- [MUI Installation](https://mui.com/material-ui/getting-started/installation/)
- [MUI Theming](https://mui.com/material-ui/customization/theming/)

---

### Phase 4: Install and Configure Vitest

**Task 4.1: Install Testing Dependencies**
```bash
npm install -D vitest jsdom @testing-library/react @testing-library/dom @testing-library/jest-dom @testing-library/user-event @types/node
```

**Packages:**
- `vitest` - Test runner (Jest-compatible API)
- `jsdom` - DOM environment for testing
- `@testing-library/react` - React component testing utilities
- `@testing-library/dom` - DOM testing utilities
- `@testing-library/jest-dom` - Custom Jest matchers for DOM
- `@testing-library/user-event` - User interaction simulation
- `@types/node` - Node.js type definitions (for path resolution)

**Task 4.2: Create Vitest Setup File**

Create `vitest.setup.ts` in root:
```typescript
import { expect, afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'
import * as matchers from '@testing-library/jest-dom/matchers'

expect.extend(matchers)

afterEach(() => {
  cleanup()
})
```

**Task 4.3: Update vite.config.ts with Test Configuration**

Update `vite.config.ts`:
```typescript
/// <reference types="vitest" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    strictPort: true,
  },
  preview: {
    port: 3001,
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './vitest.setup.ts',
  },
})
```

**Test configuration:**
- `globals: true` - No need to import describe/it/expect in tests
- `environment: 'jsdom'` - DOM environment for React components
- `setupFiles` - Points to vitest.setup.ts

**Task 4.4: Update TypeScript Configuration for Tests**

Edit `tsconfig.app.json` (NOT tsconfig.json):
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "types": ["vite/client", "vitest/globals", "@testing-library/jest-dom"],

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",

    /* Linting */
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"]
}
```

**Key addition:** `"types": ["vite/client", "vitest/globals", "@testing-library/jest-dom"]`

**Task 4.5: Add Test Scripts to package.json**

Add to scripts section:
```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "eslint .",
    "preview": "vite preview",
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:coverage": "vitest --coverage"
  }
}
```

**Task 4.6: Create Sample Test**

Create `src/App.test.tsx`:
```typescript
import { render, screen } from '@testing-library/react'
import { ThemeProvider } from '@mui/material/styles'
import App from './App'
import theme from './theme'

describe('App', () => {
  it('renders GitHub Dashboard heading', () => {
    render(
      <ThemeProvider theme={theme}>
        <App />
      </ThemeProvider>
    )

    const heading = screen.getByText(/GitHub Dashboard/i)
    expect(heading).toBeInTheDocument()
  })
})
```

**Task 4.7: Verify Tests Work**
```bash
npm test
```
Expected: Test passes

**References:**
- [Vitest Documentation](https://vitest.dev/)
- [React Testing Setup](https://dev.to/kevinccbsg/react-testing-setup-vitest-typescript-react-testing-library-42c8)

---

### Phase 5: Create Project Structure

**Task 5.1: Create Standard Directories**
```bash
mkdir -p src/components
mkdir -p src/pages
mkdir -p src/types
```

**Final structure:**
```
src/
├── components/     # Reusable UI components
├── pages/         # Page components
├── theme/         # MUI theme (already created)
│   └── index.ts
├── types/         # TypeScript type definitions
├── App.tsx        # Main App component
├── App.test.tsx   # App tests
├── main.tsx       # Entry point
├── index.css      # Global styles
└── vite-env.d.ts  # Vite type definitions
```

**Task 5.2: Create Type Definitions Directory**

Create `src/types/index.ts`:
```typescript
// Global type definitions
export interface User {
  id: string;
  login: string;
  avatar_url: string;
  // Add more GitHub user fields as needed
}

export interface Repository {
  id: number;
  name: string;
  full_name: string;
  description: string;
  // Add more repository fields as needed
}
```

**Reference:** Check `figma/github-user-search-app.fig` for data structure requirements.

---

### Phase 6: Configure Path Aliases (Optional but Recommended)

**Task 6.1: Update vite.config.ts with Aliases**
```typescript
/// <reference types="vitest" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@components': path.resolve(__dirname, './src/components'),
      '@pages': path.resolve(__dirname, './src/pages'),
      '@theme': path.resolve(__dirname, './src/theme'),
      '@types': path.resolve(__dirname, './src/types'),
    },
  },
  server: {
    port: 3000,
    strictPort: true,
  },
  preview: {
    port: 3001,
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './vitest.setup.ts',
  },
})
```

**Task 6.2: Update tsconfig.app.json with Path Mappings**

Add to compilerOptions:
```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"],
      "@components/*": ["./src/components/*"],
      "@pages/*": ["./src/pages/*"],
      "@theme/*": ["./src/theme/*"],
      "@types/*": ["./src/types/*"]
    },
    ...other options
  }
}
```

**Critical:** Paths go in `tsconfig.app.json`, NOT `tsconfig.json` for 2025 Vite projects.

**Task 6.3: Test Path Aliases**

Update an import in `src/App.tsx`:
```typescript
import theme from '@theme'  // Instead of './theme'
```

Verify it works: `npm run dev`

**References:**
- [Vite Path Aliases Fix](https://blog.openreplay.com/vite-fix-failed-to-resolve-import-path-aliases/)
- [Fixing Vite Aliasing Issues](https://medium.com/@ctrlaltmonique/fixing-vite-aliasing-issues-in-react-typescript-b4d007ed7e9b)

---

## Task Completion Checklist

Execute tasks in this order:

- [ ] **Phase 1:** Create base Vite + React + TypeScript project
  - [ ] Task 1.1: Initialize Vite project
  - [ ] Task 1.2: Install base dependencies
  - [ ] Task 1.3: Verify base setup

- [ ] **Phase 2:** Configure port 3000
  - [ ] Task 2.1: Update vite.config.ts
  - [ ] Task 2.2: Verify port configuration

- [ ] **Phase 3:** Install and configure MUI v6
  - [ ] Task 3.1: Install MUI packages
  - [ ] Task 3.2: Create theme structure
  - [ ] Task 3.3: Update main.tsx with ThemeProvider
  - [ ] Task 3.4: Test MUI integration in App.tsx
  - [ ] Task 3.5: Verify MUI works

- [ ] **Phase 4:** Install and configure Vitest
  - [ ] Task 4.1: Install testing dependencies
  - [ ] Task 4.2: Create vitest.setup.ts
  - [ ] Task 4.3: Update vite.config.ts with test config
  - [ ] Task 4.4: Update tsconfig.app.json with test types
  - [ ] Task 4.5: Add test scripts to package.json
  - [ ] Task 4.6: Create sample test
  - [ ] Task 4.7: Verify tests work

- [ ] **Phase 5:** Create project structure
  - [ ] Task 5.1: Create standard directories
  - [ ] Task 5.2: Create type definitions

- [ ] **Phase 6:** Configure path aliases (optional)
  - [ ] Task 6.1: Update vite.config.ts with aliases
  - [ ] Task 6.2: Update tsconfig.app.json with path mappings
  - [ ] Task 6.3: Test path aliases

---

## Validation Gates

After completing all tasks, run these commands to verify success:

### 1. TypeScript Type Checking
```bash
npx tsc --noEmit
```
**Expected:** No errors

### 2. Development Server
```bash
npm run dev
```
**Expected:**
- Server starts on http://localhost:3000/
- Browser shows GitHub Dashboard with MUI styled components
- No console errors

### 3. Production Build
```bash
npm run build
```
**Expected:**
- Build completes without errors
- Outputs to `dist/` directory

### 4. Tests
```bash
npm test
```
**Expected:**
- All tests pass
- Sample App test passes

### 5. Lint Check
```bash
npm run lint
```
**Expected:**
- No linting errors (or only warnings)

### 6. Hot Module Replacement (HMR)
While `npm run dev` is running:
- Edit `src/App.tsx`
- Save file
- **Expected:** Browser updates without full reload

---

## Success Criteria

Project initialization is complete when:

✅ All validation gates pass
✅ Dev server runs on port 3000
✅ MUI components render with theme
✅ Tests execute successfully
✅ TypeScript has no errors
✅ Production build succeeds
✅ No console errors in browser
✅ HMR works correctly

---

## Troubleshooting Common Issues

### Issue: Port 3000 already in use
**Solution:** Kill process on port 3000 or use different port temporarily:
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:3000 | xargs kill -9
```

### Issue: TypeScript error "Type 'null' is not assignable to type 'Element'"
**Solution:** Add null check for root element in main.tsx (covered in Task 3.3)

### Issue: Tests fail with "ReferenceError: expect is not defined"
**Solution:** Ensure `globals: true` in vite.config.ts test config and types in tsconfig.app.json

### Issue: Path aliases work in VS Code but fail at runtime
**Solution:** Configure BOTH vite.config.ts AND tsconfig.app.json (covered in Phase 6)

### Issue: React component renders twice in development
**Solution:** This is normal React 19 Strict Mode behavior (see Gotcha #3)

---

## Next Steps After Initialization

Once validation passes:

1. **Reference Design:** Open `figma/github-user-search-app.fig` to understand UI requirements
2. **Create Components:** Start building reusable components in `src/components/`
3. **Implement Pages:** Create page components in `src/pages/`
4. **API Integration:** Add GitHub API integration
5. **Document Progress:** Update `priloha-c-sablona.md` with prompts and learnings
6. **Create PRP:** Save implementation notes to `PRPs/` directory

**Reference:** See CLAUDE.md for development workflow and best practices.

---

## Quality Score

**Confidence Level: 9/10** for one-pass implementation success

**Rationale:**
- ✅ All critical gotchas documented with solutions
- ✅ Specific code snippets provided for tricky configurations
- ✅ Clear step-by-step task order
- ✅ Comprehensive documentation URLs
- ✅ Validation gates are executable
- ✅ Troubleshooting section for common issues
- ✅ References to existing project files (CLAUDE.md, INITIAL.md, figma/)
- ⚠️ -1 point: Figma design file specifics unknown (may need UI adjustments)

**Strengths:**
- Addresses all known 2025 best practices
- Vitest over Jest (critical for ESM)
- SWC over Babel (performance)
- React 19 patterns (createRoot, StrictMode)
- MUI v6 native React 19 support
- Path alias configuration for both Vite and TypeScript

**Risks:**
- Figma design may require specific MUI theme customizations
- GitHub API integration not covered (future PRP)

---

## References Summary

All documentation and sources used in this PRP:

1. https://react.dev
2. https://mui.com/material-ui/getting-started/
3. https://mui.com/material-ui/customization/theming/
4. https://mui.com/material-ui/migration/upgrade-to-v6/
5. https://vite.dev/guide/
6. https://vite.dev/config/server-options
7. https://vitest.dev/
8. https://testing-library.com/docs/react-testing-library/intro/
9. https://medium.com/@ruverd/jest-vs-vitest-which-test-runner-should-you-use-in-2025-5c85e4f2bda9
10. https://medium.com/@robinviktorsson/complete-guide-to-setting-up-react-with-typescript-and-vite-2025-468f6556aaf2
11. https://dev.to/kevinccbsg/react-testing-setup-vitest-typescript-react-testing-library-42c8
12. https://react.dev/reference/react/StrictMode
13. https://www.xjavascript.com/blog/react-create-root-typescript/
14. https://blog.openreplay.com/vite-fix-failed-to-resolve-import-path-aliases/

---

**End of PRP**
