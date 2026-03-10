'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../../components/Navbar';
import { Users, Search, Shield, Trash2, CheckCircle2, XCircle } from 'lucide-react';

interface UserRow {
    uid: number;
    name: string;
    email: string;
    role: 'user' | 'mentor' | 'admin';
    created_at: string;
}

interface Toast {
    message: string;
    type: 'success' | 'error';
}

export default function AdminUsersPage() {
    const [users, setUsers] = useState<UserRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [authorized, setAuthorized] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');
    const [toast, setToast] = useState<Toast | null>(null);
    const [confirmDelete, setConfirmDelete] = useState<number | null>(null);
    const router = useRouter();

    useEffect(() => {
        checkAuth();
    }, []);

    async function checkAuth() {
        try {
            const res = await fetch('/api/auth/me');
            if (!res.ok) { router.push('/login'); return; }
            const data = await res.json();
            if (data.user?.role !== 'admin') { router.push('/dashboard'); return; }
            setAuthorized(true);
            fetchUsers();
        } catch {
            router.push('/login');
        }
    }

    async function fetchUsers() {
        const res = await fetch('/api/admin/users');
        const data = await res.json();
        setUsers(data.users || []);
        setLoading(false);
    }

    function showToast(message: string, type: 'success' | 'error' = 'success') {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    }

    async function handleRoleChange(uid: number, newRole: string) {
        try {
            const res = await fetch('/api/admin/users', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ uid, role: newRole }),
            });
            const data = await res.json();
            if (res.ok) {
                showToast(data.message);
                fetchUsers();
            } else {
                showToast(data.error || 'Failed to update role', 'error');
            }
        } catch {
            showToast('Failed to update role', 'error');
        }
    }

    async function handleDeleteUser(uid: number) {
        try {
            const res = await fetch('/api/admin/users', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ uid }),
            });
            const data = await res.json();
            if (res.ok) {
                showToast(data.message);
                fetchUsers();
            } else {
                showToast(data.error || 'Failed to delete user', 'error');
            }
        } catch {
            showToast('Failed to delete user', 'error');
        }
        setConfirmDelete(null);
    }

    function getRoleBadge(role: string) {
        const map: Record<string, string> = {
            user: 'badge-info',
            mentor: 'badge-primary',
            admin: 'badge-warning',
        };
        return <span className={`badge ${map[role] || ''}`}>{role}</span>;
    }

    const filteredUsers = users.filter((u) => {
        const matchesSearch = u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            u.email.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesRole = roleFilter === 'all' || u.role === roleFilter;
        return matchesSearch && matchesRole;
    });

    if (!authorized || loading) {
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
                        <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Users size={24} /> Manage Users
                        </h1>
                        <p className="page-subtitle">{users.length} users registered</p>
                    </div>

                    {/* Filters */}
                    <div className="card" style={{ marginBottom: '24px' }}>
                        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
                            <div style={{ flex: 1, minWidth: '250px', position: 'relative' }}>
                                <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                <input
                                    type="text"
                                    placeholder="Search by name or email..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="form-input"
                                    style={{ paddingLeft: '36px' }}
                                />
                            </div>
                            <select
                                value={roleFilter}
                                onChange={(e) => setRoleFilter(e.target.value)}
                                className="form-input"
                                style={{ width: '150px' }}
                            >
                                <option value="all">All Roles</option>
                                <option value="user">Users</option>
                                <option value="mentor">Mentors</option>
                                <option value="admin">Admins</option>
                            </select>
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                                Showing {filteredUsers.length} of {users.length}
                            </span>
                        </div>
                    </div>

                    {/* Users Table */}
                    <div className="table-wrapper">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Joined</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredUsers.map((user) => (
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
                                        <td>
                                            <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                                                {user.role !== 'admin' && (
                                                    <select
                                                        value={user.role}
                                                        onChange={(e) => handleRoleChange(user.uid, e.target.value)}
                                                        className="form-input"
                                                        style={{ width: '110px', padding: '4px 8px', fontSize: '0.82rem' }}
                                                    >
                                                        <option value="user">User</option>
                                                        <option value="mentor">Mentor</option>
                                                        <option value="admin">Admin</option>
                                                    </select>
                                                )}
                                                {user.role !== 'admin' && (
                                                    confirmDelete === user.uid ? (
                                                        <div style={{ display: 'flex', gap: '4px' }}>
                                                            <button className="btn btn-danger btn-sm" onClick={() => handleDeleteUser(user.uid)}>Confirm</button>
                                                            <button className="btn btn-outline btn-sm" onClick={() => setConfirmDelete(null)}>Cancel</button>
                                                        </div>
                                                    ) : (
                                                        <button
                                                            className="btn btn-danger btn-sm"
                                                            onClick={() => setConfirmDelete(user.uid)}
                                                            style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
                                                        >
                                                            <Trash2 size={12} />
                                                        </button>
                                                    )
                                                )}
                                                {user.role === 'admin' && (
                                                    <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                        <Shield size={12} /> Protected
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {filteredUsers.length === 0 && (
                        <div className="card" style={{ marginTop: '16px' }}>
                            <div className="empty-state">
                                <div className="empty-state-icon"><Search size={40} /></div>
                                <p className="empty-state-text">No users match your search</p>
                                <button className="btn btn-outline" onClick={() => { setSearchQuery(''); setRoleFilter('all'); }}>Clear filters</button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {toast && (
                <div className={`toast ${toast.type}`}>
                    {toast.type === 'success' ? <CheckCircle2 size={16} /> : <XCircle size={16} />} {toast.message}
                </div>
            )}
        </>
    );
}
