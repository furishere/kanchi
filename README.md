<div align="center">

# kanchi

**A social space for things you can't say anywhere else.**

Share emotions, confessions, and thoughts anonymously. No likes to chase, no followers to count, no identity attached.

[Live demo](https://kanchii.vercel.app) · [Report a bug](https://github.com/furishere/kanchi/issues) · [Request a feature](https://github.com/furishere/kanchi/issues)

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-00E599?logo=postgresql&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38bdf8?logo=tailwindcss&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

</div>

---

## About

Kanchi is an anonymous emotional journaling platform. People write what they feel (lonely, anxious, grateful, guilty, hopeful) without performing for an audience.

Traditional social media rewards engagement. Kanchi removes identity from the conversation instead: every post and reply is shown publicly as plain **"Anonymous"**. There are no public usernames, handles, or per-post pseudonyms anywhere in the UI. The point is empathy, not popularity.

## Screenshots

| Landing | Feed | Profile |
| :---: | :---: | :---: |
| ![Landing page](public/pics/LandingPage.png) | ![Feed](public/pics/Feed.png) | ![Profile](public/pics/Profile.png) |

## Features

- **Anonymous posts**: share emotions and confessions with no public identity attached
- **Emotion-based feed**: filter the feed by how people are feeling
- **Trigger warnings**: authors can flag sensitive posts so readers opt in
- **Comments**: reply to posts, also shown anonymously
- **Username + password auth**: JWT sessions, passwords hashed with bcrypt
- **Profiles**: private profile page, edit your profile, delete your account
- **Light and dark themes**: monochrome design that follows the system setting
- **Responsive and distraction-free**: clean typography, minimal chrome

## Tech stack

| Layer | Tools |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS v4, next-themes, lucide-react |
| API | Next.js Route Handlers |
| Auth | JWT (`jose`, `jsonwebtoken`), `bcryptjs` |
| Database | PostgreSQL (Neon) via Prisma ORM with the `pg` driver adapter |
| Validation | Zod |
| Tooling | ESLint, pnpm |


## License

Released under the [MIT License](LICENSE).

---

<div align="center">

Made by [Hariom Mandal](https://github.com/furishere)

</div>