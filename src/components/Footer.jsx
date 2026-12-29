import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCurrency } from '../context/CurrencyContext';
import gbRoundLogo from '../assets/gb_round_logo.png';

const CURRENCY_LABELS = {
    USD: 'U.S. Dollar ($)',
    EUR: 'Euro (€)',
    GBP: 'British Pound (£)',
    AUD: 'Australian Dollar (A$)',
    LKR: 'Sri Lankan Rupee (Rs.)',
};

const LANGUAGES = [
    { code: 'EN-GB', label: 'English (United Kingdom)', flag: 'https://flagcdn.com/w40/gb.png' },
    { code: 'EN-US', label: 'English (United States)', flag: 'https://flagcdn.com/w40/us.png' },
    { code: 'DE', label: 'Deutsch', flag: 'https://flagcdn.com/w40/de.png' },
    { code: 'ES', label: 'Español', flag: 'https://flagcdn.com/w40/es.png' },
    { code: 'FR', label: 'Français', flag: 'https://flagcdn.com/w40/fr.png' },
    { code: 'NL', label: 'Nederlands', flag: 'https://flagcdn.com/w40/nl.png' },
];

const Footer = () => {
    const [selectedLang, setSelectedLang] = useState('EN-GB');
    const { currency, setCurrency, currencies } = useCurrency();
    const activeLanguage = LANGUAGES.find((l) => l.code === selectedLang) || LANGUAGES[0];

    return (
        <footer className="gb-footer">
            <style>{`
                .gb-footer {
                    position: relative;
                    z-index: 2;
                    background: #2F3F4C;
                    color: #e2e8f0;
                    font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                    padding: 44px 5% 32px;
                    margin-top: 0;
                    font-size: 13.5px;
                    line-height: 1.6;
                }

                .gb-footer-wave-top {
                    position: absolute;
                    top: -47px;
                    left: 0;
                    width: 100%;
                    height: 48px;
                    overflow: hidden;
                    line-height: 0;
                    pointer-events: none;
                }

                .gb-footer-wave-top svg {
                    display: block;
                    width: 100%;
                    height: 100%;
                }

                .gb-footer-inner {
                    max-width: 1240px;
                    margin: 0 auto;
                }

                .gb-footer-grid {
                    display: grid;
                    grid-template-columns: 1.35fr 1.15fr 1.15fr 0.9fr 1.15fr;
                    gap: 36px;
                    padding-bottom: 44px;
                }

                /* Column 1: Language & Currency Selectors */
                .gb-select-group {
                    display: flex;
                    flex-direction: column;
                    gap: 18px;
                }

                .gb-select-field {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                }

                .gb-select-label {
                    font-size: 13.5px;
                    font-weight: 500;
                    color: #f8fafc;
                }

                .gb-select-wrap {
                    position: relative;
                    width: 100%;
                    max-width: 245px;
                }

                .gb-select {
                    width: 100%;
                    appearance: none;
                    -webkit-appearance: none;
                    background-color: #ffffff;
                    color: #0f172a;
                    border: none;
                    border-radius: 6px;
                    padding: 12px 38px 12px 14px;
                    font-family: inherit;
                    font-size: 14px;
                    font-weight: 500;
                    cursor: pointer;
                    outline: none;
                    transition: box-shadow 0.2s ease;
                }

                .gb-select:focus {
                    box-shadow: 0 0 0 2px #1ba352;
                }

                .gb-select.has-flag {
                    padding-left: 42px;
                }

                .gb-select-flag {
                    position: absolute;
                    left: 13px;
                    top: 50%;
                    transform: translateY(-50%);
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    pointer-events: none;
                }

                .gb-select-chevron {
                    position: absolute;
                    right: 14px;
                    top: 50%;
                    transform: translateY(-50%);
                    color: #334155;
                    font-size: 12px;
                    pointer-events: none;
                }

                /* Brand & Contact Column */
                .gb-brand-link {
                    display: inline-flex;
                    align-items: center;
                    gap: 10px;
                    text-decoration: none;
                    margin-bottom: 12px;
                }

                .gb-brand-logo {
                    width: 34px;
                    height: 34px;
                    border-radius: 50%;
                    object-fit: contain;
                    background: #ffffff;
                    padding: 2px;
                }

                .gb-brand-name {
                    font-size: 16px;
                    font-weight: 700;
                    color: #ffffff;
                    letter-spacing: -0.01em;
                }

                .gb-brand-name span {
                    color: #1ba352;
                }

                .gb-brand-desc {
                    margin: 0 0 14px 0;
                    font-size: 13px;
                    color: #94a3b8;
                    line-height: 1.55;
                }

                .gb-contact-meta {
                    display: flex;
                    flex-direction: column;
                    gap: 6px;
                    font-size: 12.5px;
                    color: #cbd5e1;
                }

                .gb-contact-meta a {
                    color: #cbd5e1;
                    text-decoration: none;
                    transition: color 0.15s ease;
                }

                .gb-contact-meta a:hover {
                    color: #1ba352;
                }

                /* Navigation Columns */
                .gb-footer-heading {
                    font-size: 15px;
                    font-weight: 700;
                    color: #ffffff;
                    margin: 0 0 16px 0;
                }

                .gb-footer-links {
                    list-style: none;
                    padding: 0;
                    margin: 0;
                    display: flex;
                    flex-direction: column;
                    gap: 11px;
                }

                .gb-footer-links a {
                    color: #e2e8f0;
                    text-decoration: underline;
                    text-decoration-color: rgba(226, 232, 240, 0.45);
                    text-underline-offset: 3px;
                    font-size: 13.5px;
                    transition: color 0.15s ease, text-decoration-color 0.15s ease;
                }

                .gb-footer-links a:hover {
                    color: #1ba352;
                    text-decoration-color: #1ba352;
                }

                /* Payment Badges Grid */
                .gb-pay-section {
                    margin-top: 24px;
                }

                .gb-pay-heading {
                    font-size: 14px;
                    font-weight: 700;
                    color: #ffffff;
                    margin: 0 0 12px 0;
                }

                .gb-payment-grid {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 8px;
                }

                .gb-pay-logo-card {
                    background: #ffffff;
                    border-radius: 5px;
                    height: 36px;
                    padding: 0 11px;
                    display: inline-flex;
                    align-items: center;
                    gap: 7px;
                    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
                    user-select: none;
                }

                .gb-pay-logo-icon {
                    width: 20px;
                    height: 20px;
                    flex-shrink: 0;
                    display: block;
                }

                .gb-pay-logo-text {
                    display: flex;
                    flex-direction: column;
                    line-height: 1.05;
                }

                .gb-pay-logo-main {
                    font-size: 10.5px;
                    font-weight: 900;
                    letter-spacing: 0.02em;
                    color: #071b22;
                    text-transform: uppercase;
                }

                .gb-pay-logo-sub {
                    font-size: 8px;
                    font-weight: 700;
                    letter-spacing: 0.04em;
                    color: #1ba352;
                    text-transform: uppercase;
                }

                /* Bottom Copyright & Social Bar */
                .gb-footer-bottom {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    flex-wrap: wrap;
                    gap: 16px;
                    padding-top: 24px;
                    border-top: 1px solid rgba(255, 255, 255, 0.1);
                }

                .gb-copyright {
                    margin: 0;
                    font-size: 13px;
                    color: #cbd5e1;
                }

                .gb-social-icons {
                    display: flex;
                    align-items: center;
                    gap: 18px;
                }

                .gb-social-icons a {
                    color: #ffffff;
                    font-size: 17px;
                    text-decoration: none;
                    transition: color 0.15s ease, transform 0.15s ease;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                }

                .gb-social-icons a:hover {
                    color: #1ba352;
                    transform: translateY(-2px);
                }

                @media (max-width: 1080px) {
                    .gb-footer-grid {
                        grid-template-columns: repeat(3, 1fr);
                        gap: 32px;
                    }
                }

                @media (max-width: 768px) {
                    .gb-footer {
                        padding: 28px 18px 26px;
                        font-size: 12.5px;
                    }

                    .gb-footer-wave-top {
                        top: -27px;
                        height: 28px;
                    }

                    .gb-footer-grid {
                        grid-template-columns: repeat(2, 1fr);
                        gap: 18px 16px;
                        padding-bottom: 22px;
                    }

                    .gb-col-brand {
                        order: 1;
                        grid-column: 1 / -1;
                        padding-bottom: 16px;
                        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                    }

                    .gb-brand-link {
                        margin-bottom: 8px;
                    }

                    .gb-brand-logo {
                        width: 30px;
                        height: 30px;
                    }

                    .gb-brand-name {
                        font-size: 15px;
                    }

                    .gb-brand-desc {
                        font-size: 12.5px;
                        margin-bottom: 10px;
                        line-height: 1.5;
                    }

                    .gb-contact-meta {
                        flex-direction: row;
                        flex-wrap: wrap;
                        gap: 6px 14px;
                        font-size: 12px;
                    }

                    .gb-col-selectors {
                        order: 2;
                        grid-column: 1 / -1;
                        display: grid;
                        grid-template-columns: 1fr 1fr;
                        gap: 10px;
                        padding-bottom: 16px;
                        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
                    }

                    .gb-select-field {
                        gap: 5px;
                    }

                    .gb-select-label {
                        font-size: 11.5px;
                        font-weight: 600;
                        color: #cbd5e1;
                        letter-spacing: 0.02em;
                    }

                    .gb-select-wrap {
                        max-width: 100%;
                    }

                    .gb-select {
                        padding: 9px 28px 9px 10px;
                        font-size: 12.5px;
                        border-radius: 10px;
                    }

                    .gb-select.has-flag {
                        padding-left: 34px;
                    }

                    .gb-select-flag {
                        left: 10px;
                    }

                    .gb-select-chevron {
                        right: 10px;
                        font-size: 10px;
                    }

                    .gb-col-support {
                        order: 3;
                    }

                    .gb-col-company {
                        order: 4;
                    }

                    .gb-col-work {
                        order: 5;
                        grid-column: 1 / -1;
                        padding-top: 16px;
                        border-top: 1px solid rgba(255, 255, 255, 0.08);
                    }

                    .gb-footer-heading {
                        font-size: 13.5px;
                        margin-bottom: 10px;
                        letter-spacing: 0.01em;
                    }

                    .gb-footer-links {
                        gap: 8px;
                    }

                    .gb-footer-links a {
                        font-size: 12.5px;
                        text-decoration: none;
                        color: #cbd5e1;
                    }

                    .gb-col-work .gb-footer-links {
                        flex-direction: row;
                        flex-wrap: wrap;
                        gap: 8px;
                    }

                    .gb-col-work .gb-footer-links a {
                        display: inline-block;
                        background: rgba(255, 255, 255, 0.08);
                        border: 1px solid rgba(255, 255, 255, 0.12);
                        padding: 6px 11px;
                        border-radius: 999px;
                        font-size: 12px;
                        color: #f1f5f9;
                    }

                    .gb-pay-section {
                        margin-top: 16px;
                    }

                    .gb-pay-heading {
                        font-size: 13px;
                        margin-bottom: 10px;
                    }

                    .gb-payment-grid {
                        gap: 8px;
                    }

                    .gb-pay-logo-card {
                        height: 32px;
                        padding: 0 9px;
                        border-radius: 7px;
                        gap: 6px;
                    }

                    .gb-pay-logo-icon {
                        width: 17px;
                        height: 17px;
                    }

                    .gb-pay-logo-main {
                        font-size: 9.5px;
                    }

                    .gb-pay-logo-sub {
                        font-size: 7.5px;
                    }

                    .gb-footer-bottom {
                        flex-direction: column-reverse;
                        align-items: center;
                        text-align: center;
                        gap: 14px;
                        padding-top: 18px;
                    }

                    .gb-social-icons {
                        gap: 10px;
                    }

                    .gb-social-icons a {
                        width: 36px;
                        height: 36px;
                        border-radius: 50%;
                        background: rgba(255, 255, 255, 0.09);
                        border: 1px solid rgba(255, 255, 255, 0.12);
                        font-size: 14px;
                    }

                    .gb-copyright {
                        font-size: 11.5px;
                        color: #94a3b8;
                    }
                }
            `}</style>

            <div className="gb-footer-wave-top" aria-hidden="true">
                <svg viewBox="0 0 1200 120" preserveAspectRatio="none">
                    <path d="M0,120 Q600,0 1200,120 L1200,120 L0,120 Z" fill="#2F3F4C" />
                </svg>
            </div>

            <div className="gb-footer-inner">
                <div className="gb-footer-grid">
                    {/* Column 1: Language & Currency */}
                    <div className="gb-select-group gb-col-selectors">
                        <div className="gb-select-field">
                            <label htmlFor="footer-language" className="gb-select-label">
                                Language
                            </label>
                            <div className="gb-select-wrap">
                                <span className="gb-select-flag" aria-hidden="true">
                                    <img
                                        src={activeLanguage.flag}
                                        alt=""
                                        style={{ width: '18px', height: '18px', borderRadius: '50%', objectFit: 'cover', display: 'inline-block' }}
                                    />
                                </span>
                                <select
                                    id="footer-language"
                                    className="gb-select has-flag"
                                    value={selectedLang}
                                    onChange={(e) => setSelectedLang(e.target.value)}
                                >
                                    {LANGUAGES.map((lang) => (
                                        <option key={lang.code} value={lang.code}>
                                            {lang.label}
                                        </option>
                                    ))}
                                </select>
                                <i className="fa-solid fa-chevron-down gb-select-chevron" aria-hidden="true"></i>
                            </div>
                        </div>

                        <div className="gb-select-field">
                            <label htmlFor="footer-currency" className="gb-select-label">
                                Currency
                            </label>
                            <div className="gb-select-wrap">
                                <span className="gb-select-flag" aria-hidden="true">
                                    {currencies[currency]?.icon}
                                </span>
                                <select
                                    id="footer-currency"
                                    className="gb-select has-flag"
                                    value={currency}
                                    onChange={(e) => setCurrency(e.target.value)}
                                >
                                    {Object.keys(currencies).map((code) => (
                                        <option key={code} value={code}>
                                            {CURRENCY_LABELS[code] || code}
                                        </option>
                                    ))}
                                </select>
                                <i className="fa-solid fa-chevron-down gb-select-chevron" aria-hidden="true"></i>
                            </div>
                        </div>
                    </div>

                    {/* Column 2: Brand & Direct Contact */}
                    <div className="gb-col-brand">
                        <Link to="/" className="gb-brand-link">
                            <img src={gbRoundLogo} alt="Giveback Journey" className="gb-brand-logo" />
                            <span className="gb-brand-name">
                                Giveback Journey<span>.</span>
                            </span>
                        </Link>
                        <p className="gb-brand-desc">
                            Meaningful Sri Lanka tours, ethical volunteering, and authentic local experiences.
                        </p>
                        <div className="gb-contact-meta">
                            <span>Ambalangoda &amp; Kandy, Sri Lanka</span>
                            <a href="tel:+94774944909">+94 77 494 4909</a>
                            <a href="mailto:Hello@givebackjourney.com">Hello@givebackjourney.com</a>
                        </div>
                    </div>

                    {/* Column 3: Support */}
                    <div className="gb-col-support">
                        <h4 className="gb-footer-heading">Support</h4>
                        <ul className="gb-footer-links">
                            <li><Link to="/contact">Contact</Link></li>
                            <li><Link to="/privacy-policy">Privacy Policy</Link></li>
                            <li><Link to="/cookie-policy">Cookies &amp; Preferences</Link></li>
                            <li><Link to="/terms-and-conditions">Terms and Conditions</Link></li>
                            <li><Link to="/nda">Partner NDA</Link></li>
                            <li><Link to="/account">My Bookings</Link></li>
                        </ul>
                    </div>

                    {/* Column 4: Company / Explore */}
                    <div className="gb-col-company">
                        <h4 className="gb-footer-heading">Company</h4>
                        <ul className="gb-footer-links">
                            <li><Link to="/about-us">About Us</Link></li>
                            <li><Link to="/packages">Tour Packages</Link></li>
                            <li><Link to="/volunteer">Volunteer Programs</Link></li>
                            <li><Link to="/exclusive-journeys">Exclusive Journeys</Link></li>
                            <li><Link to="/compare">Compare Tours</Link></li>
                        </ul>
                    </div>

                    {/* Column 5: Work With Us & Ways You Can Pay */}
                    <div className="gb-col-work">
                        <h4 className="gb-footer-heading">Work With Us</h4>
                        <ul className="gb-footer-links">
                            <li><Link to="/volunteer-inquiry">Join as a Volunteer</Link></li>
                            <li><Link to="/contact">As a Travel Partner</Link></li>
                            <li><Link to="/contact">As a Content Creator</Link></li>
                        </ul>

                        <div className="gb-pay-section">
                            <h4 className="gb-pay-heading">Ways You Can Pay</h4>
                            <div className="gb-payment-grid" aria-label="Accepted payment methods">
                                <div className="gb-pay-logo-card" title="PayPal">
                                    <svg className="gb-pay-logo-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                        <path d="M7.8 20.5H5.2C4.8 20.5 4.5 20.1 4.6 19.7L6.9 5.3C7 4.7 7.5 4.2 8.1 4.2H14.2C17.1 4.2 18.8 5.6 18.4 8.4C18 11.4 15.9 13 12.9 13H10.7L9.7 19.5C9.6 20.1 9.1 20.5 8.5 20.5H7.8Z" fill="#003087" />
                                        <path d="M10.4 21.2H8.2C7.8 21.2 7.5 20.8 7.6 20.4L9.5 8.7C9.6 8.2 10 7.8 10.6 7.8H15.6C18.1 7.8 19.6 9 19.2 11.4C18.8 14 17 15.4 14.4 15.4H12.5L11.7 20.2C11.6 20.8 11 21.2 10.4 21.2Z" fill="#0079C1" fillOpacity="0.92" />
                                    </svg>
                                    <span style={{ fontSize: '12.5px', fontWeight: 900, fontStyle: 'italic', letterSpacing: '-0.02em' }}>
                                        <span style={{ color: '#003087' }}>Pay</span>
                                        <span style={{ color: '#0079C1' }}>Pal</span>
                                    </span>
                                </div>
                                <div className="gb-pay-logo-card" title="Bank Transfer">
                                    <svg className="gb-pay-logo-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                        <path d="M12 3L2 8.5V10H22V8.5L12 3Z" fill="#0f3d4c" />
                                        <path d="M5 11.5V17.5M9.67 11.5V17.5M14.33 11.5V17.5M19 11.5V17.5" stroke="#1ba352" strokeWidth="2.2" strokeLinecap="round" />
                                        <rect x="2" y="19" width="20" height="2.2" rx="1" fill="#0f3d4c" />
                                    </svg>
                                    <span className="gb-pay-logo-text">
                                        <span className="gb-pay-logo-main">Bank</span>
                                        <span className="gb-pay-logo-sub">Transfer</span>
                                    </span>
                                </div>
                                <div className="gb-pay-logo-card" title="Cash on Hand">
                                    <svg className="gb-pay-logo-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                        <rect x="2" y="5.5" width="20" height="13" rx="2.5" fill="#1ba352" />
                                        <rect x="4" y="7.5" width="16" height="9" rx="1.2" stroke="#ffffff" strokeWidth="1.2" strokeOpacity="0.85" />
                                        <circle cx="12" cy="12" r="2.6" fill="#ffffff" />
                                        <circle cx="6.5" cy="12" r="0.9" fill="#ffffff" />
                                        <circle cx="17.5" cy="12" r="0.9" fill="#ffffff" />
                                    </svg>
                                    <span className="gb-pay-logo-text">
                                        <span className="gb-pay-logo-main">Cash</span>
                                        <span className="gb-pay-logo-sub">On Hand</span>
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar: Copyright & Social Icons */}
                <div className="gb-footer-bottom">
                    <p className="gb-copyright">
                        &copy; 2026 Giveback Journey. Crafted with purpose in Sri Lanka.
                    </p>
                    <div className="gb-social-icons">
                        <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">
                            <i className="fa-brands fa-facebook-f"></i>
                        </a>
                        <a href="https://www.instagram.com/giveback_journey?igsh=b3J1ZzJkN2t5aG1l" target="_blank" rel="noreferrer" aria-label="Instagram">
                            <i className="fa-brands fa-instagram"></i>
                        </a>
                        <a href="https://www.tiktok.com" target="_blank" rel="noreferrer" aria-label="TikTok">
                            <i className="fa-brands fa-tiktok"></i>
                        </a>
                        <a href="https://pinterest.com" target="_blank" rel="noreferrer" aria-label="Pinterest">
                            <i className="fa-brands fa-pinterest-p"></i>
                        </a>
                        <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube">
                            <i className="fa-brands fa-youtube"></i>
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
