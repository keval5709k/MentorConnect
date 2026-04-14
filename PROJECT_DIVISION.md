# MentorConnect Project Division

Based on your team structure, here is the exact breakdown of files, folders, and responsibilities divided across the whole project:

### 1. 🚀 Meet: Deployment + Database
**Focus:** Infrastructure, environment configuration, database management, and deployment pipelines.
*   **`db/`** directory (`schema.sql`, `seed_fresh.ts`): Database schemas and seed data.
*   **`lib/db.ts`**: Database connection pool and client configurations.
*   **`next.config.mjs`**: Next.js framework configurations and optimizations.
*   **`package.json` & `package-lock.json`**: Dependencies and build scripts handling.
*   **`.env`**: Managing environment variables safely across different environments.
*   *Upcoming/Tasks:* Vercel/Render deployments, CI/CD pipelines (GitHub Actions), Docker setups.

### 2. 🔐 Keval: Authentication
**Focus:** Secure user login, session management, middleware, and route protection.
*   **`app/api/auth/`**: All authentication endpoints.
*   **`lib/auth.ts`**: Authentication utilities (hashing, JWT parsing, token generation).
*   **`middleware.ts`**: Next.js Edge Middleware for protecting specific routes based on user sessions.
*   *Tasks:* Handling JWT cookies, passwords via `bcryptjs`, and ensuring seamless role-based access.

### 3. 🎨 Daksh: Frontend (Internal Pages & Components)
**Focus:** The core logged-in application interfaces and structural styling.
*   **`app/dashboard/`**: Student and Mentor dashboard components.
*   **`app/admin/`**: Admin management panels.
*   **`app/discover/`**: Mentor search and listing flows.
*   **`app/sessions/`**: Mentoring session tracking pages.
*   **`app/video/`**: PeerJS WebRTC video call interface.
*   **`app/components/`**: All shared components (like Navbar, sidebars, cards, modals).
*   **`app/globals.css`** & **`app/layout.tsx`**: Base app layout and global styling configuration.

### 4. 🏠 Jahaan: Frontend (Public Pages)
**Focus:** The public-facing entry points, marketing, and onboarding flows.
*   **`app/page.tsx`**: Landing/Home page.
*   **`app/login/`**: User login interfaces.
*   **`app/register/`**: User sign-up/registration interfaces.
*   *Tasks:* Creating a welcoming, engaging homepage and ensuring the onboarding form logic maps perfectly into Keval's auth API.

### 5. ⚙️ Dhairya: Backend (Core APIs)
**Focus:** All business and data fetching logic outside of authentication.
*   **`app/api/admin/`**: Admin management operations.
*   **`app/api/connections/`**: Handling mentor-mentee connections.
*   **`app/api/mentor/`** & **`app/api/mentors/`**: Mentor profile operations.
*   **`app/api/sessions/`**: Booking and tracking mentoring sessions.
*   **`app/api/skills/`**: Fetching available skills for discoverability.
*   *Tasks:* Handling requests safely using standard response formats, data validation, and ensuring smooth interaction with Meet's database configurations.
