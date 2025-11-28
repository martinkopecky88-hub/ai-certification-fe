# GitHub User Search App

A modern GitHub user search application built with React and TypeScript, featuring a clean Material-UI design with dark/light theme support.

## Features

- Search GitHub users by username
- View detailed user profile information
- Dark/Light theme toggle with system preference detection
- Responsive design
- Error handling for invalid searches

## Tech Stack

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Material-UI (MUI) 6** - Component library and theming
- **Vite** - Build tool and dev server
- **Vitest** - Testing framework
- **GitHub REST API** - User data fetching

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd ai-certification-fe
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Available Scripts

- `npm run dev` - Start development server on port 3000
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm test` - Run tests
- `npm test -- --watch` - Run tests in watch mode
- `npm run lint` - Run ESLint

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── SearchBar/      # Search input component
│   ├── ThemeToggle/    # Dark/light theme toggle
│   └── UserProfile/    # User profile display
├── contexts/           # React contexts
│   └── ThemeContext/   # Theme management
├── pages/              # Page components
│   └── Dashboard/      # Main dashboard page
├── services/           # API and external services
│   └── api/           # GitHub API integration
├── theme/              # MUI theme configuration
├── types/              # TypeScript type definitions
├── App.tsx             # Root component
└── main.tsx           # Application entry point
```

## Theme System

The application uses Material-UI's theming system with custom design tokens:

- Theme mode is persisted in localStorage
- Falls back to system preference if no saved preference
- All styling is managed through MUI theme (no separate CSS files)

## API Usage

The app uses the GitHub REST API to fetch user data:
- Endpoint: `https://api.github.com/users/{username}`
- No authentication required for basic usage
- Rate limit: 60 requests per hour for unauthenticated requests

## Development Notes

This project is part of an AI development certification exercise, tracking AI-assisted development workflow. See `INITIAL.md` and `priloha-c-sablona.md` for detailed development documentation.

## License

This project is for educational purposes.
