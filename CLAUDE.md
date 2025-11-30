# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start development server on http://localhost:3000
npm run build        # Build for production
npm run preview      # Preview production build
npx drizzle-kit push # Push schema changes to database
npx drizzle-kit generate # Generate migrations
```

## Architecture

This is a Nuxt 4 project management app with time tracking. Uses SQLite via Drizzle ORM.

### Tech Stack
- **Frontend**: Nuxt 4, Vue 3, TailwindCSS, shadcn-vue (new-york style), lucide-vue-next icons
- **Backend**: Nuxt server API routes, better-sqlite3, drizzle-orm
- **Database**: SQLite (`organizer.db` in project root)

### Structure
- `app/` - Nuxt app directory (Nuxt 4 structure)
  - `components/ui/` - shadcn-vue components
  - `components/{project,task,timer}/` - feature components
  - `composables/` - shared state and API calls (`useProjects`, `useTasks`, `useTimer`)
  - `pages/` - file-based routing
- `server/`
  - `api/` - REST endpoints following Nuxt convention (`[resource]/index.get.ts`, `[id].put.ts`, etc.)
  - `database/` - Drizzle schema and db instance

### Data Model
Projects contain Tasks. Tasks can have TimeEntries (for time tracking), Notes, and Attachments. See `server/database/schema.ts` for full schema.

### Patterns
- Composables use `useState` for shared reactive state across components
- API routes import `db` from `server/database` and use Drizzle query builder
- File uploads stored in `uploads/` directory
- Add new shadcn components with: `npx shadcn-vue@latest add <component>`
