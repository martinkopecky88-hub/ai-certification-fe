# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a GitHub Dashboard application built with React and TypeScript. The project is part of an AI development certification exercise, tracking AI-assisted development workflow.

## Tech Stack

- **Framework:** React 19 with TypeScript
- **UI Library:** Material-UI (MUI) 6
- **Build Tool:** Vite
- **Testing:** Vitest
- **Package Manager:** npm
- **Development Server:** Port 3000

## Common Commands

```bash
# Install dependencies
npm install

# Start development server (on port 3000)
npm run dev

# Build for production
npm run build

# Run tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run linter
npm run lint
```

## Project Structure

The repository uses a structured workflow documentation approach:

- **INITIAL.md** - Contains the current feature requirements and implementation details
- **priloha-c-sablona.md** - AI workflow documentation template for tracking prompts, problems, and learnings
- **figma/** - Contains Figma design files (github-user-search-app.fig)
- **PRPs/** - Directory for Prompt-Response-Problem documentation

## Development Workflow

This project follows an AI-assisted development methodology where:

1. Each feature is documented with specific prompts and outcomes
2. Problems encountered are tracked with root cause analysis and solutions
3. Development time and AI tool usage is logged for certification purposes

When implementing features:
- Reference INITIAL.md for current requirements
- Use standard TypeScript and React best practices
- Follow MUI theming and component guidelines
- Document significant prompts and issues in priloha-c-sablona.md

## Configuration Notes

- **TypeScript:** Use standard tsconfig settings
- **Vite:** Standard Vite build configuration
- **Port:** Development server must run on port 3000
- **Language:** Documentation is in Slovak, code should use English

## Design References

Figma design files are located in the `figma/` directory. Reference these for UI implementation details.
