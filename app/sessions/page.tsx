'use client';

import { useState, useEffect, FormEvent } from 'react';
import Navbar from '../components/Navbar';
import { Calendar, ArrowRight, Check, X, CheckCircle2, XCircle, Video } from 'lucide-react';

interface User {
    uid: number;
    name: string;
    email: string;
    role: 'user' | 'mentor' | 'admin';
}

interface Session {
    session_id: number;
    mentor_id: number;
    user_id: number;
    session_date: string;
    session_time: string;
    status: string;
    meeting_link: string;
    notes: string;
    mentor_name?: string;
    user_name?: string;
    user_email?: string;
    company?: string;
}

interface Connection {
    id: number;
    mentor_name: string;
    company: string;
    mid: number;
    skills: string[];
}

interface Toast {
    message: string;
    type: 'success' | 'error';
}

export default function SessionsPage() {
    const [user, setUser] = useState<User | null>(null);
    const [sessions, setSessions] = useState<Session[]>([]);
    const [connections, setConnections] = useState<Connection[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [bookForm, setBookForm] = useState({ mentor_id: '', date: '', time: '', notes: '' });
    const [booking, setBooking] = useState(false);
    const [toast, setToast] = useState<Toast | null>(null);

    useEffect(() => {
        fetchData();
    }, []);

    async function fetchData() {
        const [meRes, sessRes, connRes] = await Promise.all([
            fetch('/api/auth/me'),
            fetch('/api/sessions'),
            fetch('/api/connections'),
        ]);
        const meData = await meRes.json();
        const sessData = await sessRes.json();
        const connData = await connRes.json();
        setUser(meData.user);
        setSessions(sessData.sessions || []);
        setConnections(connData.connections || []);
        setLoading(false);
    }

    function showToast(message: string, type: 'success' | 'error' = 'success') {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    }

    async function handleBook(e: FormEvent) {
        e.preventDefault();
        setBooking(true);
        const res = await fetch('/api/sessions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(bookForm),
        });
        if (res.ok) {
            showToast('Session requested!');
            setShowModal(false);
            setBookForm({ mentor_id: '', date: '', time: '', notes: '' });
            fetchData();
        } else {
            const data = await res.json();
            showToast(data.error || 'Failed to book session', 'error');
        }
        setBooking(false);
    }

    async function handleSessionAction(sessionId: number, status?: string, meetingLink?: string) {
        const body: Record<string, unknown> = { session_id: sessionId };
        if (status) body.status = status;
        if (meetingLink !== undefined) body.meeting_link = meetingLink;
        await fetch('/api/sessions', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });
        showToast(`Session ${status || 'updated'}!`);
        fetchData();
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

    function isInCallWindow(session: Session): boolean {
        if (session.status !== 'approved') return false;
        try {
            const d = new Date(session.session_date);
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            const dateStr = `${year}-${month}-${day}`;
            
            const sessionStart = new Date(`${dateStr}T${session.session_time}`);
            const now = new Date();
            const windowStart = new Date(sessionStart.getTime() - 2 * 60 * 1000);
            const windowEnd = new Date(sessionStart.getTime() + 30 * 60 * 1000);
            return now >= windowStart && now <= windowEnd;
        } catch { return false; }
    }

    if (loading) {
        return (
            <>
                <Navbar />
                <div className="page-wrapper"><div className="loading-page"><div className="loading-spinner"></div></div></div>
            </>
        );
    }

    const isMentor = user?.role === 'mentor';

    return (
        <>
            <Navbar />
            <div className="page-wrapper">
                <div className="container">
                    <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <h1 className="page-title">Sessions</h1>
                            <p className="page-subtitle">
                                {isMentor ? 'Manage your mentorship sessions' : 'View and book mentorship sessions'}
                            </p>
                        </div>
                        {!isMentor && (
                            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                                + Book Session
                            </button>
                        )}
                    </div>

                    {sessions.length === 0 ? (
                        <div className="card">
                            <div className="empty-state">
                                <div className="empty-state-icon"><Calendar size={40} /></div>
                                <p className="empty-state-text">No sessions yet</p>
                                <p className="empty-state-sub">
                                    {isMentor ? 'Sessions will appear here when users book with you' : 'Book a session with a connected mentor to get started'}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="table-wrapper">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>{isMentor ? 'Student' : 'Mentor'}</th>
                                        <th>Date</th>
                                        <th>Time</th>
                                        <th>Status</th>
                                        <th>Meeting Link</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {sessions.map((session) => (
                                        <tr key={session.session_id}>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                    <div className="session-avatar" style={{ width: '32px', height: '32px', fontSize: '0.75rem' }}>
                                                        {(isMentor ? session.user_name : session.mentor_name)?.[0]}
                                                    </div>
                                                    <div>
                                                        <div style={{ fontWeight: 600 }}>{isMentor ? session.user_name : session.mentor_name}</div>
                                                        {!isMentor && session.company && (
                                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{session.company}</div>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td>{new Date(session.session_date).toLocaleDateString()}</td>
                                            <td>{session.session_time?.slice(0, 5)}</td>
                                            <td>{getStatusBadge(session.status)}</td>
                                            <td>
                                                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                                                    {session.meeting_link && session.status !== 'completed' && (
                                                        <a href={session.meeting_link} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">Join <ArrowRight size={14} /></a>
                                                    )}
                                                    {isInCallWindow(session) && (
                                                        <a href={`/video/${session.session_id}`} className="btn btn-success btn-sm"><Video size={14} /> Start Call</a>
                                                    )}
                                                    {!session.meeting_link && !isInCallWindow(session) && (
                                                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>—</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td>
                                                {isMentor && session.status === 'pending' && (
                                                    <div style={{ display: 'flex', gap: '6px' }}>
                                                        <button className="btn btn-success btn-sm" onClick={() => handleSessionAction(session.session_id, 'approved')}><Check size={14} /></button>
                                                        <button className="btn btn-danger btn-sm" onClick={() => handleSessionAction(session.session_id, 'rejected')}><X size={14} /></button>
                                                    </div>
                                                )}
                                                {isMentor && session.status === 'approved' && (
                                                    <div style={{ display: 'flex', gap: '6px' }}>
                                                        <button className="btn btn-outline btn-sm" onClick={() => {
                                                            const link = prompt('Enter meeting link (Zoom/Google Meet):');
                                                            if (link) handleSessionAction(session.session_id, undefined, link);
                                                        }}>Add Link</button>
                                                        <button className="btn btn-success btn-sm" onClick={() => handleSessionAction(session.session_id, 'completed')}>Done</button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2 className="modal-title">Book a Session</h2>
                            <button className="modal-close" onClick={() => setShowModal(false)}><X size={16} /></button>
                        </div>

                        <form onSubmit={handleBook}>
                            <div className="form-group">
                                <label className="form-label">Select Mentor</label>
                                <select className="form-select" value={bookForm.mentor_id} onChange={(e) => setBookForm({ ...bookForm, mentor_id: e.target.value })} required>
                                    <option value="">Choose a mentor...</option>
                                    {connections.map((c) => (
                                        <option key={c.mid} value={c.mid}>{c.mentor_name} – {c.company}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Date</label>
                                <input type="date" className="form-input" value={bookForm.date} onChange={(e) => setBookForm({ ...bookForm, date: e.target.value })} required />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Time</label>
                                <input type="time" className="form-input" value={bookForm.time} onChange={(e) => setBookForm({ ...bookForm, time: e.target.value })} required />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Notes (optional)</label>
                                <textarea className="form-textarea" placeholder="What would you like to discuss?" value={bookForm.notes} onChange={(e) => setBookForm({ ...bookForm, notes: e.target.value })} />
                            </div>

                            <div className="modal-footer">
                                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary" disabled={booking}>
                                    {booking ? 'Booking...' : 'Book Session'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {toast && (
                <div className={`toast ${toast.type}`}>
                    {toast.type === 'success' ? <CheckCircle2 size={16} /> : <XCircle size={16} />} {toast.message}
                </div>
            )}
        </>
    );
}
