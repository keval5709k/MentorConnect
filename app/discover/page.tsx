'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Navbar from '../components/Navbar';
import { Search, Calendar, X, Heart, CheckCircle2, XCircle, Sparkles, Keyboard } from 'lucide-react';

interface Mentor {
    mid: number;
    name: string;
    company: string;
    experience: number;
    bio: string;
    avatar_url: string;
    skills: string[];
}

interface Skill {
    sid: number;
    skill_name: string;
}

interface Toast {
    message: string;
    type: 'success' | 'error';
}

export default function DiscoverPage() {
    const [mentors, setMentors] = useState<Mentor[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [skills, setSkills] = useState<Skill[]>([]);
    const [selectedSkill, setSelectedSkill] = useState('');
    const [minExperience, setMinExperience] = useState('');
    const [loading, setLoading] = useState(true);
    const [swipeDirection, setSwipeDirection] = useState<string | null>(null);
    const [toast, setToast] = useState<Toast | null>(null);
    const [showBooking, setShowBooking] = useState(false);
    const [bookingMentor, setBookingMentor] = useState<Mentor | null>(null);
    const [bookingDate, setBookingDate] = useState('');
    const [bookingTime, setBookingTime] = useState('');
    const [bookingNotes, setBookingNotes] = useState('');
    const [bookingLoading, setBookingLoading] = useState(false);
    const cardRef = useRef<HTMLDivElement>(null);
    const dragStart = useRef({ x: 0, y: 0 });
    const dragOffset = useRef({ x: 0, y: 0 });
    const isDragging = useRef(false);

    const fetchMentors = useCallback(async () => {
        setLoading(true);
        const params = new URLSearchParams();
        if (selectedSkill) params.set('skill', selectedSkill);
        if (minExperience) params.set('experience', minExperience);

        const res = await fetch(`/api/mentors?${params}`);
        const data = await res.json();
        setMentors(data.mentors || []);
        setCurrentIndex(0);
        setLoading(false);
    }, [selectedSkill, minExperience]);

    useEffect(() => {
        fetchMentors();
        fetchSkills();
    }, [fetchMentors]);

    // Keyboard shortcuts
    useEffect(() => {
        function handleKeyDown(e: KeyboardEvent) {
            if (showBooking) return; // Don't handle when modal is open
            if (e.key === 'ArrowRight' || e.key === 'Enter') {
                e.preventDefault();
                handleSwipe('connect');
            } else if (e.key === 'ArrowLeft' || e.key === 'Escape') {
                e.preventDefault();
                handleSwipe('skip');
            }
        }
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    });

    async function fetchSkills() {
        const res = await fetch('/api/skills');
        const data = await res.json();
        setSkills(data.skills || []);
    }

    function showToast(message: string, type: 'success' | 'error' = 'success') {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    }

    async function handleSwipe(action: 'connect' | 'skip') {
        if (currentIndex >= mentors.length) return;
        const mentor = mentors[currentIndex];

        setSwipeDirection(action === 'connect' ? 'right' : 'left');

        await fetch('/api/connections', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ mentor_id: mentor.mid, action }),
        });

        setTimeout(() => {
            setSwipeDirection(null);
            setCurrentIndex((prev) => prev + 1);

            if (action === 'connect') {
                setBookingMentor(mentor);
                setShowBooking(true);
                showToast(`Connected with ${mentor.name}!`, 'success');
            } else {
                showToast(`Skipped ${mentor.name}`, 'error');
            }
        }, 300);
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
                showToast(`Session requested with ${bookingMentor.name}!`, 'success');
            } else {
                const data = await res.json();
                showToast(data.error || 'Failed to book session', 'error');
            }
        } catch {
            showToast('Failed to book session', 'error');
        }

        setBookingLoading(false);
        closeBookingModal();
    }

    function closeBookingModal() {
        setShowBooking(false);
        setBookingMentor(null);
        setBookingDate('');
        setBookingTime('');
        setBookingNotes('');
    }

    function handleMouseDown(e: React.MouseEvent) {
        isDragging.current = true;
        dragStart.current = { x: e.clientX, y: e.clientY };
        if (cardRef.current) cardRef.current.style.transition = 'none';
    }

    function handleMouseMove(e: React.MouseEvent) {
        if (!isDragging.current || !cardRef.current) return;
        dragOffset.current = {
            x: e.clientX - dragStart.current.x,
            y: e.clientY - dragStart.current.y,
        };
        const rotation = dragOffset.current.x * 0.1;
        cardRef.current.style.transform = `translateX(${dragOffset.current.x}px) translateY(${dragOffset.current.y}px) rotate(${rotation}deg)`;

        const likeOverlay = cardRef.current.querySelector('.swipe-overlay.like') as HTMLElement | null;
        const nopeOverlay = cardRef.current.querySelector('.swipe-overlay.nope') as HTMLElement | null;
        if (likeOverlay) likeOverlay.style.opacity = String(Math.min(dragOffset.current.x / 100, 1));
        if (nopeOverlay) nopeOverlay.style.opacity = String(Math.min(-dragOffset.current.x / 100, 1));
    }

    function handleMouseUp() {
        if (!isDragging.current || !cardRef.current) return;
        isDragging.current = false;
        cardRef.current.style.transition = 'transform 0.3s ease';

        if (dragOffset.current.x > 100) {
            handleSwipe('connect');
        } else if (dragOffset.current.x < -100) {
            handleSwipe('skip');
        } else {
            cardRef.current.style.transform = 'translateX(0) translateY(0) rotate(0)';
            const likeOverlay = cardRef.current.querySelector('.swipe-overlay.like') as HTMLElement | null;
            const nopeOverlay = cardRef.current.querySelector('.swipe-overlay.nope') as HTMLElement | null;
            if (likeOverlay) likeOverlay.style.opacity = '0';
            if (nopeOverlay) nopeOverlay.style.opacity = '0';
        }
        dragOffset.current = { x: 0, y: 0 };
    }

    function handleTouchStart(e: React.TouchEvent) {
        const touch = e.touches[0];
        isDragging.current = true;
        dragStart.current = { x: touch.clientX, y: touch.clientY };
        if (cardRef.current) cardRef.current.style.transition = 'none';
    }

    function handleTouchMove(e: React.TouchEvent) {
        if (!isDragging.current || !cardRef.current) return;
        const touch = e.touches[0];
        dragOffset.current = {
            x: touch.clientX - dragStart.current.x,
            y: touch.clientY - dragStart.current.y,
        };
        const rotation = dragOffset.current.x * 0.1;
        cardRef.current.style.transform = `translateX(${dragOffset.current.x}px) translateY(${dragOffset.current.y}px) rotate(${rotation}deg)`;

        const likeOverlay = cardRef.current.querySelector('.swipe-overlay.like') as HTMLElement | null;
        const nopeOverlay = cardRef.current.querySelector('.swipe-overlay.nope') as HTMLElement | null;
        if (likeOverlay) likeOverlay.style.opacity = String(Math.min(dragOffset.current.x / 100, 1));
        if (nopeOverlay) nopeOverlay.style.opacity = String(Math.min(-dragOffset.current.x / 100, 1));
    }

    function handleTouchEnd() {
        handleMouseUp();
    }

    // Get tomorrow's date as min for booking
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const minDate = tomorrow.toISOString().split('T')[0];

    const currentMentor = mentors[currentIndex];

    return (
        <>
            <Navbar />
            <div className="page-wrapper">
                <div className="container">
                    <div className="page-header">
                        <h1 className="page-title">Discover Mentors</h1>
                        <p className="page-subtitle">Swipe right to connect, left to skip</p>
                    </div>

                    <div className="swipe-container">
                        {/* Filter Sidebar */}
                        <div className="swipe-sidebar">
                            <div className="card">
                                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}><Search size={16} /> Filters</h3>

                                <div className="filter-section">
                                    <div className="filter-title">Skill</div>
                                    <select className="form-select" value={selectedSkill} onChange={(e) => setSelectedSkill(e.target.value)}>
                                        <option value="">All Skills</option>
                                        {skills.map((s) => (
                                            <option key={s.sid} value={s.skill_name}>{s.skill_name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="filter-section">
                                    <div className="filter-title">Min. Experience</div>
                                    <select className="form-select" value={minExperience} onChange={(e) => setMinExperience(e.target.value)}>
                                        <option value="">Any</option>
                                        <option value="1">1+ years</option>
                                        <option value="3">3+ years</option>
                                        <option value="5">5+ years</option>
                                        <option value="10">10+ years</option>
                                    </select>
                                </div>

                                <button className="btn btn-outline btn-sm" style={{ width: '100%' }} onClick={() => { setSelectedSkill(''); setMinExperience(''); }}>
                                    Clear Filters
                                </button>

                                <div style={{ marginTop: '24px', padding: '16px', background: 'rgba(108, 92, 231, 0.1)', borderRadius: 'var(--radius-md)' }}>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                        <strong style={{ color: 'var(--text-primary)' }}>{mentors.length - currentIndex}</strong> mentors remaining
                                    </div>
                                </div>

                                <div style={{ marginTop: '16px', padding: '12px', fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                                    <strong style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}><Keyboard size={14} /> Shortcuts</strong><br />
                                    → or Enter = Connect<br />
                                    ← or Esc = Skip
                                </div>
                            </div>
                        </div>

                        {/* Card Stack */}
                        <div className="swipe-main">
                            {loading ? (
                                <div className="loading-page"><div className="loading-spinner"></div></div>
                            ) : currentMentor ? (
                                <>
                                    <div className="card-stack">
                                        {mentors[currentIndex + 2] && (
                                            <div className="swipe-card" style={{ transform: 'scale(0.9) translateY(20px)', opacity: 0.3, zIndex: 1, pointerEvents: 'none' }}>
                                                <div className="swipe-card-header"></div>
                                            </div>
                                        )}
                                        {mentors[currentIndex + 1] && (
                                            <div className="swipe-card" style={{ transform: 'scale(0.95) translateY(10px)', opacity: 0.5, zIndex: 2, pointerEvents: 'none' }}>
                                                <div className="swipe-card-header"></div>
                                            </div>
                                        )}

                                        <div
                                            ref={cardRef}
                                            className="swipe-card"
                                            style={{
                                                zIndex: 3,
                                                transform: swipeDirection === 'right' ? 'translateX(150%) rotate(30deg)' :
                                                    swipeDirection === 'left' ? 'translateX(-150%) rotate(-30deg)' : 'none',
                                                transition: swipeDirection ? 'transform 0.3s ease' : undefined,
                                            }}
                                            onMouseDown={handleMouseDown}
                                            onMouseMove={handleMouseMove}
                                            onMouseUp={handleMouseUp}
                                            onMouseLeave={handleMouseUp}
                                            onTouchStart={handleTouchStart}
                                            onTouchMove={handleTouchMove}
                                            onTouchEnd={handleTouchEnd}
                                        >
                                            <div className="swipe-overlay like">CONNECT</div>
                                            <div className="swipe-overlay nope">SKIP</div>

                                            <div className="swipe-card-header">
                                                <div className="swipe-card-avatar">
                                                    {currentMentor.avatar_url ? (
                                                        // eslint-disable-next-line @next/next/no-img-element
                                                        <img
                                                            src={currentMentor.avatar_url}
                                                            alt={currentMentor.name}
                                                            style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                                                        />
                                                    ) : (
                                                        currentMentor.name?.split(' ').map((w) => w[0]).join('').slice(0, 2)
                                                    )}
                                                </div>
                                            </div>
                                            <div className="swipe-card-body">
                                                <div className="swipe-card-name">{currentMentor.name}</div>
                                                <div className="swipe-card-company">{currentMentor.company || 'Independent'}</div>
                                                <div className="swipe-card-experience">{currentMentor.experience} years of experience</div>
                                                <div className="swipe-card-bio">{currentMentor.bio || 'No bio available'}</div>
                                                <div className="swipe-card-skills">
                                                    {currentMentor.skills?.map((s) => (
                                                        <span key={s} className="skill-tag" style={{ fontSize: '0.75rem', padding: '3px 10px' }}>{s}</span>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="swipe-actions">
                                        <button className="swipe-btn pass" onClick={() => handleSwipe('skip')}><X size={28} /></button>
                                        <button className="swipe-btn connect" onClick={() => handleSwipe('connect')}><Heart size={28} /></button>
                                    </div>
                                </>
                            ) : (
                                <div className="card" style={{ width: '100%', maxWidth: '400px' }}>
                                    <div className="empty-state">
                                        <div className="empty-state-icon"><Search size={40} /></div>
                                        <p className="empty-state-text">No more mentors to discover</p>
                                        <p className="empty-state-sub">Try adjusting your filters or refresh to see skipped mentors</p>
                                        <button className="btn btn-primary" style={{ marginTop: '16px' }} onClick={() => fetchMentors()}>
                                            Refresh Mentors
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Session Booking Modal */}
            {showBooking && bookingMentor && (
                <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) closeBookingModal(); }}>
                    <div className="modal">
                        <div className="modal-header">
                            <h3 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Calendar size={18} /> Book a Session</h3>
                            <button className="modal-close" onClick={closeBookingModal}><X size={16} /></button>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px', padding: '16px', background: 'rgba(108, 92, 231, 0.1)', borderRadius: 'var(--radius-md)' }}>
                            <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'white', fontSize: '1.1rem', flexShrink: 0, overflow: 'hidden' }}>
                                {bookingMentor.avatar_url ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={bookingMentor.avatar_url} alt={bookingMentor.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                ) : (
                                    bookingMentor.name?.[0]
                                )}
                            </div>
                            <div>
                                <div style={{ fontWeight: 600 }}>{bookingMentor.name}</div>
                                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                    {bookingMentor.company} · {bookingMentor.experience}yr experience
                                </div>
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Date</label>
                            <input
                                className="form-input"
                                type="date"
                                value={bookingDate}
                                min={minDate}
                                onChange={(e) => setBookingDate(e.target.value)}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Time</label>
                            <input
                                className="form-input"
                                type="time"
                                value={bookingTime}
                                onChange={(e) => setBookingTime(e.target.value)}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Notes (optional)</label>
                            <textarea
                                className="form-textarea"
                                placeholder="What would you like to discuss?"
                                value={bookingNotes}
                                onChange={(e) => setBookingNotes(e.target.value)}
                                rows={3}
                            />
                        </div>

                        <div className="modal-footer">
                            <button className="btn btn-outline" onClick={closeBookingModal}>
                                Skip for now
                            </button>
                            <button
                                className="btn btn-primary"
                                onClick={handleBookSession}
                                disabled={!bookingDate || !bookingTime || bookingLoading}
                            >
                                {bookingLoading ? 'Booking...' : 'Book Session'}
                            </button>
                        </div>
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
