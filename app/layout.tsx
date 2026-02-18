import './globals.css';
import { ReactNode } from 'react';

export const metadata = {
    title: 'MentorConnect – Find Your Perfect Mentor',
    description: 'Connect with verified mentors, alumni, and professionals. Discover mentors through our swipe-based system, book sessions, and accelerate your career growth.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        <html lang="en">
            <body>
                {children}
            </body>
        </html>
    );
}
