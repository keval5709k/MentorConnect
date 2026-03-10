import './globals.css';
import { ReactNode } from 'react';
import ThemeProvider from './components/ThemeProvider';

export const metadata = {
    title: 'MentorConnect – Find Your Perfect Mentor',
    description: 'Connect with verified mentors, alumni, and professionals. Discover mentors through our swipe-based system, book sessions, and accelerate your career growth.',
};

// Inline script to prevent flash of wrong theme (runs before React hydrates)
const themeScript = `
  (function() {
    try {
      var t = localStorage.getItem('mc-theme');
      if (!t) t = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', t);
    } catch(e) {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  })();
`;

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        <html lang="en" data-theme="dark" suppressHydrationWarning>
            <head>
                <script dangerouslySetInnerHTML={{ __html: themeScript }} />
            </head>
            <body>
                <ThemeProvider>
                    {children}
                </ThemeProvider>
            </body>
        </html>
    );
}
