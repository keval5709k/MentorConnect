'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../components/Navbar';
import { Users, Calendar, Clock, CheckCircle2, Inbox, GraduationCap, ArrowRight, Pencil, Check, X, ShieldCheck, Video } from 'lucide-react';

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

interface MentorProfile {
    mid: number;
    company: string;
    experience: number;
    bio: string;
    verified_by_admin: boolean;
    skills: string[];
}

interface Skill {
    sid: number;
    skill_name: string;
}

export default function DashboardPage() {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        fetchUser();
    }, []);

    async function fetchUser() {
        try {
            const res = await fetch('/api/auth/me');
            if (!res.ok) { router.push('/login'); return; }
            const data = await res.json();
            setUser(data.user);
            setLoading(false);
        } catch {
            router.push('/login');
        }
    }

    if (loading) {
        return (
            <>
                <Navbar />
                <div className="page-wrapper"><div className="loading-page"><div className="loading-spinner"></div></div></div>
            </>
        );
    }

    if (user!.role === 'mentor') return <MentorDashboard user={user!} />;
    return <UserDashboard user={user!} />;
}

function UserDashboard({ user }: { user: User }) {
    const [sessions, setSessions] = useState<Session[]>([]);
    const [connections, setConnections] = useState<Connection[]>([]);
    const [showBooking, setShowBooking] = useState(false);
    const [bookingMentor, setBookingMentor] = useState<Connection | null>(null);
    const [bookingDate, setBookingDate] = useState('');
    const [bookingTime, setBookingTime] = useState('');
    const [bookingNotes, setBookingNotes] = useState('');
    const [bookingLoading, setBookingLoading] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        fetchData();
    }, []);

    async function fetchData() {
        const [sessRes, connRes] = await Promise.all([
            fetch('/api/sessions'),
            fetch('/api/connections'),
        ]);
        const sessData = await sessRes.json();
        const connData = await connRes.json();
        setSessions(sessData.sessions || []);
        setConnections(connData.connections || []);
    }

    function showToast(message: string, type: 'success' | 'error' = 'success') {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    }

    function openBooking(conn: Connection) {
        setBookingMentor(conn);
        setBookingDate('');
        setBookingTime('');
        setBookingNotes('');
        setShowBooking(true);
    }

    async function handleBookSession() {
        if (!bookingMentor || !bookingDate || !bookingTime) return;
        setBookingLoading(true);
        try {
            const res = await fetch('/api/sessions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    mentor_id: bookingMentor.mid,
                    date: bookingDate,
                    time: bookingTime,
                    notes: bookingNotes,
                }),
            });
            if (res.ok) {
                showToast(`Session requested with ${bookingMentor.mentor_name}!`);
                fetchData();
            } else {
                const data = await res.json();
                showToast(data.error || 'Failed to book session', 'error');
            }
        } catch {
            showToast('Failed to book session', 'error');
        }
        setBookingLoading(false);
        setShowBooking(false);
    }

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const minDate = tomorrow.toISOString().split('T')[0];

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

    const upcomingSessions = sessions.filter((s) => s.status === 'approved');
    const pendingSessions = sessions.filter((s) => s.status === 'pending');

    return (
        <>
            <Navbar />
            <div className="page-wrapper">
                <div className="container">
                    <div className="page-header">
                        <h1 className="page-title">Welcome back, {user.name}</h1>
                        <p className="page-subtitle">Here&apos;s your mentorship overview</p>
                    </div>

                    <div className="dashboard-grid">
                        <div className="stat-card purple">
                            <div className="stat-icon"><Users size={28} /></div>
                            <div className="stat-value">{connections.length}</div>
                            <div className="stat-label">Connections</div>
                        </div>
                        <div className="stat-card teal">
                            <div className="stat-icon"><Calendar size={28} /></div>
                            <div className="stat-value">{upcomingSessions.length}</div>
                            <div className="stat-label">Upcoming Sessions</div>
                        </div>
                        <div className="stat-card pink">
                            <div className="stat-icon"><Clock size={28} /></div>
                            <div className="stat-value">{pendingSessions.length}</div>
                            <div className="stat-label">Pending Requests</div>
                        </div>
                        <div className="stat-card green">
                            <div className="stat-icon"><CheckCircle2 size={28} /></div>
                            <div className="stat-value">{sessions.filter((s) => s.status === 'completed').length}</div>
                            <div className="stat-label">Completed</div>
                        </div>
                    </div>

                    <div className="section-header">
                        <h2 className="section-title">Upcoming Sessions</h2>
                        <a href="/sessions" className="btn btn-outline btn-sm">View All</a>
                    </div>

                    {upcomingSessions.length === 0 ? (
                        <div className="card">
                            <div className="empty-state">
                                <div className="empty-state-icon"><Calendar size={40} /></div>
                                <p className="empty-state-text">No upcoming sessions</p>
                                <p className="empty-state-sub">
                                    <a href="/discover" style={{ color: 'var(--primary-light)' }}>Discover mentors</a> to book your first session
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {upcomingSessions.slice(0, 5).map((session) => (
                                <div key={session.session_id} className="session-card">
                                    <div className="session-avatar">{session.mentor_name?.[0] || 'M'}</div>
                                    <div className="session-info">
                                        <div className="session-name">{session.mentor_name}</div>
                                        <div className="session-meta">
                                            {new Date(session.session_date).toLocaleDateString()} at {session.session_time?.slice(0, 5)}
                                            {session.company && ` · ${session.company}`}
                                        </div>
                                    </div>
                                    <div className="session-actions">
                                        <span className="badge badge-success">Approved</span>
                                        {session.meeting_link && (
                                            <a href={session.meeting_link} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">Join <ArrowRight size={14} /></a>
                                        )}
                                        {isInCallWindow(session) && (
                                            <a href={`/video/${session.session_id}`} className="btn btn-success btn-sm"><Video size={14} /> Start Call</a>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {connections.length > 0 && (
                        <>
                            <div className="section-header" style={{ marginTop: '40px' }}>
                                <h2 className="section-title">Your Connections</h2>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
                                {connections.map((conn) => (
                                    <div key={conn.id} className="card">
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                                            <div className="session-avatar">{conn.mentor_name?.[0]}</div>
                                            <div>
                                                <div style={{ fontWeight: 600 }}>{conn.mentor_name}</div>
                                                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{conn.company}</div>
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '16px' }}>
                                            {conn.skills?.map((s) => (
                                                <span key={s} className="skill-tag" style={{ fontSize: '0.75rem', padding: '3px 10px' }}>{s}</span>
                                            ))}
                                        </div>
                                        <button className="btn btn-primary btn-sm" style={{ width: '100%' }} onClick={() => openBooking(conn)}>
                                            <Calendar size={14} /> Book Session
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* Booking Modal */}
            {showBooking && bookingMentor && (
                <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowBooking(false); }}>
                    <div className="modal">
                        <div className="modal-header">
                            <h3 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Calendar size={18} /> Book a Session</h3>
                            <button className="modal-close" onClick={() => setShowBooking(false)}><X size={16} /></button>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px', padding: '16px', background: 'rgba(108, 92, 231, 0.1)', borderRadius: 'var(--radius-md)' }}>
                            <div className="session-avatar" style={{ flexShrink: 0 }}>{bookingMentor.mentor_name?.[0]}</div>
                            <div>
                                <div style={{ fontWeight: 600 }}>{bookingMentor.mentor_name}</div>
                                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{bookingMentor.company}</div>
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Date</label>
                            <input className="form-input" type="date" value={bookingDate} min={minDate} onChange={(e) => setBookingDate(e.target.value)} />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Time</label>
                            <input className="form-input" type="time" value={bookingTime} onChange={(e) => setBookingTime(e.target.value)} />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Notes (optional)</label>
                            <textarea className="form-textarea" placeholder="What would you like to discuss?" value={bookingNotes} onChange={(e) => setBookingNotes(e.target.value)} rows={3} />
                        </div>

                        <div className="modal-footer">
                            <button className="btn btn-outline" onClick={() => setShowBooking(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={handleBookSession} disabled={!bookingDate || !bookingTime || bookingLoading}>
                                {bookingLoading ? 'Booking...' : 'Book Session'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {toast && (
                <div className={`toast ${toast.type}`}>
                    {toast.type === 'success' ? <CheckCircle2 size={16} /> : <X size={16} />} {toast.message}
                </div>
            )}
        </>
    );
}

function MentorDashboard({ user }: { user: User }) {
    const [profile, setProfile] = useState<MentorProfile | null>(null);
    const [sessions, setSessions] = useState<Session[]>([]);
    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState({ company: '', experience: 0, bio: '', skills: [] as string[] });
    const [allSkills, setAllSkills] = useState<Skill[]>([]);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    async function fetchData() {
        const [profRes, sessRes, skillsRes] = await Promise.all([
            fetch('/api/mentor/profile'),
            fetch('/api/sessions'),
            fetch('/api/skills'),
        ]);
        const profData = await profRes.json();
        const sessData = await sessRes.json();
        const skillsData = await skillsRes.json();
        setProfile(profData.profile);
        setSessions(sessData.sessions || []);
        setAllSkills(skillsData.skills || []);
        if (profData.profile) {
            setForm({
                company: profData.profile.company || '',
                experience: profData.profile.experience || 0,
                bio: profData.profile.bio || '',
                skills: profData.profile.skills || [],
            });
        }
    }

    async function saveProfile() {
        setSaving(true);
        await fetch('/api/mentor/profile', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(form),
        });
        setSaving(false);
        setEditing(false);
        fetchData();
    }

    async function handleSession(sessionId: number, status?: string, meetingLink?: string) {
        const body: Record<string, unknown> = { session_id: sessionId };
        if (status) body.status = status;
        if (meetingLink !== undefined) body.meeting_link = meetingLink;
        await fetch('/api/sessions', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });
        fetchData();
    }

    function toggleSkill(skillName: string) {
        setForm((prev) => ({
            ...prev,
            skills: prev.skills.includes(skillName)
                ? prev.skills.filter((s) => s !== skillName)
                : [...prev.skills, skillName],
        }));
    }

    const pendingSessions = sessions.filter((s) => s.status === 'pending');
    const approvedSessions = sessions.filter((s) => s.status === 'approved');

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

    return (
        <>
            <Navbar />
            <div className="page-wrapper">
                <div className="container">
                    <div className="page-header">
                        <h1 className="page-title">Mentor Dashboard</h1>
                        <p className="page-subtitle">
                            {profile?.verified_by_admin
                                ? <span className="badge badge-success"><ShieldCheck size={12} style={{ marginRight: '4px' }} /> Verified Mentor</span>
                                : <span className="badge badge-warning"><Clock size={12} style={{ marginRight: '4px' }} /> Pending Verification</span>
                            }
                        </p>
                    </div>

                    <div className="dashboard-grid">
                        <div className="stat-card purple">
                            <div className="stat-icon"><Inbox size={28} /></div>
                            <div className="stat-value">{pendingSessions.length}</div>
                            <div className="stat-label">Pending Requests</div>
                        </div>
                        <div className="stat-card teal">
                            <div className="stat-icon"><Calendar size={28} /></div>
                            <div className="stat-value">{approvedSessions.length}</div>
                            <div className="stat-label">Upcoming Sessions</div>
                        </div>
                        <div className="stat-card green">
                            <div className="stat-icon"><CheckCircle2 size={28} /></div>
                            <div className="stat-value">{sessions.filter((s) => s.status === 'completed').length}</div>
                            <div className="stat-label">Completed</div>
                        </div>
                    </div>

                    <div className="section-header">
                        <h2 className="section-title">Your Profile</h2>
                        <button className="btn btn-outline btn-sm" onClick={() => setEditing(!editing)}>
                            {editing ? 'Cancel' : <><Pencil size={14} /> Edit Profile</>}
                        </button>
                    </div>

                    <div className="card" style={{ marginBottom: '32px' }}>
                        {editing ? (
                            <div>
                                <div className="form-group">
                                    <label className="form-label">Company</label>
                                    <input className="form-input" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="e.g. Google" />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Experience (years)</label>
                                    <input className="form-input" type="number" min="0" value={form.experience} onChange={(e) => setForm({ ...form, experience: parseInt(e.target.value) || 0 })} />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Bio</label>
                                    <textarea className="form-textarea" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="Tell mentees about yourself..." />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Skills</label>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                        {allSkills.map((s) => (
                                            <button key={s.sid} className={`skill-tag ${form.skills.includes(s.skill_name) ? 'active' : ''}`} onClick={() => toggleSkill(s.skill_name)}>
                                                {s.skill_name}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <button className="btn btn-primary" onClick={saveProfile} disabled={saving}>
                                    {saving ? 'Saving...' : 'Save Profile'}
                                </button>
                            </div>
                        ) : (
                            <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
                                    <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 800, color: 'white' }}>
                                        {user.name?.[0]}
                                    </div>
                                    <div>
                                        <h3 style={{ fontSize: '1.3rem', fontWeight: 700 }}>{user.name}</h3>
                                        <p style={{ color: 'var(--text-secondary)' }}>{profile?.company || 'No company set'} · {profile?.experience || 0} years</p>
                                    </div>
                                </div>
                                <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>{profile?.bio || 'No bio yet. Edit your profile to add one!'}</p>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                    {profile?.skills?.map((s) => <span key={s} className="skill-tag">{s}</span>)}
                                    {(!profile?.skills || profile.skills.length === 0) && <span style={{ color: 'var(--text-muted)' }}>No skills added yet</span>}
                                </div>
                            </div>
                        )}
                    </div>

                    {pendingSessions.length > 0 && (
                        <>
                            <div className="section-header">
                                <h2 className="section-title">Session Requests</h2>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '32px' }}>
                                {pendingSessions.map((session) => (
                                    <div key={session.session_id} className="session-card">
                                        <div className="session-avatar">{session.user_name?.[0]}</div>
                                        <div className="session-info">
                                            <div className="session-name">{session.user_name}</div>
                                            <div className="session-meta">
                                                {new Date(session.session_date).toLocaleDateString()} at {session.session_time?.slice(0, 5)}
                                                {session.notes && ` — "${session.notes}"`}
                                            </div>
                                        </div>
                                        <div className="session-actions">
                                            <button className="btn btn-success btn-sm" onClick={() => handleSession(session.session_id, 'approved')}><Check size={14} /> Approve</button>
                                            <button className="btn btn-danger btn-sm" onClick={() => handleSession(session.session_id, 'rejected')}><X size={14} /> Reject</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}

                    <div className="section-header">
                        <h2 className="section-title">Upcoming Sessions</h2>
                    </div>
                    {approvedSessions.length === 0 ? (
                        <div className="card">
                            <div className="empty-state">
                                <div className="empty-state-icon"><Calendar size={40} /></div>
                                <p className="empty-state-text">No upcoming sessions</p>
                            </div>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {approvedSessions.map((session) => (
                                <div key={session.session_id} className="session-card">
                                    <div className="session-avatar">{session.user_name?.[0]}</div>
                                    <div className="session-info">
                                        <div className="session-name">{session.user_name}</div>
                                        <div className="session-meta">
                                            {new Date(session.session_date).toLocaleDateString()} at {session.session_time?.slice(0, 5)}
                                        </div>
                                    </div>
                                    <div className="session-actions">
                                        <span className="badge badge-success">Approved</span>
                                        {isInCallWindow(session) && (
                                            <a href={`/video/${session.session_id}`} className="btn btn-success btn-sm"><Video size={14} /> Start Call</a>
                                        )}
                                        <button className="btn btn-success btn-sm" onClick={() => {
                                            const link = prompt('Enter meeting link:');
                                            if (link) handleSession(session.session_id, undefined, link);
                                        }}>Add Link</button>
                                        <button className="btn btn-outline btn-sm" onClick={() => handleSession(session.session_id, 'completed')}>Complete</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
