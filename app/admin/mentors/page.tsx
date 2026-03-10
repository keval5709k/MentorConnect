'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../../components/Navbar';
import { GraduationCap, Check, X, CheckCircle2, XCircle } from 'lucide-react';

interface Mentor {
    mid: number;
    uid: number;
    name: string;
    email: string;
    company: string;
    experience: number;
    bio: string;
    verified_by_admin: boolean;
    skills: string | null;
}

interface Toast {
    message: string;
    type: 'success' | 'error';
}

export default function AdminMentorsPage() {
    const [mentors, setMentors] = useState<Mentor[]>([]);
    const [loading, setLoading] = useState(true);
    const [authorized, setAuthorized] = useState(false);
    const [toast, setToast] = useState<Toast | null>(null);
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
            fetchMentors();
        } catch {
            router.push('/login');
        }
    }

    async function fetchMentors() {
        const res = await fetch('/api/admin/mentors');
        const data = await res.json();
        setMentors(data.mentors || []);
        setLoading(false);
    }

    function showToast(message: string, type: 'success' | 'error' = 'success') {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    }

    async function handleVerify(mid: number, verified: boolean) {
        await fetch('/api/admin/mentors', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ mid, verified }),
        });
        showToast(verified ? 'Mentor approved!' : 'Mentor rejected');
        fetchMentors();
    }

    const pending = mentors.filter((m) => !m.verified_by_admin);
    const verified = mentors.filter((m) => m.verified_by_admin);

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
                        <h1 className="page-title">Manage Mentors</h1>
                        <p className="page-subtitle">Verify and manage mentor profiles</p>
                    </div>

                    {pending.length > 0 && (
                        <>
                            <div className="section-header">
                                <h2 className="section-title">Pending Verification ({pending.length})</h2>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '40px' }}>
                                {pending.map((mentor) => (
                                    <div key={mentor.mid} className="card card-highlighted" style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                                        <div className="session-avatar" style={{ width: '48px', height: '48px' }}>
                                            {mentor.name?.[0]}
                                        </div>
                                        <div style={{ flex: 1, minWidth: '200px' }}>
                                            <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>{mentor.name}</div>
                                            <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                                {mentor.company || 'No company'} · {mentor.experience || 0} yrs · {mentor.email}
                                            </div>
                                            {mentor.bio && (
                                                <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '4px' }}>{mentor.bio}</div>
                                            )}
                                            {mentor.skills && (
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '8px' }}>
                                                    {mentor.skills.split(',').map((s) => (
                                                        <span key={s} className="skill-tag" style={{ fontSize: '0.72rem', padding: '2px 8px' }}>{s}</span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <button className="btn btn-success btn-sm" onClick={() => handleVerify(mentor.mid, true)}><Check size={14} /> Approve</button>
                                            <button className="btn btn-danger btn-sm" onClick={() => handleVerify(mentor.mid, false)}><X size={14} /> Reject</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}

                    <div className="section-header">
                        <h2 className="section-title">Verified Mentors ({verified.length})</h2>
                    </div>

                    {verified.length === 0 ? (
                        <div className="card">
                            <div className="empty-state">
                                <div className="empty-state-icon"><GraduationCap size={40} /></div>
                                <p className="empty-state-text">No verified mentors yet</p>
                            </div>
                        </div>
                    ) : (
                        <div className="table-wrapper">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Company</th>
                                        <th>Experience</th>
                                        <th>Skills</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {verified.map((mentor) => (
                                        <tr key={mentor.mid}>
                                            <td style={{ fontWeight: 600 }}>{mentor.name}</td>
                                            <td style={{ color: 'var(--text-secondary)' }}>{mentor.email}</td>
                                            <td>{mentor.company || '—'}</td>
                                            <td>{mentor.experience} yrs</td>
                                            <td>
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '3px' }}>
                                                    {mentor.skills ? mentor.skills.split(',').slice(0, 3).map((s) => (
                                                        <span key={s} className="skill-tag" style={{ fontSize: '0.7rem', padding: '2px 6px' }}>{s}</span>
                                                    )) : '—'}
                                                </div>
                                            </td>
                                            <td><span className="badge badge-success">Verified</span></td>
                                            <td>
                                                <button className="btn btn-danger btn-sm" onClick={() => handleVerify(mentor.mid, false)}>Revoke</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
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
