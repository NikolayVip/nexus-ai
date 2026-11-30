# Nexus AI — Project Notes

## Run / Test
- Dev server: `cd /workspace/nexus-ai-fixed-project && npm run dev` (Vite, port 5173)
- Type check: `npx tsc --noEmit`
- Data tests: `npm run check:data` (82 tests)
- Build: `npm run build`

## Design System
- Premium EdTech palette: warm amber gold accent (#f59e0b) on deep midnight blue
- Design tokens in `src/styles/tokens.css`
- Global component styles in `src/styles/global.css` (buttons, cards, forms, modals)
- Layout/navigation in `src/components/layout/layout.css`

## Key Pages
- Dashboard: `src/pages/HomePage.tsx` + `src/features/dashboard/`
- Subjects: `src/pages/SubjectsPage.tsx`, `src/pages/SubjectPage.tsx`
- Lessons: `src/pages/LessonPage.tsx`
- Assignments: `src/pages/AssignmentsPage.tsx`
- Progress: `src/pages/ProgressPage.tsx`
- AI Tutor: `src/pages/TutorPage.tsx` + `src/features/tutor/`

## Notes
- Uses HashRouter for routing
- Progress stored in localStorage via `src/data/progress/browserStore.ts`
- All CSS uses CSS custom properties from tokens.css
- Buttons must use `.btn` classes (`.btn-primary`, `.btn-secondary`, `.btn-ghost`) to look like real buttons