import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import gbRoundLogo from '../assets/gb_round_logo.png';
import sriLankaThumb from '../assets/b7f8179e-7e30-41bb-bb99-477f25c24d60.jpg';

const SLIDES = [
    {
        title: 'Curated Sri Lanka Journeys',
        subtitle: 'Explore heritage landmarks, scenic highlands, and meaningful volunteering in one place.'
    },
    {
        title: 'Manage Your Bookings Live',
        subtitle: 'Track itineraries, hotel pickup details, and travel documents right from your dashboard.'
    },
    {
        title: 'Travel With Real Purpose',
        subtitle: 'Every journey directly supports local Sri Lankan communities and ethical conservation.'
    }
];

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [activeSlide, setActiveSlide] = useState(0);

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);

    const { logIn, logInWithProvider } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const params = new URLSearchParams(window.location.search || window.location.hash.replace(/^#/, '?'));
        const oauthErr = params.get('error_description') || params.get('error');
        if (oauthErr) {
            setError(decodeURIComponent(oauthErr.replace(/\+/g, ' ')));
        }
    }, []);

    const handleGoogleSignIn = async () => {
        try {
            setError('');
            setGoogleLoading(true);
            const { error } = await logInWithProvider('google');
            if (error) {
                setError(error.message || 'Unable to sign in with Google. Please try again.');
                setGoogleLoading(false);
            }
        } catch (err) {
            setError(err.message || 'Unable to sign in with Google. Please try again.');
            setGoogleLoading(false);
        }
    };

    useEffect(() => {
        const timer = setInterval(() => {
            setActiveSlide((prev) => (prev + 1) % SLIDES.length);
        }, 4500);
        return () => clearInterval(timer);
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setError('');
            setLoading(true);
            const { error } = await logIn(email, password);
            if (error) throw error;
            navigate('/account');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const currentSlide = SLIDES[activeSlide];

    return (
        <div className="split-login-page">
            <div className="split-login-card">
                {/* Left Visual Showcase Panel */}
                <div className="split-login-left">
                    {/* Ambient dark-blue organic shapes */}
                    <div className="sl-bg-blob sl-bg-blob-1" aria-hidden="true" />
                    <div className="sl-bg-blob sl-bg-blob-2" aria-hidden="true" />
                    <div className="sl-bg-blob sl-bg-blob-3" aria-hidden="true" />

                    {/* Floating illustration & cards stage */}
                    <div className="sl-visual-stage" aria-hidden="true">
                        {/* Decorative colorful floating confetti petals */}
                        <span className="sl-confetti sl-c1" />
                        <span className="sl-confetti sl-c2" />
                        <span className="sl-confetti sl-c3" />
                        <span className="sl-confetti sl-c4" />
                        <span className="sl-confetti sl-c5" />
                        <span className="sl-confetti sl-c6" />
                        <span className="sl-confetti sl-c7" />
                        <span className="sl-confetti sl-c8" />

                        {/* Main tilted tour preview card */}
                        <div className="sl-float-card-main">
                            <div className="sl-card-hero">
                                <img src={sriLankaThumb} alt="" />
                                <div className="sl-card-hero-overlay" />
                            </div>
                            <div className="sl-card-body">
                                <div className="sl-card-top-row">
                                    <span className="sl-card-tag">SIGNATURE TOUR</span>
                                    <span className="sl-card-rating">★ 4.9</span>
                                </div>
                                <div className="sl-card-title">7-Day Essential Sri Lanka</div>
                                <div className="sl-card-list">
                                    <div className="sl-card-list-row">
                                        <span><strong>1</strong> Sigiriya Sunrise</span>
                                        <span className="sl-muted">Day 2</span>
                                    </div>
                                    <div className="sl-card-list-row">
                                        <span><strong>2</strong> Kandy Sacred City</span>
                                        <span className="sl-muted">Day 4</span>
                                    </div>
                                    <div className="sl-card-list-row">
                                        <span><strong>3</strong> Ella Scenic Train</span>
                                        <span className="sl-muted">Day 5</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Floating mini white square badge */}
                        <div className="sl-float-mini-badge">
                            <img src={gbRoundLogo} alt="" />
                        </div>

                        {/* Floating pill card overlapping bottom-left */}
                        <div className="sl-float-pill">
                            <div className="sl-float-pill-icon">
                                <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                                    <polygon points="5 3 19 12 5 21 5 3" />
                                </svg>
                            </div>
                            <div>
                                <div className="sl-pill-title">Live Itinerary Ready</div>
                                <div className="sl-pill-sub">24/7 Local Support</div>
                            </div>
                        </div>

                        {/* Floating secondary tilted badges card on bottom-right */}
                        <div className="sl-float-card-side">
                            <div className="sl-side-item">
                                <div className="sl-side-icon sl-icon-amber">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                                    </svg>
                                </div>
                                <div>
                                    <div className="sl-side-title">Ethical Wildlife</div>
                                    <div className="sl-side-sub">No-riding sanctuaries</div>
                                </div>
                            </div>
                            <div className="sl-side-item">
                                <div className="sl-side-icon sl-icon-blue">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                                        <circle cx="12" cy="12" r="10" />
                                        <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
                                    </svg>
                                </div>
                                <div>
                                    <div className="sl-side-title">Verified Guides</div>
                                    <div className="sl-side-sub">Private local drivers</div>
                                </div>
                            </div>
                            <div className="sl-side-item">
                                <div className="sl-side-icon sl-icon-rose">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                                    </svg>
                                </div>
                                <div>
                                    <div className="sl-side-title">Community Impact</div>
                                    <div className="sl-side-sub">100% locally owned</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Bottom Carousel Copy & Dots */}
                    <div className="sl-left-footer">
                        <h2 key={activeSlide} className="sl-slide-title">{currentSlide.title}</h2>
                        <p key={`sub-${activeSlide}`} className="sl-slide-sub">{currentSlide.subtitle}</p>
                        <div className="sl-dots" role="tablist" aria-label="Feature highlights">
                            {SLIDES.map((s, idx) => (
                                <button
                                    key={s.title}
                                    type="button"
                                    aria-label={`Show slide ${idx + 1}`}
                                    aria-selected={activeSlide === idx}
                                    onClick={() => setActiveSlide(idx)}
                                    className={`sl-dot ${activeSlide === idx ? 'active' : ''}`}
                                />
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Clean White Login Panel */}
                <div className="split-login-right">
                    <div className="sl-form-container">
                        <div className="sl-brand-circle">
                            <img src={gbRoundLogo} alt="Give Back Journey" />
                        </div>

                        <h1 className="sl-heading">Hello Again!</h1>
                        <p className="sl-subheading">
                            Welcome back to Give Back Journey. Sign in to view your Sri Lanka trips and volunteer dashboard.
                        </p>

                        {error && (
                            <div className="sl-error-alert" role="alert">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="12" cy="12" r="10" />
                                    <line x1="12" y1="8" x2="12" y2="12" />
                                    <line x1="12" y1="16" x2="12.01" y2="16" />
                                </svg>
                                <span>{error}</span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="sl-form">
                            <div className="sl-input-box">
                                <input
                                    type="email"
                                    placeholder="Email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    autoComplete="email"
                                    required
                                />
                                <span className="sl-trailing-icon" aria-hidden="true">
                                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                                        <circle cx="12" cy="12" r="4" />
                                        <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.92 7.94" />
                                    </svg>
                                </span>
                            </div>

                            <div className="sl-input-box">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    autoComplete="current-password"
                                    required
                                />
                                <button
                                    type="button"
                                    className="sl-trailing-btn"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    title={showPassword ? 'Hide password' : 'Show password'}
                                >
                                    {showPassword ? (
                                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                                            <line x1="1" y1="1" x2="23" y2="23" />
                                        </svg>
                                    ) : (
                                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                                            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                                        </svg>
                                    )}
                                </button>
                            </div>

                            <div className="sl-options-row">
                                <label htmlFor="remember" className="sl-remember">
                                    <input
                                        type="checkbox"
                                        id="remember"
                                        checked={rememberMe}
                                        onChange={(e) => setRememberMe(e.target.checked)}
                                    />
                                    <span>Remember Me</span>
                                </label>
                                <Link to="/forgot-password" className="sl-recovery-link">
                                    Recovery Password
                                </Link>
                            </div>

                            <button type="submit" className="sl-btn-primary" disabled={loading}>
                                {loading ? (
                                    <>
                                        <span className="sl-spinner" aria-hidden="true" />
                                        <span>Logging in...</span>
                                    </>
                                ) : (
                                    'Login'
                                )}
                            </button>

                            <button
                                type="button"
                                onClick={handleGoogleSignIn}
                                disabled={googleLoading || loading}
                                className="sl-btn-google"
                            >
                                <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                                    <path fill="none" d="M0 0h48v48H0z" />
                                </svg>
                                <span>{googleLoading ? 'Redirecting to Google...' : 'Sign in with Google'}</span>
                            </button>
                        </form>
                    </div>

                    <div className="sl-bottom-signup">
                        <span>Don&apos;t have an account yet?</span>{' '}
                        <Link to="/signup">Sign Up</Link>
                    </div>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{ __html: `
                .split-login-page {
                    min-height: calc(100vh - 130px);
                    padding: 16px 24px 64px;
                    display: flex;
                    justify-content: center;
                    align-items: flex-start;
                    background:
                        radial-gradient(circle at 12% 18%, rgba(59, 127, 186, 0.1) 0%, transparent 42%),
                        radial-gradient(circle at 88% 82%, rgba(27, 163, 82, 0.06) 0%, transparent 40%),
                        #f1f6fb;
                    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                }

                .split-login-card {
                    width: 100%;
                    max-width: 1020px;
                    min-height: 640px;
                    background: #ffffff;
                    border-radius: 22px;
                    overflow: hidden;
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    box-shadow:
                        0 30px 70px -20px rgba(45, 108, 164, 0.18),
                        0 4px 18px -4px rgba(15, 23, 42, 0.06);
                }

                /* ===== Left Panel ===== */
                .split-login-left {
                    position: relative;
                    background: linear-gradient(155deg, #559ad6 0%, #3b7fba 55%, #2d6ca4 100%);
                    padding: 40px 36px 36px;
                    display: flex;
                    flex-direction: column;
                    justify-content: space-between;
                    align-items: center;
                    overflow: hidden;
                    color: #ffffff;
                }

                .sl-bg-blob {
                    position: absolute;
                    border-radius: 50%;
                    background: rgba(20, 62, 104, 0.18);
                    pointer-events: none;
                }

                .sl-bg-blob-1 {
                    width: 240px;
                    height: 240px;
                    top: -70px;
                    left: -60px;
                }

                .sl-bg-blob-2 {
                    width: 280px;
                    height: 280px;
                    bottom: -95px;
                    right: -85px;
                }

                .sl-bg-blob-3 {
                    width: 160px;
                    height: 160px;
                    top: 38%;
                    right: -45px;
                    background: rgba(255, 255, 255, 0.06);
                }

                .sl-visual-stage {
                    position: relative;
                    width: 100%;
                    max-width: 380px;
                    height: 360px;
                    margin: 14px auto 8px;
                    z-index: 2;
                }

                /* Floating confetti shapes */
                .sl-confetti {
                    position: absolute;
                    display: block;
                    border-radius: 999px;
                    opacity: 0.92;
                }

                .sl-c1 { width: 22px; height: 14px; background: #fb923c; top: 28px; left: 52px; transform: rotate(-28deg); border-radius: 12px 12px 4px 12px; }
                .sl-c2 { width: 12px; height: 20px; background: #6ee7b7; top: 14px; left: 165px; transform: rotate(10deg); }
                .sl-c3 { width: 14px; height: 24px; background: #fbbf24; top: 56px; right: 64px; transform: rotate(-22deg); }
                .sl-c4 { width: 24px; height: 13px; background: #fb7185; top: 124px; right: 16px; transform: rotate(14deg); }
                .sl-c5 { width: 12px; height: 12px; background: #f43f5e; top: 215px; left: 26px; }
                .sl-c6 { width: 16px; height: 12px; background: #4ade80; top: 194px; right: 12px; transform: rotate(25deg); }
                .sl-c7 { width: 34px; height: 8px; background: rgba(167, 139, 250, 0.65); bottom: 18px; left: 14px; transform: rotate(38deg); }
                .sl-c8 { width: 24px; height: 7px; background: rgba(167, 139, 250, 0.45); bottom: 6px; left: 32px; transform: rotate(38deg); }

                /* Main tilted tour card */
                .sl-float-card-main {
                    position: absolute;
                    top: 66px;
                    left: 38px;
                    width: 196px;
                    background: #ffffff;
                    border-radius: 16px;
                    overflow: hidden;
                    transform: rotate(-7deg);
                    box-shadow: 0 22px 44px -12px rgba(10, 26, 77, 0.38);
                    color: #0f172a;
                    z-index: 3;
                    transition: transform 0.35s ease;
                }

                .split-login-left:hover .sl-float-card-main {
                    transform: rotate(-5deg) translateY(-3px);
                }

                .sl-card-hero {
                    position: relative;
                    height: 78px;
                    background: #fcd34d;
                    overflow: hidden;
                }

                .sl-card-hero img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }

                .sl-card-hero-overlay {
                    position: absolute;
                    inset: 0;
                    background: linear-gradient(to bottom, transparent 40%, rgba(15, 23, 42, 0.25) 100%);
                }

                .sl-card-body {
                    padding: 12px 13px 14px;
                }

                .sl-card-top-row {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    margin-bottom: 5px;
                }

                .sl-card-tag {
                    font-size: 0.56rem;
                    font-weight: 800;
                    letter-spacing: 0.08em;
                    color: #94a3b8;
                }

                .sl-card-rating {
                    font-size: 0.62rem;
                    font-weight: 800;
                    color: #16a34a;
                    background: #dcfce7;
                    padding: 2px 7px;
                    border-radius: 999px;
                }

                .sl-card-title {
                    font-size: 0.82rem;
                    font-weight: 800;
                    color: #0f172a;
                    line-height: 1.25;
                    margin-bottom: 9px;
                }

                .sl-card-list {
                    display: flex;
                    flex-direction: column;
                    gap: 5px;
                    border-top: 1px solid #f1f5f9;
                    padding-top: 8px;
                }

                .sl-card-list-row {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    font-size: 0.64rem;
                    color: #334155;
                }

                .sl-card-list-row strong {
                    color: #94a3b8;
                    margin-right: 4px;
                }

                .sl-muted {
                    color: #94a3b8;
                    font-weight: 600;
                }

                /* Floating mini square brand badge */
                .sl-float-mini-badge {
                    position: absolute;
                    top: 112px;
                    right: 76px;
                    width: 48px;
                    height: 48px;
                    background: #ffffff;
                    border-radius: 14px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    box-shadow: 0 14px 28px -8px rgba(10, 26, 77, 0.35);
                    transform: rotate(6deg);
                    z-index: 4;
                }

                .sl-float-mini-badge img {
                    width: 30px;
                    height: 30px;
                    object-fit: contain;
                }

                /* Floating pill overlapping bottom-left */
                .sl-float-pill {
                    position: absolute;
                    bottom: 66px;
                    left: 14px;
                    background: #ffffff;
                    border-radius: 12px;
                    padding: 9px 13px;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    box-shadow: 0 16px 32px -10px rgba(10, 26, 77, 0.34);
                    z-index: 5;
                }

                .sl-float-pill-icon {
                    width: 28px;
                    height: 28px;
                    border-radius: 8px;
                    background: #ede9fe;
                    color: #6d28d9;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-shrink: 0;
                }

                .sl-pill-title {
                    font-size: 0.68rem;
                    font-weight: 800;
                    color: #0f172a;
                    line-height: 1.2;
                }

                .sl-pill-sub {
                    font-size: 0.58rem;
                    color: #94a3b8;
                    font-weight: 600;
                    margin-top: 1px;
                }

                /* Floating secondary badges card on bottom-right */
                .sl-float-card-side {
                    position: absolute;
                    bottom: 24px;
                    right: 12px;
                    width: 162px;
                    background: #ffffff;
                    border-radius: 15px;
                    padding: 12px;
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                    transform: rotate(6deg);
                    box-shadow: 0 22px 42px -12px rgba(10, 26, 77, 0.36);
                    z-index: 4;
                    transition: transform 0.35s ease;
                }

                .split-login-left:hover .sl-float-card-side {
                    transform: rotate(4deg) translateY(-3px);
                }

                .sl-side-item {
                    display: flex;
                    align-items: center;
                    gap: 9px;
                }

                .sl-side-icon {
                    width: 28px;
                    height: 28px;
                    border-radius: 8px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-shrink: 0;
                }

                .sl-icon-amber { background: #fef3c7; color: #d97706; }
                .sl-icon-blue { background: #e6f1fb; color: #3b7fba; }
                .sl-icon-rose { background: #ffe4e6; color: #e11d48; }

                .sl-side-title {
                    font-size: 0.68rem;
                    font-weight: 800;
                    color: #0f172a;
                    line-height: 1.2;
                }

                .sl-side-sub {
                    font-size: 0.56rem;
                    color: #94a3b8;
                    font-weight: 600;
                    margin-top: 1px;
                }

                /* Left bottom text & dots */
                .sl-left-footer {
                    position: relative;
                    z-index: 2;
                    text-align: center;
                    max-width: 310px;
                    margin-top: 8px;
                }

                .sl-slide-title {
                    margin: 0 0 10px;
                    font-size: 1.4rem;
                    font-weight: 700;
                    letter-spacing: -0.02em;
                    line-height: 1.28;
                    color: #ffffff;
                    animation: slFadeSlide 0.35s ease;
                }

                .sl-slide-sub {
                    margin: 0 0 22px;
                    font-size: 0.84rem;
                    line-height: 1.55;
                    color: rgba(255, 255, 255, 0.78);
                    animation: slFadeSlide 0.35s ease;
                }

                @keyframes slFadeSlide {
                    from { opacity: 0; transform: translateY(6px); }
                    to { opacity: 1; transform: translateY(0); }
                }

                .sl-dots {
                    display: inline-flex;
                    align-items: center;
                    gap: 7px;
                }

                .sl-dot {
                    width: 6px;
                    height: 6px;
                    padding: 0;
                    border: none;
                    border-radius: 999px;
                    background: rgba(255, 255, 255, 0.4);
                    cursor: pointer;
                    transition: all 0.25s ease;
                }

                .sl-dot.active {
                    width: 20px;
                    background: #ffffff;
                }

                /* ===== Right Panel ===== */
                .split-login-right {
                    background: #ffffff;
                    padding: 46px 48px 34px;
                    display: flex;
                    flex-direction: column;
                    justify-content: space-between;
                    align-items: center;
                }

                .sl-form-container {
                    width: 100%;
                    max-width: 336px;
                    margin: auto 0;
                    text-align: center;
                }

                .sl-brand-circle {
                    width: 58px;
                    height: 58px;
                    margin: 0 auto 22px;
                    border-radius: 50%;
                    background: #ffffff;
                    border: 1px solid #eef2f7;
                    box-shadow: 0 8px 24px -6px rgba(59, 127, 186, 0.2);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .sl-brand-circle img {
                    width: 38px;
                    height: 38px;
                    object-fit: contain;
                }

                .sl-heading {
                    margin: 0 0 10px;
                    font-size: 1.75rem;
                    font-weight: 700;
                    color: #1e293b;
                    letter-spacing: -0.025em;
                    line-height: 1.2;
                }

                .sl-subheading {
                    margin: 0 auto 30px;
                    max-width: 300px;
                    font-size: 0.84rem;
                    color: #94a3b8;
                    line-height: 1.55;
                }

                .sl-error-alert {
                    display: flex;
                    align-items: flex-start;
                    gap: 8px;
                    padding: 11px 13px;
                    border-radius: 10px;
                    background: #fef2f2;
                    border: 1px solid #fecaca;
                    color: #b91c1c;
                    font-size: 0.82rem;
                    font-weight: 600;
                    text-align: left;
                    margin-bottom: 18px;
                }

                .sl-error-alert svg {
                    flex-shrink: 0;
                    margin-top: 1px;
                }

                .sl-form {
                    display: flex;
                    flex-direction: column;
                    gap: 14px;
                    text-align: left;
                }

                .sl-input-box {
                    position: relative;
                    display: flex;
                    align-items: center;
                }

                .sl-input-box input {
                    width: 100%;
                    padding: 13px 44px 13px 16px;
                    border-radius: 10px;
                    border: 1.5px solid #e6ebf2;
                    background: #f9fafc;
                    color: #1e293b;
                    font-size: 0.9rem;
                    font-weight: 500;
                    outline: none;
                    box-sizing: border-box;
                    font-family: inherit;
                    transition: border-color 0.2s ease, background 0.2s ease, box-shadow 0.2s ease;
                }

                .sl-input-box input::placeholder {
                    color: #94a3b8;
                }

                .sl-input-box input:hover {
                    border-color: #cbd5e1;
                }

                .sl-input-box input:focus {
                    background: #ffffff;
                    border-color: #3b7fba;
                    box-shadow: 0 0 0 3.5px rgba(59, 127, 186, 0.16);
                }

                .sl-trailing-icon {
                    position: absolute;
                    right: 14px;
                    color: #94a3b8;
                    display: flex;
                    align-items: center;
                    pointer-events: none;
                    transition: color 0.2s ease;
                }

                .sl-input-box:focus-within .sl-trailing-icon {
                    color: #3b7fba;
                }

                .sl-trailing-btn {
                    position: absolute;
                    right: 8px;
                    width: 32px;
                    height: 32px;
                    border-radius: 8px;
                    border: none;
                    background: transparent;
                    color: #94a3b8;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: color 0.2s ease, background 0.2s ease;
                }

                .sl-trailing-btn:hover {
                    color: #3b7fba;
                    background: #eef5fc;
                }

                .sl-options-row {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin: 0 0 10px;
                }

                .sl-remember {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    font-size: 0.8rem;
                    font-weight: 500;
                    color: #94a3b8;
                    cursor: pointer;
                    user-select: none;
                }

                .sl-remember input {
                    width: 15px;
                    height: 15px;
                    accent-color: #3b7fba;
                    cursor: pointer;
                    border-radius: 4px;
                }

                .sl-recovery-link {
                    font-size: 0.8rem;
                    font-weight: 600;
                    color: #3b7fba;
                    text-decoration: none;
                    transition: color 0.18s ease;
                }

                .sl-recovery-link:hover {
                    color: #2d6ca4;
                    text-decoration: underline;
                }

                .sl-btn-primary {
                    width: 100%;
                    padding: 13px 20px;
                    border: none;
                    border-radius: 10px;
                    background: linear-gradient(135deg, #4b8fcb 0%, #3b7fba 100%);
                    color: #ffffff;
                    font-size: 0.92rem;
                    font-weight: 600;
                    cursor: pointer;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    box-shadow: 0 10px 22px -8px rgba(59, 127, 186, 0.5);
                    transition: background 0.2s ease, transform 0.18s ease, box-shadow 0.2s ease, opacity 0.2s ease;
                }

                .sl-btn-primary:hover:not(:disabled) {
                    background: linear-gradient(135deg, #3b7fba 0%, #2d6ca4 100%);
                    transform: translateY(-1px);
                    box-shadow: 0 14px 26px -8px rgba(45, 108, 164, 0.55);
                }

                .sl-btn-primary:active:not(:disabled) {
                    transform: translateY(0);
                }

                .sl-btn-primary:disabled {
                    opacity: 0.65;
                    cursor: not-allowed;
                }

                .sl-spinner {
                    width: 15px;
                    height: 15px;
                    border: 2px solid rgba(255, 255, 255, 0.35);
                    border-top-color: #ffffff;
                    border-radius: 50%;
                    animation: slSpin 0.7s linear infinite;
                }

                @keyframes slSpin {
                    to { transform: rotate(360deg); }
                }

                .sl-btn-google {
                    width: 100%;
                    padding: 12px 18px;
                    border-radius: 10px;
                    border: 1.5px solid #e6ebf2;
                    background: #ffffff;
                    color: #64748b;
                    font-size: 0.88rem;
                    font-weight: 600;
                    cursor: pointer;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: 10px;
                    transition: border-color 0.18s ease, background 0.18s ease, color 0.18s ease, transform 0.18s ease;
                }

                .sl-btn-google:hover {
                    background: #f8fafc;
                    border-color: #cbd5e1;
                    color: #1e293b;
                    transform: translateY(-1px);
                }

                .sl-btn-google:active {
                    transform: translateY(0);
                }

                .sl-bottom-signup {
                    margin-top: 32px;
                    font-size: 0.82rem;
                    color: #94a3b8;
                    text-align: center;
                }

                .sl-bottom-signup a {
                    color: #3b7fba;
                    font-weight: 700;
                    text-decoration: none;
                    margin-left: 3px;
                }

                .sl-bottom-signup a:hover {
                    text-decoration: underline;
                }

                /* ===== Responsive ===== */
                @media (max-width: 880px) {
                    .split-login-card {
                        grid-template-columns: 1fr;
                        max-width: 480px;
                        min-height: auto;
                    }
                    .split-login-left {
                        padding: 28px 24px 26px;
                    }
                    .sl-visual-stage {
                        display: none;
                    }
                    .sl-left-footer {
                        margin-top: 0;
                    }
                    .sl-slide-title {
                        font-size: 1.2rem;
                    }
                    .sl-slide-sub {
                        margin-bottom: 14px;
                    }
                    .split-login-right {
                        padding: 34px 26px 28px;
                    }
                }

                @media (max-width: 480px) {
                    .split-login-page {
                        padding: 10px 12px 44px;
                    }
                    .split-login-right {
                        padding: 28px 20px 24px;
                    }
                    .sl-heading {
                        font-size: 1.5rem;
                    }
                }
            `}} />
        </div>
    );
};

export default Login;
