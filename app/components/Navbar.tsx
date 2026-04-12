'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useTheme } from './ThemeProvider';
import { Sun, Moon, RefreshCw } from 'lucide-react';

interface User {
    uid: number;
    name: string;
    email: string;
    role: 'user' | 'mentor' | 'admin';
}

interface NavLink {
    href: string;
    label: string;
}

export default function Navbar() {
    const [user, setUser] = useState<User | null>(null);
    const [menuOpen, setMenuOpen] = useState(false);
    const router = useRouter();
    const pathname = usePathname();
    const { theme, toggleTheme } = useTheme();

    useEffect(() => {
        fetchUser();
    }, []);

    async function fetchUser() {
        try {
            const res = await fetch('/api/auth/me');
            if (res.ok) {
                const data = await res.json();
                setUser(data.user);
            }
        } catch (e) {
            console.error(e);
        }
    }

    async function handleLogout() {
        await fetch('/api/auth/logout', { method: 'POST' });
        setUser(null);
        router.push('/');
    }

    function getInitials(name: string): string {
        return name?.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2) || '?';
    }

    function isActive(path: string): string {
        return pathname === path ? 'navbar-link active' : 'navbar-link';
    }

    const roleLinks: Record<string, NavLink[]> = {
        user: [
            { href: '/dashboard', label: 'Dashboard' },
            { href: '/discover', label: 'Discover' },
            { href: '/sessions', label: 'Sessions' },
        ],
        mentor: [
            { href: '/dashboard', label: 'Dashboard' },
            { href: '/sessions', label: 'Sessions' },
        ],
        admin: [
            { href: '/admin', label: 'Dashboard' },
            { href: '/admin/mentors', label: 'Mentors' },
            { href: '/admin/users', label: 'Users' },
            { href: '/admin/sessions', label: 'Sessions' },
        ],
    };

    const links = user ? (roleLinks[user.role] || []) : [];

    return (
        <nav className="navbar">
            <div className="navbar-inner">
                <a href="/" className="navbar-brand">
                    <span>Mentor</span>Connect
                </a>

                <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
                    {links.map((link) => (
                        <a key={link.href} href={link.href} className={isActive(link.href)}>
                            {link.label}
                        </a>
                    ))}
                </div>

                <div className="navbar-user">
                    <button
                        className="theme-toggle"
                        onClick={() => window.location.reload()}
                        title="Hard Refresh Page"
                        aria-label="Refresh page"
                        style={{ marginRight: '8px' }}
                    >
                        <RefreshCw size={18} />
                    </button>
                    <button
                        className="theme-toggle"
                        onClick={toggleTheme}
                        title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                        aria-label="Toggle theme"
                    >
                        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                    </button>
                    {user ? (
                        <>
                            <div className="navbar-avatar">{getInitials(user.name)}</div>
                            <button className="btn btn-outline btn-sm" onClick={handleLogout}>
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <a href="/login" className="btn btn-outline btn-sm">Login</a>
                            <a href="/register" className="btn btn-primary btn-sm">Sign Up</a>
                        </>
                    )}
                    <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
                        <span></span>
                        <span></span>
                        <span></span>
                    </button>
                </div>
            </div>
        </nav>
    );
}
