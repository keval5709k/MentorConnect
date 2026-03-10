'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../../components/Navbar';
import { CalendarCheck, Search, Trash2, CheckCircle2, XCircle, Clock, Check, X } from 'lucide-react';

interface Session {
    session_id: number;
    session_date: string;
    session_time: string;
    status: string;
    meeting_link: string;
    notes: string;
    created_at: string;
    user_name: string;
    user_email: string;
    mentor_name: string;
    mentor_email: string;
}

interface Toast {
    message: string;
    type: 'success' | 'error';
}

export default function AdminSessionsPage() {
    const [sessions, setSessions] = useState<Session[]>([]);
    const [loading, setLoading] = useState(true);
    const [authorized, setAuthorized] = useState(false);
    const [statusFilter, setStatusFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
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
            fetchSessions();
        } catch {
            router.push('/login');
        }
    }

    async function fetchSessions() {
        try {
            const res = await fetch('/api/admin/sessions');
            const data = await res.json();
            setSessions(data.sessions || []);
        } catch {
            // ignore
        } finally {
            setLoading(false);
        }
    }

    function showToast(message: string, type: 'success' | 'error' = 'success') {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    }

    async function handleStatusChange(session_id: number, status: string) {
        try {
            const res = await fetch('/api/admin/sessions', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ session_id, status }),
            });
            const data = await res.json();
            if (res.ok) {
                showToast(data.message);
                fetchSessions();
            } else {
                showToast(data.error || 'Failed to update', 'error');
            }
        } catch {
            showToast('Failed to update session', 'error');
        }
    }

    async function handleDelete(session_id: number) {
        try {
            const res = await fetch('/api/admin/sessions', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ session_id }),
            });
            const data = await res.json();
            if (res.ok) {
                showToast(data.message);
                fetchSessions();
            } else {
                showToast(data.error || 'Failed to delete', 'error');
            }
        } catch {
            showToast('Failed to delete session', 'error');
        }
        setConfirmDelete(null);
    }

    function getStatusBadge(status: string) {
        const map: Record<string, string> = {
            pending: 'badge-warning',
            approved: 'badge-success',
            rejected: 'badge-danger',
            completed: 'badge-info',
        };
        return <span className={`badge ${map[status] || ''}`}>{status}</span>;
    }

    function getStatusIcon(status: string) {
        switch (status) {
            case 'pending': return <Clock size={14} />;
            case 'approved': return <Check size={14} />;
            case 'rejected': return <X size={14} />;
            case 'completed': return <CheckCircle2 size={14} />;
            default: return null;
        }
    }

    const filteredSessions = sessions.filter((s) => {
        const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
        const matchesSearch = searchQuery === '' ||
            s.user_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            s.mentor_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            s.user_email.toLowerCase().includes(searchQuery.toLowerCase()) ||
            s.mentor_email.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    const statusCounts = {
        all: sessions.length,
        pending: sessions.filter(s => s.status === 'pending').length,
        approved: sessions.filter(s => s.status === 'approved').length,
        rejected: sessions.filter(s => s.status === 'rejected').length,
        completed: sessions.filter(s => s.status === 'completed').length,
    };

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
                            <CalendarCheck size={24} /> Manage Sessions
                        </h1>
                        <p className="page-subtitle">{sessions.length} total sessions</p>
                    </div>

                    {/* Filters */}
                    <div className="card" style={{ marginBottom: '24px' }}>
                        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
                            <div style={{ flex: 1, minWidth: '250px', position: 'relative' }}>
                                <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                <input
                                    type="text"
                                    placeholder="Search by user or mentor name..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="form-input"
                                    style={{ paddingLeft: '36px' }}
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                {(['all', 'pending', 'approved', 'rejected', 'completed'] as const).map((status) => (
                                    <button
                                        key={status}
                                        onClick={() => setStatusFilter(status)}
                                        className={`btn btn-sm ${statusFilter === status ? 'btn-primary' : 'btn-outline'}`}
                                        style={{ textTransform: 'capitalize', display: 'flex', alignItems: 'center', gap: '4px' }}
                                    >
                                        {status} ({statusCounts[status]})
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Sessions Table */}
                    {filteredSessions.length > 0 ? (
                        <div className="table-wrapper">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Student</th>
                                        <th>Mentor</th>
                                        <th>Date & Time</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredSessions.map((session) => (
                                        <tr key={session.session_id}>
                                            <td style={{ color: 'var(--text-muted)' }}>#{session.session_id}</td>
                                            <td>
                                                <div>
                                                    <div style={{ fontWeight: 600 }}>{session.user_name}</div>
                                                    <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{session.user_email}</div>
                                                </div>
                                            </td>
                                            <td>
                                                <div>
                                                    <div style={{ fontWeight: 600 }}>{session.mentor_name}</div>
                                                    <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{session.mentor_email}</div>
                                                </div>
                                            </td>
                                            <td>
                                                <div>
                                                    <div style={{ fontWeight: 600 }}>{new Date(session.session_date).toLocaleDateString()}</div>
                                                    <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{session.session_time}</div>
                                                </div>
                                            </td>
                                            <td>{getStatusBadge(session.status)}</td>
                                            <td>
                                                <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                                                    <select
                                                        value={session.status}
                                                        onChange={(e) => handleStatusChange(session.session_id, e.target.value)}
                                                        className="form-input"
                                                        style={{ width: '120px', padding: '4px 8px', fontSize: '0.82rem' }}
                                                    >
                                                        <option value="pending">Pending</option>
                                                        <option value="approved">Approved</option>
                                                        <option value="rejected">Rejected</option>
                                                        <option value="completed">Completed</option>
                                                    </select>
                                                    {confirmDelete === session.session_id ? (
                                                        <div style={{ display: 'flex', gap: '4px' }}>
                                                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete(session.session_id)}>Confirm</button>
                                                            <button className="btn btn-outline btn-sm" onClick={() => setConfirmDelete(null)}>Cancel</button>
                                                        </div>
                                                    ) : (
                                                        <button
                                                            className="btn btn-danger btn-sm"
                                                            onClick={() => setConfirmDelete(session.session_id)}
                                                            style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
                                                        >
                                                            <Trash2 size={12} />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="card">
                            <div className="empty-state">
                                <div className="empty-state-icon"><CalendarCheck size={40} /></div>
                                <p className="empty-state-text">
                                    {searchQuery || statusFilter !== 'all' ? 'No sessions match your filters' : 'No sessions yet'}
                                </p>
                                {(searchQuery || statusFilter !== 'all') && (
                                    <button className="btn btn-outline" onClick={() => { setSearchQuery(''); setStatusFilter('all'); }}>
                                        Clear filters
                                    </button>
                                )}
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
