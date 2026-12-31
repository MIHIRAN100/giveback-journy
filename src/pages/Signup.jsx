import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { countries } from '../data/countries';
import ScrollReveal from '../components/ScrollReveal';

const Signup = () => {
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [country, setCountry] = useState('');
    const [age, setAge] = useState('');
    const [gender, setGender] = useState('');
    const [phone, setPhone] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [agreed, setAgreed] = useState(false);

    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);

    const { signUp, logInWithProvider } = useAuth();

    useEffect(() => {
        const params = new URLSearchParams(window.location.search || window.location.hash.replace(/^#/, '?'));
        const oauthErr = params.get('error_description') || params.get('error');
        if (oauthErr) {
            setError(decodeURIComponent(oauthErr.replace(/\+/g, ' ')));
        }
    }, []);

    const handleGoogleSignUp = async () => {
        try {
            setError('');
            setMessage('');
            setGoogleLoading(true);
            if (country || age || gender || phone) {
                sessionStorage.setItem('pending_signup_profile', JSON.stringify({ country, age, gender, phone }));
            }
            const { error } = await logInWithProvider('google');
            if (error) {
                setError(error.message || 'Unable to sign up with Google. Please try again.');
                setGoogleLoading(false);
            }
        } catch (err) {
            setError(err.message || 'Unable to sign up with Google. Please try again.');
            setGoogleLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!agreed) {
            return setError('Please agree to the Terms & Conditions.');
        }

        if (!country) {
            return setError('Please select your country.');
        }

        if (!age) {
            return setError('Please enter your age.');
        }

        if (!gender) {
            return setError('Please select your gender.');
        }

        if (!phone) {
            return setError('Please enter your phone number.');
        }

        try {
            setError('');
            setMessage('');
            setLoading(true);
            const fullName = `${firstName} ${lastName}`.trim();
            const { error, data } = await signUp(email, password, fullName, country, phone, {
                age,
                gender
            });

            if (error) throw error;

            if (data?.user?.identities?.length === 0) {
                setError('An account with this email already exists.');
            } else {
                setMessage('Success! Check your email to verify your account.');
                setFirstName('');
                setLastName('');
                setEmail('');
                setPassword('');
                setCountry('');
                setAge('');
                setGender('');
                setPhone('');
                setAgreed(false);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-signup-page">
            <div className="auth-signup-wrapper">
                <ScrollReveal>
                    <div className="auth-signup-card">
                        <div className="auth-signup-accent-bar" />

                        <div className="auth-signup-header">
                            <div className="auth-signup-icon-badge" aria-hidden="true">
                                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                    <circle cx="8.5" cy="7" r="4" />
                                    <line x1="20" y1="8" x2="20" y2="14" />
                                    <line x1="23" y1="11" x2="17" y2="11" />
                                </svg>
                            </div>
                            <h1>Create an account</h1>
                            <p>
                                Join Give Back Journey today. Already have an account?{' '}
                                <Link to="/login" className="auth-signup-inline-link">Log in</Link>
                            </p>
                        </div>

                        {error && (
                            <div className="auth-signup-alert auth-signup-alert-error" role="alert">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="12" cy="12" r="10" />
                                    <line x1="12" y1="8" x2="12" y2="12" />
                                    <line x1="12" y1="16" x2="12.01" y2="16" />
                                </svg>
                                <span>{error}</span>
                            </div>
                        )}

                        {message && (
                            <div className="auth-signup-alert auth-signup-alert-success" role="status">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                    <polyline points="22 4 12 14.01 9 11.01" />
                                </svg>
                                <span>{message}</span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="auth-signup-form">
                            <div className="auth-signup-row">
                                <div className="auth-signup-field">
                                    <label htmlFor="signup-first-name">First Name</label>
                                    <input
                                        id="signup-first-name"
                                        type="text"
                                        placeholder="John"
                                        value={firstName}
                                        onChange={(e) => setFirstName(e.target.value)}
                                        autoComplete="given-name"
                                        required
                                    />
                                </div>
                                <div className="auth-signup-field">
                                    <label htmlFor="signup-last-name">Last Name</label>
                                    <input
                                        id="signup-last-name"
                                        type="text"
                                        placeholder="Doe"
                                        value={lastName}
                                        onChange={(e) => setLastName(e.target.value)}
                                        autoComplete="family-name"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="auth-signup-field">
                                <label htmlFor="signup-country">Country</label>
                                <div className="auth-signup-input-wrap">
                                    <span className="auth-signup-input-icon" aria-hidden="true">
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <circle cx="12" cy="12" r="10" />
                                            <line x1="2" y1="12" x2="22" y2="12" />
                                            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                                        </svg>
                                    </span>
                                    <select
                                        id="signup-country"
                                        className="auth-signup-select auth-signup-has-icon"
                                        value={country}
                                        onChange={(e) => setCountry(e.target.value)}
                                        required
                                    >
                                        <option value="" disabled>Select your country</option>
                                        {countries.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="auth-signup-row">
                                <div className="auth-signup-field">
                                    <label htmlFor="signup-age">Age</label>
                                    <input
                                        id="signup-age"
                                        type="number"
                                        min="1"
                                        max="120"
                                        placeholder="e.g. 24"
                                        value={age}
                                        onChange={(e) => setAge(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="auth-signup-field">
                                    <label htmlFor="signup-gender">Gender</label>
                                    <select
                                        id="signup-gender"
                                        className="auth-signup-select"
                                        value={gender}
                                        onChange={(e) => setGender(e.target.value)}
                                        required
                                    >
                                        <option value="" disabled>Select gender</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Non-binary">Non-binary</option>
                                        <option value="Prefer not to say">Prefer not to say</option>
                                    </select>
                                </div>
                            </div>

                            <div className="auth-signup-field">
                                <label htmlFor="signup-phone">Phone Number</label>
                                <div className="auth-signup-input-wrap">
                                    <span className="auth-signup-input-icon" aria-hidden="true">
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                                        </svg>
                                    </span>
                                    <input
                                        id="signup-phone"
                                        className="auth-signup-has-icon"
                                        type="tel"
                                        placeholder="+1 234 567 890"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        autoComplete="tel"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="auth-signup-field">
                                <label htmlFor="signup-email">Email Address</label>
                                <div className="auth-signup-input-wrap">
                                    <span className="auth-signup-input-icon" aria-hidden="true">
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                                            <polyline points="22,6 12,13 2,6" />
                                        </svg>
                                    </span>
                                    <input
                                        id="signup-email"
                                        className="auth-signup-has-icon"
                                        type="email"
                                        placeholder="you@example.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        autoComplete="email"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="auth-signup-field">
                                <label htmlFor="signup-password">Password</label>
                                <div className="auth-signup-input-wrap">
                                    <span className="auth-signup-input-icon" aria-hidden="true">
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                                            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                                        </svg>
                                    </span>
                                    <input
                                        id="signup-password"
                                        className="auth-signup-has-icon auth-signup-password-input"
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="Create a password (min. 6 characters)"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        autoComplete="new-password"
                                        required
                                        minLength="6"
                                    />
                                    <button
                                        type="button"
                                        className="auth-signup-eye-btn"
                                        onClick={() => setShowPassword(!showPassword)}
                                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    >
                                        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            {showPassword ? (
                                                <>
                                                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                                                    <line x1="1" y1="1" x2="23" y2="23" />
                                                </>
                                            ) : (
                                                <>
                                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                                    <circle cx="12" cy="12" r="3" />
                                                </>
                                            )}
                                        </svg>
                                    </button>
                                </div>
                            </div>

                            <label htmlFor="terms" className="auth-signup-checkbox-label">
                                <input
                                    type="checkbox"
                                    id="terms"
                                    checked={agreed}
                                    onChange={(e) => setAgreed(e.target.checked)}
                                />
                                <span>
                                    I agree to the{' '}
                                    <Link to="/terms-and-conditions" className="auth-signup-terms-link">Terms &amp; Conditions</Link>
                                    {' '}and{' '}
                                    <Link to="/privacy-policy" className="auth-signup-terms-link">Privacy Policy</Link>
                                </span>
                            </label>

                            <button type="submit" className="auth-signup-submit" disabled={loading}>
                                {loading ? (
                                    <>
                                        <span className="auth-signup-spinner" aria-hidden="true" />
                                        <span>Creating Account...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>Create account</span>
                                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                            <line x1="5" y1="12" x2="19" y2="12" />
                                            <polyline points="12 5 19 12 12 19" />
                                        </svg>
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="auth-signup-divider">
                            <span />
                            <p>Or register with</p>
                            <span />
                        </div>

                        <button
                            type="button"
                            onClick={handleGoogleSignUp}
                            disabled={googleLoading || loading}
                            className="auth-signup-google-btn"
                        >
                            <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
                                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                                <path fill="none" d="M0 0h48v48H0z" />
                            </svg>
                            <span>{googleLoading ? 'Redirecting to Google...' : 'Continue with Google'}</span>
                        </button>
                    </div>
                </ScrollReveal>
            </div>

            <style dangerouslySetInnerHTML={{ __html: `
                .auth-signup-page {
                    min-height: calc(100vh - 140px);
                    padding: 18px 20px 72px;
                    display: flex;
                    justify-content: center;
                    align-items: flex-start;
                    background:
                        radial-gradient(circle at 50% 0%, rgba(27, 163, 82, 0.08) 0%, rgba(59, 127, 186, 0.05) 38%, rgba(248, 250, 252, 0) 72%),
                        #f8fafc;
                    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                }

                .auth-signup-wrapper {
                    width: 100%;
                    max-width: 520px;
                }

                .auth-signup-card {
                    position: relative;
                    background: #ffffff;
                    border-radius: 24px;
                    padding: 36px 36px 34px;
                    border: 1px solid rgba(15, 23, 42, 0.07);
                    box-shadow:
                        0 24px 55px -18px rgba(15, 23, 42, 0.12),
                        0 4px 16px -4px rgba(15, 23, 42, 0.05);
                    overflow: hidden;
                }

                .auth-signup-accent-bar {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    height: 4px;
                    background: linear-gradient(90deg, #1ba352 0%, #3b7fba 100%);
                }

                .auth-signup-header {
                    text-align: center;
                    margin-bottom: 26px;
                }

                .auth-signup-icon-badge {
                    width: 54px;
                    height: 54px;
                    margin: 0 auto 16px;
                    border-radius: 16px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #1ba352;
                    background: linear-gradient(135deg, rgba(27, 163, 82, 0.14) 0%, rgba(59, 127, 186, 0.1) 100%);
                    border: 1px solid rgba(27, 163, 82, 0.22);
                    box-shadow: 0 10px 24px -8px rgba(27, 163, 82, 0.28);
                }

                .auth-signup-header h1 {
                    margin: 0 0 8px;
                    font-size: 1.65rem;
                    font-weight: 800;
                    color: #0f172a;
                    letter-spacing: -0.03em;
                    line-height: 1.2;
                }

                .auth-signup-header p {
                    margin: 0;
                    font-size: 0.92rem;
                    color: #64748b;
                    line-height: 1.5;
                }

                .auth-signup-inline-link {
                    color: #3b7fba;
                    font-weight: 700;
                    text-decoration: none;
                    transition: color 0.18s ease;
                }

                .auth-signup-inline-link:hover {
                    color: #2563eb;
                    text-decoration: underline;
                }

                .auth-signup-alert {
                    display: flex;
                    align-items: flex-start;
                    gap: 10px;
                    padding: 12px 14px;
                    border-radius: 12px;
                    font-size: 0.86rem;
                    font-weight: 600;
                    line-height: 1.45;
                    margin-bottom: 18px;
                }

                .auth-signup-alert svg {
                    flex-shrink: 0;
                    margin-top: 1px;
                }

                .auth-signup-alert-error {
                    background: #fef2f2;
                    border: 1px solid #fecaca;
                    color: #b91c1c;
                }

                .auth-signup-alert-success {
                    background: #f0fdf4;
                    border: 1px solid #bbf7d0;
                    color: #166534;
                }

                .auth-signup-form {
                    display: flex;
                    flex-direction: column;
                    gap: 15px;
                }

                .auth-signup-row {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 14px;
                }

                .auth-signup-field label {
                    display: block;
                    font-size: 0.75rem;
                    font-weight: 700;
                    text-transform: uppercase;
                    letter-spacing: 0.06em;
                    color: #334155;
                    margin-bottom: 6px;
                }

                .auth-signup-input-wrap {
                    position: relative;
                    display: flex;
                    align-items: center;
                }

                .auth-signup-input-icon {
                    position: absolute;
                    left: 14px;
                    color: #94a3b8;
                    display: flex;
                    align-items: center;
                    pointer-events: none;
                    transition: color 0.2s ease;
                    z-index: 1;
                }

                .auth-signup-field input,
                .auth-signup-select {
                    width: 100%;
                    padding: 12px 15px;
                    border-radius: 12px;
                    border: 1.5px solid #e2e8f0;
                    background: #f8fafc;
                    color: #0f172a;
                    font-size: 0.94rem;
                    font-weight: 500;
                    outline: none;
                    box-sizing: border-box;
                    font-family: inherit;
                    transition: border-color 0.2s ease, background 0.2s ease, box-shadow 0.2s ease;
                }

                .auth-signup-has-icon {
                    padding-left: 42px !important;
                }

                .auth-signup-password-input {
                    padding-right: 46px !important;
                }

                .auth-signup-select {
                    appearance: none;
                    -webkit-appearance: none;
                    padding-right: 38px;
                    cursor: pointer;
                    background-image: url("data:image/svg+xml;utf8,<svg fill='%2364748b' height='20' viewBox='0 0 24 24' width='20' xmlns='http://www.w3.org/2000/svg'><path d='M7 10l5 5 5-5z'/></svg>");
                    background-repeat: no-repeat;
                    background-position: right 12px center;
                }

                .auth-signup-field input::placeholder {
                    color: #94a3b8;
                }

                .auth-signup-field input:hover,
                .auth-signup-select:hover {
                    border-color: #cbd5e1;
                }

                .auth-signup-field input:focus,
                .auth-signup-select:focus {
                    background-color: #ffffff;
                    border-color: #1ba352;
                    box-shadow: 0 0 0 4px rgba(27, 163, 82, 0.13);
                }

                .auth-signup-input-wrap:focus-within .auth-signup-input-icon {
                    color: #1ba352;
                }

                .auth-signup-eye-btn {
                    position: absolute;
                    right: 10px;
                    width: 32px;
                    height: 32px;
                    border-radius: 8px;
                    border: none;
                    background: transparent;
                    color: #64748b;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: color 0.18s ease, background 0.18s ease;
                }

                .auth-signup-eye-btn:hover {
                    color: #0f172a;
                    background: #f1f5f9;
                }

                .auth-signup-checkbox-label {
                    display: flex;
                    align-items: flex-start;
                    gap: 10px;
                    font-size: 0.85rem;
                    font-weight: 500;
                    color: #475569;
                    line-height: 1.45;
                    cursor: pointer;
                    margin-top: 2px;
                }

                .auth-signup-checkbox-label input {
                    width: 17px;
                    height: 17px;
                    margin-top: 2px;
                    accent-color: #1ba352;
                    flex-shrink: 0;
                    cursor: pointer;
                }

                .auth-signup-terms-link {
                    color: #3b7fba;
                    font-weight: 700;
                    text-decoration: none;
                }

                .auth-signup-terms-link:hover {
                    text-decoration: underline;
                }

                .auth-signup-submit {
                    width: 100%;
                    margin-top: 4px;
                    padding: 14px 20px;
                    border: none;
                    border-radius: 13px;
                    background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
                    color: #ffffff;
                    font-size: 0.96rem;
                    font-weight: 700;
                    letter-spacing: -0.01em;
                    cursor: pointer;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    box-shadow: 0 10px 24px -8px rgba(15, 23, 42, 0.45);
                    transition: transform 0.18s ease, box-shadow 0.18s ease, background 0.18s ease, opacity 0.18s ease;
                }

                .auth-signup-submit:hover:not(:disabled) {
                    transform: translateY(-1px);
                    background: linear-gradient(135deg, #168a45 0%, #1ba352 100%);
                    box-shadow: 0 14px 28px -8px rgba(27, 163, 82, 0.45);
                }

                .auth-signup-submit:active:not(:disabled) {
                    transform: translateY(0);
                }

                .auth-signup-submit:disabled {
                    opacity: 0.65;
                    cursor: not-allowed;
                }

                .auth-signup-spinner {
                    width: 16px;
                    height: 16px;
                    border: 2px solid rgba(255, 255, 255, 0.35);
                    border-top-color: #ffffff;
                    border-radius: 50%;
                    animation: authSignupSpin 0.7s linear infinite;
                }

                @keyframes authSignupSpin {
                    to { transform: rotate(360deg); }
                }

                .auth-signup-divider {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    margin: 22px 0 18px;
                }

                .auth-signup-divider span {
                    flex: 1;
                    height: 1px;
                    background: #e2e8f0;
                }

                .auth-signup-divider p {
                    margin: 0;
                    font-size: 0.78rem;
                    font-weight: 600;
                    color: #94a3b8;
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                    white-space: nowrap;
                }

                .auth-signup-google-btn {
                    width: 100%;
                    padding: 13px 18px;
                    border-radius: 13px;
                    border: 1.5px solid #e2e8f0;
                    background: #ffffff;
                    color: #0f172a;
                    font-size: 0.94rem;
                    font-weight: 700;
                    cursor: pointer;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: 10px;
                    box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04);
                    transition: border-color 0.18s ease, background 0.18s ease, transform 0.18s ease, box-shadow 0.18s ease;
                }

                .auth-signup-google-btn:hover {
                    background: #f8fafc;
                    border-color: #cbd5e1;
                    transform: translateY(-1px);
                    box-shadow: 0 6px 16px -6px rgba(15, 23, 42, 0.12);
                }

                .auth-signup-google-btn:active {
                    transform: translateY(0);
                }

                @media (max-width: 560px) {
                    .auth-signup-page {
                        padding: 10px 14px 48px;
                    }
                    .auth-signup-card {
                        padding: 28px 20px 26px;
                        border-radius: 20px;
                    }
                    .auth-signup-header h1 {
                        font-size: 1.42rem;
                    }
                    .auth-signup-row {
                        grid-template-columns: 1fr;
                        gap: 14px;
                    }
                }
            `}} />
        </div>
    );
};

export default Signup;
