import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ScrollReveal from '../components/ScrollReveal';

const ResetPassword = () => {
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const { updatePassword } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            return setError('Passwords do not match.');
        }

        try {
            setError('');
            setMessage('');
            setLoading(true);
            const { error } = await updatePassword(password);
            if (error) throw error;
            setMessage('Password updated successfully! Redirecting to login...');
            setTimeout(() => {
                navigate('/login');
            }, 3000);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-reset-page">
            <div className="auth-reset-wrapper">
                <ScrollReveal>
                    <div className="auth-reset-card">
                        <div className="auth-reset-accent-bar" />

                        <div className="auth-reset-header">
                            <div className="auth-reset-icon-badge" aria-hidden="true">
                                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
                                </svg>
                            </div>
                            <h1>Set new password</h1>
                            <p>Choose a strong new password to secure your account.</p>
                        </div>

                        {error && (
                            <div className="auth-reset-alert auth-reset-alert-error" role="alert">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="12" cy="12" r="10" />
                                    <line x1="12" y1="8" x2="12" y2="12" />
                                    <line x1="12" y1="16" x2="12.01" y2="16" />
                                </svg>
                                <span>{error}</span>
                            </div>
                        )}

                        {message && (
                            <div className="auth-reset-alert auth-reset-alert-success" role="status">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                    <polyline points="22 4 12 14.01 9 11.01" />
                                </svg>
                                <span>{message}</span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="auth-reset-form">
                            <div className="auth-reset-field">
                                <label htmlFor="new-password">New Password</label>
                                <div className="auth-reset-input-wrap">
                                    <span className="auth-reset-input-icon" aria-hidden="true">
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                                            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                                        </svg>
                                    </span>
                                    <input
                                        id="new-password"
                                        type="password"
                                        placeholder="At least 6 characters"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        minLength="6"
                                    />
                                </div>
                            </div>

                            <div className="auth-reset-field">
                                <label htmlFor="confirm-password">Confirm New Password</label>
                                <div className="auth-reset-input-wrap">
                                    <span className="auth-reset-input-icon" aria-hidden="true">
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                                        </svg>
                                    </span>
                                    <input
                                        id="confirm-password"
                                        type="password"
                                        placeholder="Re-enter your new password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <button type="submit" className="auth-reset-submit" disabled={loading}>
                                {loading ? (
                                    <>
                                        <span className="auth-reset-spinner" aria-hidden="true" />
                                        <span>Updating Password...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>Update Password</span>
                                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                            <line x1="5" y1="12" x2="19" y2="12" />
                                            <polyline points="12 5 19 12 12 19" />
                                        </svg>
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="auth-reset-footer">
                            <Link to="/login" className="auth-reset-back-link">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="19" y1="12" x2="5" y2="12" />
                                    <polyline points="12 19 5 12 12 5" />
                                </svg>
                                <span>Back to Login</span>
                            </Link>
                        </div>
                    </div>
                </ScrollReveal>
            </div>

            <style dangerouslySetInnerHTML={{ __html: `
                .auth-reset-page {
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

                .auth-reset-wrapper {
                    width: 100%;
                    max-width: 460px;
                }

                .auth-reset-card {
                    position: relative;
                    background: #ffffff;
                    border-radius: 24px;
                    padding: 38px 36px 32px;
                    border: 1px solid rgba(15, 23, 42, 0.07);
                    box-shadow:
                        0 24px 55px -18px rgba(15, 23, 42, 0.12),
                        0 4px 16px -4px rgba(15, 23, 42, 0.05);
                    overflow: hidden;
                }

                .auth-reset-accent-bar {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    height: 4px;
                    background: linear-gradient(90deg, #1ba352 0%, #3b7fba 100%);
                }

                .auth-reset-header {
                    text-align: center;
                    margin-bottom: 28px;
                }

                .auth-reset-icon-badge {
                    width: 56px;
                    height: 56px;
                    margin: 0 auto 18px;
                    border-radius: 16px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #1ba352;
                    background: linear-gradient(135deg, rgba(27, 163, 82, 0.14) 0%, rgba(59, 127, 186, 0.1) 100%);
                    border: 1px solid rgba(27, 163, 82, 0.22);
                    box-shadow: 0 10px 24px -8px rgba(27, 163, 82, 0.28);
                }

                .auth-reset-header h1 {
                    margin: 0 0 8px;
                    font-size: 1.65rem;
                    font-weight: 800;
                    color: #0f172a;
                    letter-spacing: -0.03em;
                    line-height: 1.2;
                }

                .auth-reset-header p {
                    margin: 0 auto;
                    max-width: 340px;
                    font-size: 0.92rem;
                    color: #64748b;
                    line-height: 1.55;
                }

                .auth-reset-alert {
                    display: flex;
                    align-items: flex-start;
                    gap: 10px;
                    padding: 12px 14px;
                    border-radius: 12px;
                    font-size: 0.86rem;
                    font-weight: 600;
                    line-height: 1.45;
                    margin-bottom: 20px;
                }

                .auth-reset-alert svg {
                    flex-shrink: 0;
                    margin-top: 1px;
                }

                .auth-reset-alert-error {
                    background: #fef2f2;
                    border: 1px solid #fecaca;
                    color: #b91c1c;
                }

                .auth-reset-alert-success {
                    background: #f0fdf4;
                    border: 1px solid #bbf7d0;
                    color: #166534;
                }

                .auth-reset-form {
                    display: flex;
                    flex-direction: column;
                    gap: 18px;
                }

                .auth-reset-field label {
                    display: block;
                    font-size: 0.78rem;
                    font-weight: 700;
                    text-transform: uppercase;
                    letter-spacing: 0.06em;
                    color: #334155;
                    margin-bottom: 8px;
                }

                .auth-reset-input-wrap {
                    position: relative;
                    display: flex;
                    align-items: center;
                }

                .auth-reset-input-icon {
                    position: absolute;
                    left: 15px;
                    color: #94a3b8;
                    display: flex;
                    align-items: center;
                    pointer-events: none;
                    transition: color 0.2s ease;
                }

                .auth-reset-input-wrap input {
                    width: 100%;
                    padding: 13px 16px 13px 44px;
                    border-radius: 13px;
                    border: 1.5px solid #e2e8f0;
                    background: #f8fafc;
                    color: #0f172a;
                    font-size: 0.96rem;
                    font-weight: 500;
                    outline: none;
                    box-sizing: border-box;
                    transition: border-color 0.2s ease, background 0.2s ease, box-shadow 0.2s ease;
                }

                .auth-reset-input-wrap input::placeholder {
                    color: #94a3b8;
                }

                .auth-reset-input-wrap input:hover {
                    border-color: #cbd5e1;
                }

                .auth-reset-input-wrap input:focus {
                    background: #ffffff;
                    border-color: #1ba352;
                    box-shadow: 0 0 0 4px rgba(27, 163, 82, 0.13);
                }

                .auth-reset-input-wrap:focus-within .auth-reset-input-icon {
                    color: #1ba352;
                }

                .auth-reset-submit {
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

                .auth-reset-submit:hover:not(:disabled) {
                    transform: translateY(-1px);
                    background: linear-gradient(135deg, #168a45 0%, #1ba352 100%);
                    box-shadow: 0 14px 28px -8px rgba(27, 163, 82, 0.45);
                }

                .auth-reset-submit:active:not(:disabled) {
                    transform: translateY(0);
                }

                .auth-reset-submit:disabled {
                    opacity: 0.65;
                    cursor: not-allowed;
                }

                .auth-reset-spinner {
                    width: 16px;
                    height: 16px;
                    border: 2px solid rgba(255, 255, 255, 0.35);
                    border-top-color: #ffffff;
                    border-radius: 50%;
                    animation: authResetSpin 0.7s linear infinite;
                }

                @keyframes authResetSpin {
                    to { transform: rotate(360deg); }
                }

                .auth-reset-footer {
                    margin-top: 24px;
                    padding-top: 20px;
                    border-top: 1px solid #f1f5f9;
                    display: flex;
                    justify-content: center;
                }

                .auth-reset-back-link {
                    display: inline-flex;
                    align-items: center;
                    gap: 7px;
                    padding: 8px 16px;
                    border-radius: 999px;
                    color: #475569;
                    font-size: 0.88rem;
                    font-weight: 700;
                    text-decoration: none;
                    transition: color 0.18s ease, background 0.18s ease;
                }

                .auth-reset-back-link:hover {
                    color: #0f172a;
                    background: #f1f5f9;
                }

                @media (max-width: 520px) {
                    .auth-reset-page {
                        padding: 10px 14px 48px;
                    }
                    .auth-reset-card {
                        padding: 30px 22px 26px;
                        border-radius: 20px;
                    }
                    .auth-reset-header h1 {
                        font-size: 1.42rem;
                    }
                }
            `}} />
        </div>
    );
};

export default ResetPassword;
