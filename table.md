# Database Schema Tables

## Users Table
| Column Name | Data Type | Modifiers / Details |
| :--- | :--- | :--- |
| uid | INT | AUTO_INCREMENT, PRIMARY KEY |
| name | VARCHAR(100) | NOT NULL |
| email | VARCHAR(255) | NOT NULL, UNIQUE |
| password | VARCHAR(255) | NOT NULL |
| role | ENUM | 'user', 'mentor', 'admin', DEFAULT 'user' |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |

## MentorProfile Table
| Column Name | Data Type | Modifiers / Details |
| :--- | :--- | :--- |
| mid | INT | AUTO_INCREMENT, PRIMARY KEY |
| uid | INT | NOT NULL, UNIQUE, FOREIGN KEY (Users.uid) |
| company | VARCHAR(150) | DEFAULT '' |
| experience | INT | DEFAULT 0 |
| bio | TEXT | |
| verified_by_admin| BOOLEAN | DEFAULT FALSE |
| avatar_url | VARCHAR(500) | DEFAULT '' |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |

## Skills Table
| Column Name | Data Type | Modifiers / Details |
| :--- | :--- | :--- |
| sid | INT | AUTO_INCREMENT, PRIMARY KEY |
| skill_name | VARCHAR(100) | NOT NULL, UNIQUE |

## MentorSkills Table (Junction)
| Column Name | Data Type | Modifiers / Details |
| :--- | :--- | :--- |
| mid | INT | PRIMARY KEY, FOREIGN KEY (MentorProfile.mid) |
| sid | INT | PRIMARY KEY, FOREIGN KEY (Skills.sid) |

## Sessions Table
| Column Name | Data Type | Modifiers / Details |
| :--- | :--- | :--- |
| session_id | INT | AUTO_INCREMENT, PRIMARY KEY |
| mentor_id | INT | NOT NULL, FOREIGN KEY (MentorProfile.mid) |
| user_id | INT | NOT NULL, FOREIGN KEY (Users.uid) |
| session_date | DATE | NOT NULL |
| session_time | TIME | NOT NULL |
| status | ENUM | 'pending', 'approved', 'rejected', 'completed', DEFAULT 'pending' |
| meeting_link | VARCHAR(500) | DEFAULT '' |
| notes | TEXT | |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |

## Connections Table
| Column Name | Data Type | Modifiers / Details |
| :--- | :--- | :--- |
| id | INT | AUTO_INCREMENT, PRIMARY KEY |
| user_id | INT | NOT NULL, FOREIGN KEY (Users.uid) |
| mentor_id | INT | NOT NULL, FOREIGN KEY (MentorProfile.mid) |
| status | ENUM | 'pending', 'accepted', 'rejected', DEFAULT 'pending' |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |

## VideoSignaling Table
| Column Name | Data Type | Modifiers / Details |
| :--- | :--- | :--- |
| id | INT | AUTO_INCREMENT, PRIMARY KEY |
| session_id | INT | NOT NULL, FOREIGN KEY (Sessions.session_id) |
| sender_uid | INT | NOT NULL, FOREIGN KEY (Users.uid) |
| type | ENUM | 'offer', 'answer', 'ice-candidate', NOT NULL |
| payload | JSON | NOT NULL |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |
