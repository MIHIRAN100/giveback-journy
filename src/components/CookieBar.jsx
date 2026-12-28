import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './CookieBar.css';

const DEFAULT_PREFERENCES = {
    essential: true,
    analytics: true,
    personalization: true,
    marketing: true,
};

const CookieBar = ({ onVisibilityChange }) => {
    const [visible, setVisible] = useState(false);
    const [showPreferences, setShowPreferences] = useState(false);
    const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);

    useEffect(() => {
        const accepted = localStorage.getItem('cookies_accepted');
        if (!accepted) {
            const timer = setTimeout(() => {
                setVisible(true);
                if (onVisibilityChange) onVisibilityChange(true);
            }, 1500);
            return () => clearTimeout(timer);
        }
    }, [onVisibilityChange]);

    const saveAndClose = (prefs) => {
        localStorage.setItem('cookies_accepted', 'true');
        localStorage.setItem('cookie_preferences', JSON.stringify(prefs));
        setShowPreferences(false);
        setVisible(false);
        if (onVisibilityChange) onVisibilityChange(false);
    };

    const handleAcceptAll = () => {
        saveAndClose({
            essential: true,
            analytics: true,
            personalization: true,
            marketing: true,
        });
    };

    const handleSavePreferences = () => {
        saveAndClose(preferences);
    };

    const togglePreference = (key) => {
        setPreferences((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    if (!visible) return null;

    return (
        <>
            <div className="cookie-consent-bar" role="region" aria-label="Cookie consent">
                <div className="cookie-consent-inner">
                    <div className="cookie-consent-copy">
                        <h2 className="cookie-consent-title">
                            Let&apos;s give you the best experience possible
                        </h2>
                        <p className="cookie-consent-text">
                            Giveback Journey uses cookies and other technologies, whether users are browsing our website or using our app. We do this to keep our platforms secure, measure their performance, deliver a personalized experience, improve our services and advertise them more relevantly. To do this, we and our trusted partners collect information about users, their purchases, activity, and their devices. Preferences can be changed at any time with future effect across your devices. For more information, see our{' '}
                            <Link to="/privacy-policy" className="cookie-privacy-link">
                                privacy policy
                            </Link>
                            .
                        </p>
                    </div>

                    <div className="cookie-consent-actions">
                        <button
                            type="button"
                            onClick={handleAcceptAll}
                            className="cookie-btn cookie-btn-primary"
                        >
                            Let&apos;s go
                        </button>
                        <button
                            type="button"
                            onClick={() => setShowPreferences(true)}
                            className="cookie-btn cookie-btn-secondary"
                        >
                            Change preferences
                        </button>
                    </div>
                </div>
            </div>

            {showPreferences && (
                <div
                    className="cookie-prefs-backdrop"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="cookie-prefs-heading"
                >
                    <div className="cookie-prefs-modal">
                        <div className="cookie-prefs-header">
                            <h3 id="cookie-prefs-heading">Cookie Preferences</h3>
                            <button
                                type="button"
                                className="cookie-prefs-close"
                                onClick={() => setShowPreferences(false)}
                                aria-label="Close cookie preferences"
                            >
                                &times;
                            </button>
                        </div>

                        <div className="cookie-prefs-body">
                            <div className="cookie-pref-item">
                                <div className="cookie-pref-info">
                                    <h4>Essential Cookies</h4>
                                    <p>Required to keep the platform secure and enable core site functionality.</p>
                                </div>
                                <label className="cookie-switch" aria-label="Essential cookies">
                                    <input type="checkbox" checked disabled />
                                    <span className="cookie-slider" />
                                </label>
                            </div>

                            <div className="cookie-pref-item">
                                <div className="cookie-pref-info">
                                    <h4>Performance &amp; Analytics</h4>
                                    <p>Helps us measure platform performance and improve our tours and services.</p>
                                </div>
                                <label className="cookie-switch" aria-label="Performance and analytics cookies">
                                    <input
                                        type="checkbox"
                                        checked={preferences.analytics}
                                        onChange={() => togglePreference('analytics')}
                                    />
                                    <span className="cookie-slider" />
                                </label>
                            </div>

                            <div className="cookie-pref-item">
                                <div className="cookie-pref-info">
                                    <h4>Personalization</h4>
                                    <p>Delivers a tailored experience based on your browsing and travel preferences.</p>
                                </div>
                                <label className="cookie-switch" aria-label="Personalization cookies">
                                    <input
                                        type="checkbox"
                                        checked={preferences.personalization}
                                        onChange={() => togglePreference('personalization')}
                                    />
                                    <span className="cookie-slider" />
                                </label>
                            </div>

                            <div className="cookie-pref-item">
                                <div className="cookie-pref-info">
                                    <h4>Advertising &amp; Marketing</h4>
                                    <p>Allows us and our partners to show more relevant travel and volunteer offers.</p>
                                </div>
                                <label className="cookie-switch" aria-label="Advertising and marketing cookies">
                                    <input
                                        type="checkbox"
                                        checked={preferences.marketing}
                                        onChange={() => togglePreference('marketing')}
                                    />
                                    <span className="cookie-slider" />
                                </label>
                            </div>
                        </div>

                        <div className="cookie-prefs-footer">
                            <button
                                type="button"
                                onClick={handleSavePreferences}
                                className="cookie-btn cookie-btn-secondary"
                            >
                                Save preferences
                            </button>
                            <button
                                type="button"
                                onClick={handleAcceptAll}
                                className="cookie-btn cookie-btn-primary"
                            >
                                Let&apos;s go
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default CookieBar;
