'use client';

import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { Users, GraduationCap, Clock, Calendar } from 'lucide-react';

interface Stats {
    totalUsers: number;
    totalMentors: number;
    pendingMentors: number;
    totalSessions: number;
    completedSessions: number;
    approvedSessions: number;
}

export default function AdminDashboard() {
    const [stats, setStats] = useState<Stats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    async function fetchStats() {
        const res = await fetch('/api/admin/stats');
        const data: Stats = await res.json();
        setStats(data);
        setLoading(false);
    }

    if (loading || !stats) {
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
                            <div className="stat-label">Pending Verification</div>
                        </div>
                        <div className="stat-card green">
                            <div className="stat-icon"><Calendar size={28} /></div>
                            <div className="stat-value">{stats.totalSessions}</div>
                            <div className="stat-label">Total Sessions</div>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                        <div className="card">
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '20px' }}>Quick Actions</h3>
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
                            </div>
                        </div>

                        <div className="card">
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '20px' }}>Session Stats</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ color: 'var(--text-secondary)' }}>Approved (Active)</span>
                                    <span style={{ fontWeight: 700, color: 'var(--success)' }}>{stats.approvedSessions}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ color: 'var(--text-secondary)' }}>Completed</span>
                                    <span style={{ fontWeight: 700, color: 'var(--info)' }}>{stats.completedSessions}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ color: 'var(--text-secondary)' }}>Total</span>
                                    <span style={{ fontWeight: 700 }}>{stats.totalSessions}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
