# MentorConnect: Project Summary & Architecture Detail

## 1. Project Overview
**MentorConnect** is a comprehensive, full-stack peer-to-peer mentorship platform designed to bridge the gap between students seeking guidance and experienced professionals offering mentorship. The primary objective of the platform is to facilitate seamless Mentees-Mentor interactions—allowing users to discover domain experts, request connections, book scheduled 1-on-1 sessions, and execute integrated, in-browser video calls without relying on third-party meeting software (like Zoom or Google Meet). 

## 2. Technology Stack
MentorConnect utilizes a modern, robust, and heavily decoupled cloud-based stack to guarantee stability and performance at scale:

*   **Frontend Framework**: Next.js 15 (App Router) combined with React 19.
*   **Language Ecosystem**: Fully typed using TypeScript to eliminate runtime errors.
*   **Styling Engine**: Global CSS tailored dynamically, producing a responsive, lightweight UI without relying heavily on bloated frameworks.
*   **Backend / API Layer**: Next.js Serverless API routes executing stateless functions on the Vercel/Node edge.
*   **Database**: **TiDB Cloud** (MySQL-compatible Distributed SQL Database) running remotely.
*   **Real-time Communication**: **PeerJS** integrating native WebRTC protocols for sub-second latency P2P video streaming.
*   **Authentication & Security**: Custom JWT (JSON Web Token) handling synchronized securely over Edge Middleware via `jose` and `bcryptjs`.

---

## 3. Core Features & Workflows

### A. Authentication & Identity Management
The platform isolates users into three specific roles: `user` (Mentee), `mentor`, and `admin`.
*   **Registration & Hashing:** When creating an account, plaintext passwords are obfuscated using salted bcrypt algorithms. 
*   **Middleware Protection:** Next.js `middleware.ts` runs on the edge to intercept all requests, preventing unauthorized users from accessing routes like `/dashboard`, `/admin`, or `/video`.
*   **Mentor Onboarding:** Standard users can be upgraded or have internal profiles generated as Mentors via the `MentorProfile` tables, giving them options to log experience, company ties, and biography metrics.

### B. Discoverability & Connections
*   **Skill Junctions:** Mentors map natively to an evolving database of Skills (e.g., "Machine Learning", "System Design") via an $M:N$ junction table. This enables complex parameterized search functionality.
*   **Connection Requests:** Mentees can "swipe right" or send direct connection requests to Mentors. The relationship remains `pending` until the Mentor explicitly accepts it, which then enables session booking authorizations.

### C. Mentorship Sessions & Scheduling
*    Mentees can book sessions with connected Mentors by requesting specific dates and times.
*   State mappings track the session from `pending` -> `approved` -> `completed` (or `rejected`).
*   Approved sessions trigger the generation of a unique meeting context necessary to fire the WebRTC signals.

### D. Native Video Calling (WebRTC)
A standout feature of the project is the homegrown peer-to-peer WebRTC video system.
*   The `VideoSignaling` database handles the handshake protocol (passing `offers`, `answers`, and `ice-candidates`) between the two clients.
*   Once signaling completes, a direct peer-to-peer pipeline is established via PeerJS, meaning the dense video/audio packet data flows directly between the two users, removing server bottleneck overhead and arbitrary duration limits imposed by freemium third-party APIs.

---

## 4. Database Schema Lifecycle
Operating on TiDB Cloud via standard SQL protocols:
1.  **Users:** The anchor table handling root identity data.
2.  **MentorProfile:** Extends the `Users` table structurally (1:1) with specialized mentoring data (such as whether they are `verified_by_admin`).
3.  **Skills & MentorSkills:** Dictates domain specialities that administrators can seed, scaling safely infinitely.
4.  **Sessions:** Retains transactional data about mentor-mentee engagements.
5.  **Connections:** A directional relationship tracker bridging Users and Mentors.
6.  **VideoSignaling:** Highly volatile, ephemeral data utilizing a `JSON` payload column tailored specifically to coordinate live WebRTC connections.
*All foreign keys utilize `ON CASCADE DELETE` semantics to eliminate orphaned rows completely upon user deletion.*

---

## 5. Team Execution Division
Building this infrastructure relies on strict segregation of system responsibilities:
1.  **Deployment + Database (Meet):** Responsible for the physical schema, seed logics (`db/seed_fresh.ts`), environment scaling (`next.config.mjs`), and CI/CD operations safely pushing to Render/Vercel.
2.  **Authentication (Keval):** The gatekeeper building the secure login APIs, JWT generation pipelines, and edge session verifications.
3.  **Frontend Layouts & WebRTC (Daksh):** Managing the intricate logged-in user state architectures, structural elements, and the complex video manipulation interfaces inside `/app/video/`.
4.  **Public Frontend (Jahaan):** Controlling the unauthenticated flows encompassing marketing hero pages and user-friendly login/registration flows.
5.  **Core APIs (Dhairya):** Building the robust Next.js API endpoints (`app/api/...`) driving session scheduling, search querying, and connection mutations reliably.

## 6. Conclusion
MentorConnect is designed not purely as a basic CRUD application, but as a technically sophisticated peer networking tool. It addresses complicated system design paradigms—such as manual WebRTC handshaking over stateless servers, complex normalized database schemas deployed across the cloud, and custom JWT edge-middleware routing.
