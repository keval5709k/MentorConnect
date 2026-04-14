# Entity Relationship Diagram

```mermaid
erDiagram
    Users {
        INT uid PK
        VARCHAR name
        VARCHAR email UK
        VARCHAR password
        ENUM role
        TIMESTAMP created_at
    }

    MentorProfile {
        INT mid PK
        INT uid FK
        VARCHAR company
        INT experience
        TEXT bio
        BOOLEAN verified_by_admin
        VARCHAR avatar_url
        TIMESTAMP created_at
    }

    Skills {
        INT sid PK
        VARCHAR skill_name UK
    }

    MentorSkills {
        INT mid PK
        INT sid PK
    }

    Sessions {
        INT session_id PK
        INT mentor_id FK
        INT user_id FK
        DATE session_date
        TIME session_time
        ENUM status
        VARCHAR meeting_link
        TEXT notes
        TIMESTAMP created_at
    }

    Connections {
        INT id PK
        INT user_id FK
        INT mentor_id FK
        ENUM status
        TIMESTAMP created_at
    }

    VideoSignaling {
        INT id PK
        INT session_id FK
        INT sender_uid FK
        ENUM type
        JSON payload
        TIMESTAMP created_at
    }

    Users ||--o| MentorProfile : "has profile (1:1)"
    Users ||--o{ Sessions : "books as mentee (1:N)"
    Users ||--o{ Connections : "requests connection (1:N)"
    Users ||--o{ VideoSignaling : "sends signal (1:N)"
    MentorProfile ||--o{ MentorSkills : "has skills (1:N)"
    Skills ||--o{ MentorSkills : "is assigned to mentors (1:N)"
    MentorProfile ||--o{ Sessions : "hosts session (1:N)"
    MentorProfile ||--o{ Connections : "receives connection request (1:N)"
    Sessions ||--o{ VideoSignaling : "has video signaling context (1:N)"
```
