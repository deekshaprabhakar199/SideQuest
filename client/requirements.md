## Packages
framer-motion | Complex animations for XP bars, modal entries, and quest completion effects
canvas-confetti | Celebration effects when completing quests or leveling up
@types/canvas-confetti | Types for the confetti library
date-fns | Formatting dates for streak and history display

## Notes
Auth is handled by the backend auth service.
Frontend checks /api/auth/user (via use-auth hook).
401 responses should redirect to landing page.
Quest completion triggers confetti.
