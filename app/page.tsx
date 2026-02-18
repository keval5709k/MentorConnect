'use client';

import Navbar from './components/Navbar';

export default function LandingPage() {
    return (
        <>
            <Navbar />
            <main>
                {/* Hero Section */}
                <section className="hero">
                    <div className="container">
                        <div className="hero-content">
                            <div className="hero-badge">🚀 The #1 Mentorship Platform</div>
                            <h1 className="hero-title">
                                Find Your Perfect{' '}
                                <span className="gradient-text">Mentor</span> &amp; Accelerate Growth
                            </h1>
                            <p className="hero-description">
                                Connect with verified industry professionals and alumni. Discover mentors through our
                                intuitive swipe system, book sessions, and transform your career trajectory.
                            </p>
                            <div className="hero-buttons">
                                <a href="/register" className="btn btn-primary btn-lg">
                                    Get Started Free →
                                </a>
                                <a href="/login" className="btn btn-outline btn-lg">
                                    Sign In
                                </a>
                            </div>
                        </div>

                        <div className="hero-visual">
                            <div className="floating-card">
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700, color: 'white' }}>JD</div>
                                    <div>
                                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>John Doe</div>
                                        <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Senior Engineer @ Google</div>
                                    </div>
                                </div>
                            </div>

                            <div className="floating-card">
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <span style={{ fontSize: '1.2rem' }}>✅</span>
                                    <div>
                                        <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>Session Booked</div>
                                        <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Tomorrow at 3:00 PM</div>
                                    </div>
                                </div>
                            </div>

                            <div className="floating-card">
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <span style={{ fontSize: '1.2rem' }}>⭐</span>
                                    <div>
                                        <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>500+ Mentors</div>
                                        <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Verified Professionals</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Features Section */}
                <section className="features-section">
                    <div className="container">
                        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                            <h2 style={{ fontSize: '2.4rem', fontWeight: 800, marginBottom: '16px' }}>
                                Why <span style={{ background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>MentorConnect</span>?
                            </h2>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', maxWidth: '550px', margin: '0 auto' }}>
                                Everything you need to find the right mentor and accelerate your growth
                            </p>
                        </div>

                        <div className="features-grid">
                            <div className="feature-card">
                                <div className="feature-icon">🔍</div>
                                <h3 className="feature-title">Swipe to Discover</h3>
                                <p className="feature-desc">
                                    Browse mentor profiles with our intuitive swipe interface. Swipe right to connect, left to skip. Finding mentors has never been this fun.
                                </p>
                            </div>

                            <div className="feature-card">
                                <div className="feature-icon">✅</div>
                                <h3 className="feature-title">Verified Mentors</h3>
                                <p className="feature-desc">
                                    Every mentor is verified by our admin team. Rest assured you&apos;re connecting with genuine professionals and alumni.
                                </p>
                            </div>

                            <div className="feature-card">
                                <div className="feature-icon">📅</div>
                                <h3 className="feature-title">Easy Booking</h3>
                                <p className="feature-desc">
                                    Book sessions with available time slots. Mentors approve requests and provide meeting links — simple and seamless.
                                </p>
                            </div>

                            <div className="feature-card">
                                <div className="feature-icon">🎯</div>
                                <h3 className="feature-title">Skill Matching</h3>
                                <p className="feature-desc">
                                    Filter mentors by skills, experience, and company. Find the perfect match for your learning goals and career aspirations.
                                </p>
                            </div>

                            <div className="feature-card">
                                <div className="feature-icon">🔗</div>
                                <h3 className="feature-title">Online Meetings</h3>
                                <p className="feature-desc">
                                    Connect through Google Meet or Zoom. Mentors share meeting links—attend sessions from anywhere in the world.
                                </p>
                            </div>

                            <div className="feature-card">
                                <div className="feature-icon">🛡️</div>
                                <h3 className="feature-title">Secure Platform</h3>
                                <p className="feature-desc">
                                    Your data is protected with encrypted passwords and secure sessions. Role-based access ensures only authorized actions.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* CTA Section */}
                <section className="cta-section">
                    <div className="container">
                        <div className="cta-card">
                            <h2 className="cta-title">Ready to Find Your Mentor?</h2>
                            <p className="cta-desc">
                                Join thousands of students and professionals who are accelerating their careers with MentorConnect.
                            </p>
                            <a href="/register" className="btn btn-primary btn-lg">
                                Create Free Account →
                            </a>
                        </div>
                    </div>
                </section>

                <footer style={{ padding: '40px 0', borderTop: '1px solid var(--border)', textAlign: 'center' }}>
                    <div className="container">
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                            © 2026 MentorConnect. Built with ❤️ for mentorship.
                        </p>
                    </div>
                </footer>
            </main>
        </>
    );
}
