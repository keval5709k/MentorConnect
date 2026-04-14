# MentorConnect LaTeX Report Document

Below is the complete LaTeX source code for the DBMS Project Report. 

> [!NOTE]
> Please ensure you have an image file named `logo.png` in the exact same directory as your compiled `.tex` file so that the title page logo and the background watermark compile correctly!

```latex
\documentclass[12pt, a4paper]{article}

\usepackage[utf8]{inputenc}
\usepackage[margin=1in]{geometry}
\usepackage{graphicx}
\usepackage{background}
\usepackage{booktabs}
\usepackage{hyperref}
\usepackage{float}
\usepackage{titlesec}
\usepackage{xcolor}

% -------------------------
% Watermark Configuration
% -------------------------
\backgroundsetup{
    scale=1,
    color=black,
    opacity=0.07, % Very light opacity for watermark
    angle=0,
    position=current page.center,
    vshift=0cm,
    hshift=0cm,
    contents={%
        % This will place your college logo as a watermark on every page
        \includegraphics[width=0.7\textwidth]{logo.png} 
    }
}

\begin{document}

% -------------------------
% Title Page
% -------------------------
\begin{titlepage}
    \centering
    \vspace*{1cm}
    
    {\Huge\bfseries Database Management System Project\par}
    \vspace{0.8cm}
    
    {\huge\bfseries MentorConnect\par}
    \vspace{0.4cm}
    {\Large Peer-to-Peer Mentorship Platform\par}
    
    \vspace{1.5cm}
    % --- College Logo ---
    % Replace logo.png with your actual IIITV logo file
    \includegraphics[width=0.35\textwidth]{logo.png}\par 
    \vspace{1.5cm}
    
    {\large\bfseries Submitted By:\par}
    \vspace{0.5cm}
    % Team Members
    {\large Meet (Deployment \& Database) \\ 
    Keval (Authentication) \\ 
    Daksh (Frontend \& Shared Components) \\ 
    Jahaan (Public Frontend \& Onboarding) \\ 
    Dhairya (Backend Core APIs)\par}
    
    \vfill
    
    {\Large\bfseries Indian Institute of Information Technology, Vadodara\par}
    \vspace{0.5cm}
    {\large \today \par}
\end{titlepage}

\newpage
\tableofcontents
\newpage

% -------------------------
% Section 1: Introduction
% -------------------------
\section{Introduction}
MentorConnect is a comprehensive web platform designed to facilitate robust peer-to-peer mentorship. The platform allows students to connect seamlessly with experienced mentors, book mentoring sessions, and conduct one-on-one video calls to enhance their practical skills and career prospects. At its core, the system utilizes a tightly integrated Database Management System (DBMS) deployed on TiDB Cloud to maintain stateful relationships, user identities, bidirectional connections, and scheduling constraints.

% -------------------------
% Section 2: Objectives
% -------------------------
\section{Project Objectives}
\begin{itemize}
    \item \textbf{Schema Normalization:} Design and implement a scalable, normalized relational database schema (3NF) to minimize redundancy.
    \item \textbf{Data Integrity:} Ensure security and consistency regarding user credentials, access controls, and role definitions across the system.
    \item \textbf{Complex Relations:} Accurately map advanced application contexts, including the many-to-many ($M:N$) relationships between Mentors and respective Domain Skills.
    \item \textbf{Real-Time State Mapping:} Support seamless WebRTC peer-to-peer interactions by maintaining chronological real-time signaling configurations natively within the database.
\end{itemize}

% -------------------------
% Section 3: Entity-Relationship Model
% -------------------------
\section{Conceptual Schema Design}
The database's conceptual architecture is based on several essential entities that dynamically interact to form the mentorship system:
\begin{itemize}
    \item \textbf{Users:} The central authentication and identity entity storing encrypted credentials. Features a conditional 1:1 relationship with \texttt{MentorProfile}.
    \item \textbf{MentorProfile:} An extension entity securely storing professional specifications (companies, bios) specifically for users possessing the 'mentor' role.
    \item \textbf{Skills:} A centralized dictionary containing domain knowledge fields.
    \item \textbf{Sessions:} Transactional records detailing booked appointments between a Mentee (\texttt{Users}) and a Mentor (\texttt{MentorProfile}).
    \item \textbf{Connections:} Actionable requests representing relationship boundaries bridged between a User and their chosen Mentor.
    \item \textbf{VideoSignaling:} Ephemeral transactional data responsible for executing automated WebRTC session handshakes.
\end{itemize}

% -------------------------
% Section 4: Relational Schema
% -------------------------
\section{Relational Schema Breakdown}
Below is the strict relational breakdown of the primary tables mapped inside the SQL instance.

\subsection{Users Table}
\begin{table}[H]
    \centering
    \begin{tabular}{llp{6cm}}
    \toprule
    \textbf{Column Name} & \textbf{Data Type} & \textbf{Constraints / Details} \\
    \midrule
    uid & INT & PRIMARY KEY, AUTO\_INCREMENT \\
    name & VARCHAR(100) & NOT NULL \\
    email & VARCHAR(255) & UNIQUE, NOT NULL \\
    password & VARCHAR(255) & NOT NULL (Bcrypt Hash) \\
    role & ENUM & 'user', 'mentor', 'admin' \\
    created\_at & TIMESTAMP & DEFAULT CURRENT\_TIMESTAMP \\
    \bottomrule
    \end{tabular}
    \caption{Users Table Architecture}
\end{table}

\subsection{MentorProfile Master Table}
\begin{table}[H]
    \centering
    \begin{tabular}{llp{6cm}}
    \toprule
    \textbf{Column Name} & \textbf{Data Type} & \textbf{Constraints / Details} \\
    \midrule
    mid & INT & PRIMARY KEY, AUTO\_INCREMENT \\
    uid & INT & FOREIGN KEY $\rightarrow$ Users.uid, UNIQUE \\
    company & VARCHAR(150) & DEFAULT '' \\
    experience & INT & DEFAULT 0 \\
    bio & TEXT & Optional Descriptive Data \\
    verified\_by\_admin & BOOLEAN & DEFAULT FALSE \\
    avatar\_url & VARCHAR(500) & DEFAULT '' \\
    \bottomrule
    \end{tabular}
    \caption{MentorProfile Table Architecture}
\end{table}

\subsection{MentorSkills (Junction Mapping)}
This table specifically resolves the complex $M:N$ cardinality between the Mentors and the global Skills registry.
\begin{table}[H]
    \centering
    \begin{tabular}{llp{6cm}}
    \toprule
    \textbf{Column Name} & \textbf{Data Type} & \textbf{Constraints / Details} \\
    \midrule
    mid & INT & PRIMARY KEY, FOREIGN KEY $\rightarrow$ MentorProfile \\
    sid & INT & PRIMARY KEY, FOREIGN KEY $\rightarrow$ Skills \\
    \bottomrule
    \end{tabular}
    \caption{MentorSkills Junction Schema}
\end{table}

\subsection{Sessions Transactional Table}
\begin{table}[H]
    \centering
    \begin{tabular}{llp{6cm}}
    \toprule
    \textbf{Column Name} & \textbf{Data Type} & \textbf{Constraints / Details} \\
    \midrule
    session\_id & INT & PRIMARY KEY, AUTO\_INCREMENT \\
    mentor\_id & INT & FOREIGN KEY $\rightarrow$ MentorProfile.mid \\
    user\_id & INT & FOREIGN KEY $\rightarrow$ Users.uid \\
    session\_date & DATE & NOT NULL \\
    session\_time & TIME & NOT NULL \\
    status & ENUM & 'pending', 'approved', 'completed' \\
    \bottomrule
    \end{tabular}
    \caption{Sessions Table Architecture}
\end{table}

% -------------------------
% Section 5: Implementation Highlights
% -------------------------
\section{Database Implementation \& Performance}
\subsection{Referential Integrity Constraints}
The system universally utilizes \textbf{ON DELETE CASCADE} directives throughout the relational chains. This ensures strict garbage collection and prevents orphaned records. For instance, terminating a User natively triggers recursive destruction of their associated Mentor profile, pending sessions, historical signals, and cached connection requests.

\subsection{Data Safety \& Security Design}
Raw passwords are functionally disallowed in the database state space. Authentication strings are systematically obfuscated via bcrypt processing. Connections directly to the SQL domain are brokered exclusively via Next.js strictly-typed middleware, which significantly limits database exposure exclusively to safe application servers while abstracting SQL injection risks.

% -------------------------
% Section 6: Conclusion
% -------------------------
\section{Conclusion}
The underlying DBMS for MentorConnect successfully meets and exceeds operational definitions required for a collaborative networking platform. Through 3NF normalization, comprehensive relationship indexing, and fortified query handling mechanics, the designed infrastructure seamlessly facilitates demanding transactions—delivering rapid, error-free matching and communications across scale constraints securely.

\end{document}
```
