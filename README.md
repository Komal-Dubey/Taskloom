# Taskloom

Project management for small teams. Plan work on a board, then open the Loom to see who is doing what, day by day.

## What it does

- **Teams:** sign up with your name and get a unique username. Invite people by username; they join after they accept. One person can be in many teams.
- **Board, List and Loom:** three views of the same tasks. Drag cards between columns, or drag a thread on the Loom to move its dates.
- **Loom:** one row per person, one thread per task, one colour per project.
- **Quick add:** type `Fix login @rahul tomorrow !high` and press Enter.
- **Blocked tasks:** a task can wait for another one. It cannot be finished before that one is done.
- **My work:** your tasks from every project, split into late, today and upcoming.
- **Standup:** yesterday, today and blocked, written from your real task history.
- **Search:** press Ctrl+K to jump to a page, project or task.
- Light and dark theme. Works on phone, tablet and desktop.

## Stack

Next.js (pages and API routes), TypeScript, Tailwind CSS, shadcn/ui, axios, MongoDB with Mongoose, dnd-kit. Login uses a signed httpOnly cookie, written by hand.

## Run it

1. `npm install`
2. Copy `.env.example` to `.env` and fill in both values. Keep `/taskloom` as the database name in `MONGO_URL`.
3. `npm run dev`, then open http://localhost:3000

To run it next to another app, use `npm run dev -- -p 3001`.

## Where things are

| Folder | What is inside |
| --- | --- |
| `app/(auth)` | Login and signup |
| `app/(app)` | Pages after login |
| `app/api` | API routes |
| `models` | User, Team, Project, Task, and a counter for rate limits |
| `lib` | Logic shared by pages and API routes |
| `components` | UI, grouped by feature |
| `hooks` | `use-tasks` keeps the board in sync and shows changes at once |

Some choices worth knowing:

- Every API route goes through `lib/api-route.ts`: rate limit first, then one place that turns errors into answers (`lib/errors.ts`).
- A card's position is a number between its two neighbours, so a drag saves one task, not the whole column.
- Dates are plain days (`2027-01-15`), so time zones never move a deadline.
- Teammates' changes appear within 8 seconds through polling. There are no websockets, so it runs on any host.

## Deploy on Vercel

Import the repository, add `MONGO_URL` and `JWT_SECRET`, and allow Vercel in MongoDB Atlas under Network Access.
