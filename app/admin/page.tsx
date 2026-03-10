'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../components/Navbar';
import { Users, GraduationCap, Clock, Calendar, CalendarCheck, ArrowRight, TrendingUp, Activity } from 'lucide-react';

interface RecentUser {
    uid: number;
    name: string;
    email: string;
    role: string;
    created_at: string;
}

interface RecentSession {
    session_id: number;
    session_date: string;
    session_time: string;
    status: string;
    user_name: string;
    mentor_name: string;
}

interface Stats {
    totalUsers: number;
    totalMentors: number;
    pendingMentors: number;
    totalSessions: number;
    completedSessions: number;
    approvedSessions: number;
    pendingSessions: number;
    recentUsers: RecentUser[];
    recentSessions: RecentSession[];
}

export default function AdminDashboard() {
    const [stats, setStats] = useState<Stats | null>(null);
    const [loading, setLoading] = useState(true);
    const [authorized, setAuthorized] = useState(false);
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
            fetchStats();
        } catch {
            router.push('/login');
        }
    }

    async function fetchStats() {
        try {
            const res = await fetch('/api/admin/stats');
            if (!res.ok) { router.push('/dashboard'); return; }
            const data: Stats = await res.json();
            setStats(data);
        } catch {
            // ignore
        } finally {
            setLoading(false);
        }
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

    function getRoleBadge(role: string) {
        const map: Record<string, string> = {
            user: 'badge-info',
            mentor: 'badge-primary',
            admin: 'badge-warning',
        };
        return <span className={`badge ${map[role] || ''}`}>{role}</span>;
    }

    if (!authorized || loading || !stats) {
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
                        <h1 className="page-title">Admin Dashboard</h1>
                        <p className="page-subtitle">Platform overview and management</p>
                    </div>

                    {/* Stats Grid */}
                    <div className="dashboard-grid">
                        <div className="stat-card purple">
                            <div className="stat-icon"><Users size={28} /></div>
                            <div className="stat-value">{stats.totalUsers}</div>
                            <div className="stat-label">Total Users</div>
                        </div>
                        <div className="stat-card teal">
                            <div className="stat-icon"><GraduationCap size={28} /></div>
                            <div className="stat-value">{stats.totalMentors}</div>
                            <div className="stat-label">Total Mentors</div>
                        </div>
                        <div className="stat-card pink">
                            <div className="stat-icon"><Clock size={28} /></div>
                            <div className="stat-value">{stats.pendingMentors}</div>
                            <div className="stat-label">Pending Mentors</div>
                        </div>
                        <div className="stat-card green">
                            <div className="stat-icon"><Calendar size={28} /></div>
                            <div className="stat-value">{stats.totalSessions}</div>
                            <div className="stat-label">Total Sessions</div>
                        </div>
                    </div>

                    {/* Quick Actions + Session Stats */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '32px' }}>
                        <div className="card">
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <TrendingUp size={18} /> Quick Actions
                            </h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                <a href="/admin/mentors" className="btn btn-outline" style={{ justifyContent: 'flex-start', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <GraduationCap size={16} /> Manage Mentors
                                    {stats.pendingMentors > 0 && (
                                        <span className="badge badge-warning" style={{ marginLeft: 'auto' }}>{stats.pendingMentors} pending</span>
                                    )}
                                </a>
                                <a href="/admin/users" className="btn btn-outline" style={{ justifyContent: 'flex-start', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Users size={16} /> Manage Users
                                </a>
                                <a href="/admin/sessions" className="btn btn-outline" style={{ justifyContent: 'flex-start', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <CalendarCheck size={16} /> Manage Sessions
                                    {stats.pendingSessions > 0 && (
                                        <span className="badge badge-warning" style={{ marginLeft: 'auto' }}>{stats.pendingSessions} pending</span>
                                    )}
                                </a>
                            </div>
                        </div>

                        <div className="card">
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Activity size={18} /> Session Stats
                            </h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ color: 'var(--text-secondary)' }}>Pending</span>
                                    <span style={{ fontWeight: 700, color: 'var(--warning)' }}>{stats.pendingSessions}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ color: 'var(--text-secondary)' }}>Approved (Active)</span>
                                    <span style={{ fontWeight: 700, color: 'var(--success)' }}>{stats.approvedSessions}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ color: 'var(--text-secondary)' }}>Completed</span>
                                    <span style={{ fontWeight: 700, color: 'var(--info)' }}>{stats.completedSessions}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: '12px' }}>
                                    <span style={{ fontWeight: 600 }}>Total</span>
                                    <span style={{ fontWeight: 700 }}>{stats.totalSessions}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Recent Activity */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                        <div className="card">
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Users size={18} /> Recent Users
                            </h3>
                            {stats.recentUsers.length > 0 ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    {stats.recentUsers.map((u) => (
                                        <div key={u.uid} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div className="session-avatar" style={{ width: '36px', height: '36px', fontSize: '0.8rem' }}>
                                                {u.name?.[0]}
                                            </div>
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{u.name}</div>
                                                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.email}</div>
                                            </div>
                                            {getRoleBadge(u.role)}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No users yet</p>
                            )}
                            <a href="/admin/users" style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '16px', fontSize: '0.88rem', color: 'var(--primary)', fontWeight: 600 }}>
                                View all users <ArrowRight size={14} />
                            </a>
                        </div>

                        <div className="card">
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Calendar size={18} /> Recent Sessions
                            </h3>
                            {stats.recentSessions.length > 0 ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    {stats.recentSessions.map((s) => (
                                        <div key={s.session_id} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                                                    {s.user_name} → {s.mentor_name}
                                                </div>
                                                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                                                    {new Date(s.session_date).toLocaleDateString()} at {s.session_time}
                                                </div>
                                            </div>
                                            {getStatusBadge(s.status)}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No sessions yet</p>
                            )}
                            <a href="/admin/sessions" style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '16px', fontSize: '0.88rem', color: 'var(--primary)', fontWeight: 600 }}>
                                View all sessions <ArrowRight size={14} />
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
