'use client';

import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';

interface UserRow {
    uid: number;
    name: string;
    email: string;
    role: 'user' | 'mentor' | 'admin';
    created_at: string;
}

export default function AdminUsersPage() {
    const [users, setUsers] = useState<UserRow[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchUsers();
    }, []);

    async function fetchUsers() {
        const res = await fetch('/api/admin/users');
        const data = await res.json();
        setUsers(data.users || []);
        setLoading(false);
    }

    function getRoleBadge(role: string) {
        const map: Record<string, string> = {
            user: 'badge-info',
            mentor: 'badge-primary',
            admin: 'badge-warning',
        };
        return <span className={`badge ${map[role] || ''}`}>{role}</span>;
    }

    if (loading) {
        return (
            <>
                <Navbar />
                <div className="page-wrapper"><div className="loading-page"><div className="loading-spinner"></div></div></div>
            </>
        );
    }

    return (
        <>
            <Navbar />
            <div className="page-wrapper">
                <div className="container">
                    <div className="page-header">
                        <h1 className="page-title">Manage Users 👥</h1>
                        <p className="page-subtitle">{users.length} users registered</p>
                    </div>

                    <div className="table-wrapper">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Joined</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((user) => (
                                    <tr key={user.uid}>
                                        <td style={{ color: 'var(--text-muted)' }}>#{user.uid}</td>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <div className="session-avatar" style={{ width: '32px', height: '32px', fontSize: '0.75rem' }}>
                                                    {user.name?.[0]}
                                                </div>
                                                <span style={{ fontWeight: 600 }}>{user.name}</span>
                                            </div>
                                        </td>
                                        <td style={{ color: 'var(--text-secondary)' }}>{user.email}</td>
                                        <td>{getRoleBadge(user.role)}</td>
                                        <td style={{ color: 'var(--text-secondary)' }}>
                                            {new Date(user.created_at).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
    );
}
