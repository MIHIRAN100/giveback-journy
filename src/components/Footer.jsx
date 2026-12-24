import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import gbRoundLogo from '../assets/gb_round_logo.png';

const Footer = () => {
    const [selectedLang, setSelectedLang] = useState('EN');
    const languages = ['EN', 'DE', 'ES', 'FR', 'NL'];

    return (
        <footer className="gb-footer">
            <style>{`
                .gb-footer {
                    position: relative;
                    background-color: #f8fafc;
                    color: #334155;
                    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                    padding: 36px 6% 48px;
                    margin-top: 0;
                    font-size: 13.5px;
                    line-height: 1.6;
                }
                .gb-footer-wave-top {
                    position: absolute;
                    top: -48px;
                    left: 0;
                    width: 100%;
                    height: 49px;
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
                    max-width: 1280px;
                    margin: 0 auto;
                }
                /* Top Trust & Associations Bar */
                .gb-footer-top {
                    display: flex;
                    flex-wrap: wrap;
                    align-items: center;
                    justify-content: space-between;
                    gap: 24px;
                    padding-bottom: 34px;
                    border-bottom: 1px solid #e2e8f0;
                }
                .gb-trustpilot {
                    display: flex;
                    flex-direction: column;
                    gap: 6px;
                }
                .gb-tp-row {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }
                .gb-tp-excellent {
                    font-weight: 700;
                    font-size: 15px;
                    color: #0f172a;
                }
                .gb-tp-stars {
                    display: inline-flex;
                    gap: 2px;
                }
                .gb-tp-star-box {
                    width: 20px;
                    height: 20px;
                    background-color: #00b67a;
                    color: #ffffff;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 11px;
                }
                .gb-tp-sub {
                    font-size: 12px;
                    color: #475569;
                    display: flex;
                    align-items: center;
                    gap: 5px;
                }
                .gb-tp-sub strong {
                    color: #0f172a;
                }
                .gb-associations {
                    display: flex;
                    flex-wrap: wrap;
                    align-items: center;
                    gap: 26px;
                }
                .gb-assoc-label {
                    font-weight: 700;
                    font-size: 13px;
                    color: #ffffff;
                    margin-right: 6px;
                }
                .gb-assoc-logo {
                    color: rgba(255, 255, 255, 0.82);
                    font-weight: 800;
                    font-size: 13px;
                    letter-spacing: 0.4px;
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    user-select: none;
                }
                .gb-assoc-logo.serif {
                    font-family: Georgia, serif;
                    letter-spacing: 0.8px;
                }
                .gb-assoc-badge {
                    background: rgba(255, 255, 255, 0.2);
                    color: #ffffff;
                    border-radius: 50%;
                    width: 26px;
                    height: 26px;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 10px;
                    font-weight: 700;
                }

                /* Middle 4-Column Links Grid */
                .gb-footer-grid {
                    display: grid;
                    grid-template-columns: repeat(4, 1fr);
                    gap: 32px;
                    padding: 36px 0 32px;
                }
                .gb-footer-col-group {
                    margin-bottom: 24px;
                }
                .gb-footer-col-group:last-child {
                    margin-bottom: 0;
                }
                .gb-footer-heading {
                    font-size: 13.5px;
                    font-weight: 700;
                    color: #0f172a;
                    margin: 0 0 12px 0;
                }
                .gb-footer-links {
                    list-style: none;
                    padding: 0;
                    margin: 0;
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                }
                .gb-footer-links a,
                .gb-footer-links span {
                    color: #475569;
                    text-decoration: none;
                    font-size: 13px;
                    transition: color 0.15s ease;
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                }
                .gb-footer-links a:hover {
                    color: #1ba352;
                    text-decoration: underline;
                }
                .gb-pill-badge {
                    background-color: #e0f2fe;
                    color: #0369a1;
                    font-size: 11px;
                    font-weight: 600;
                    padding: 2px 9px;
                    border-radius: 999px;
                    line-height: 1.4;
                }

                /* Bottom 4-Column Utility Bar */
                .gb-footer-bottom {
                    display: grid;
                    grid-template-columns: repeat(4, 1fr);
                    gap: 32px;
                    padding-top: 24px;
                    border-top: 1px solid rgba(255, 255, 255, 0.16);
                    align-items: start;
                }
                .gb-lang-pills {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 8px;
                }
                .gb-lang-btn {
                    background: transparent;
                    border: 1px solid rgba(255, 255, 255, 0.35);
                    color: #ffffff;
                    border-radius: 999px;
                    padding: 6px 14px;
                    font-size: 12px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.15s ease;
                }
                .gb-lang-btn:hover {
                    border-color: #ffffff;
                    background: rgba(255, 255, 255, 0.12);
                }
                .gb-lang-btn.active {
                    background: #ffffff;
                    border-color: #ffffff;
                    color: #1a2332;
                }
                .gb-social-icons {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding-top: 4px;
                }
                .gb-social-icons a {
                    width: 38px;
                    height: 38px;
                    border-radius: 50%;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    background: rgba(255, 255, 255, 0.6);
                    backdrop-filter: blur(12px) saturate(180%);
                    -webkit-backdrop-filter: blur(12px) saturate(180%);
                    border: 1px solid rgba(15, 23, 42, 0.1);
                    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
                    color: #334155;
                    font-size: 15px;
                    text-decoration: none;
                    transition: all 0.2s ease;
                }
                .gb-social-icons a:hover {
                    background: rgba(255, 255, 255, 0.9);
                    color: #3B7FBA;
                    border-color: rgba(59, 127, 186, 0.35);
                    transform: translateY(-2px);
                    box-shadow: 0 6px 16px rgba(59, 127, 186, 0.18);
                }
                .gb-payment-grid {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 8px;
                    max-width: 240px;
                }
                .gb-pay-badge {
                    background: #ffffff;
                    border: 1px solid #e2e8f0;
                    border-radius: 5px;
                    padding: 4px 8px;
                    font-size: 11px;
                    font-weight: 700;
                    color: #1e293b;
                    display: inline-flex;
                    align-items: center;
                    gap: 4px;
                    height: 26px;
                    box-sizing: border-box;
                }
                .gb-app-buttons {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 10px;
                }
                .gb-app-btn {
                    background: #0f172a;
                    color: #ffffff;
                    border-radius: 7px;
                    padding: 6px 12px;
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    text-decoration: none;
                    transition: opacity 0.15s ease;
                }
                .gb-app-btn:hover {
                    opacity: 0.88;
                }
                .gb-app-btn i {
                    font-size: 18px;
                }
                .gb-app-text {
                    display: flex;
                    flex-direction: column;
                    line-height: 1.15;
                }
                .gb-app-small {
                    font-size: 8.5px;
                    opacity: 0.85;
                }
                .gb-app-big {
                    font-size: 12.5px;
                    font-weight: 600;
                }

                @media (max-width: 1024px) {
                    .gb-footer-grid,
                    .gb-footer-bottom {
                        grid-template-columns: repeat(2, 1fr);
                    }
                }
                @media (max-width: 640px) {
                    .gb-footer-grid,
                    .gb-footer-bottom {
                        grid-template-columns: 1fr;
                        gap: 24px;
                    }
                }
            `}</style>

            <div className="gb-footer-wave-top">
                <svg viewBox="0 0 1200 120" preserveAspectRatio="none">
                    <path d="M0,120 Q600,0 1200,120 L1200,120 L0,120 Z" fill="#f8fafc"></path>
                </svg>
            </div>

            <div className="gb-footer-inner">
                {/* Top Row: Trustpilot & Associations */}
                <div className="gb-footer-top">
                    <div className="gb-trustpilot">
                        <div className="gb-tp-row">
                            <span className="gb-tp-excellent">Excellent</span>
                            <div className="gb-tp-stars">
                                {[1, 2, 3, 4, 5].map((n) => (
                                    <span key={n} className="gb-tp-star-box">
                                        <i className="fa-solid fa-star"></i>
                                    </span>
                                ))}
                            </div>
                        </div>
                        <div className="gb-tp-sub">
                            <strong>1,000+</strong> reviews on
                            <i className="fa-solid fa-star" style={{ color: '#00b67a' }}></i>
                            <strong>Trustpilot</strong>
                        </div>
                    </div>

                    <div className="gb-associations" style={{ maxWidth: '520px', textAlign: 'right' }}>
                        <span style={{ fontStyle: 'italic', fontSize: '14px', color: '#475569', lineHeight: 1.5 }}>
                            “Travel with purpose. Give back with heart. Experience the real Sri Lanka.”
                        </span>
                    </div>
                </div>

                {/* Middle Row: 4-Column Navigation */}
                <div className="gb-footer-grid">
                    {/* Column 1 */}
                    <div>
                        <div className="gb-footer-col-group">
                            <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', textDecoration: 'none', marginBottom: '8px' }}>
                                <img src={gbRoundLogo} alt="Giveback Journey Logo" style={{ width: '38px', height: '38px', objectFit: 'contain', borderRadius: '50%' }} />
                                <span style={{ fontSize: '18px', fontWeight: 700, color: '#0f172a', letterSpacing: '-0.3px' }}>
                                    Giveback Journey<span style={{ color: '#1ba352' }}>.</span>
                                </span>
                            </Link>
                            <p style={{ margin: 0, fontSize: '12.5px', color: '#475569', lineHeight: 1.55, maxWidth: '240px' }}>
                                Empowering Sri Lankan communities through meaningful travel, ethical volunteering, and authentic cultural immersion.
                            </p>
                        </div>
                        <div className="gb-footer-col-group">
                            <h4 className="gb-footer-heading">Travelers</h4>
                            <ul className="gb-footer-links">
                                <li><Link to="/exclusive-journeys">Traveler Stories</Link></li>
                                <li>
                                    <Link to="/packages">
                                        Win an Adventure <span className="gb-pill-badge">Enter Now!</span>
                                    </Link>
                                </li>
                                <li><Link to="/">Why GiveBack Journey?</Link></li>
                                <li><Link to="/account">After your booking</Link></li>
                                <li><Link to="/terms-and-conditions">Cancellation policy</Link></li>
                                <li><Link to="/volunteer">Community</Link></li>
                            </ul>
                        </div>
                    </div>

                    {/* Column 2 */}
                    <div>
                        <div className="gb-footer-col-group">
                            <h4 className="gb-footer-heading">Volunteer &amp; Tours</h4>
                            <ul className="gb-footer-links">
                                <li><Link to="/volunteer">Volunteer programs</Link></li>
                                <li><Link to="/packages">Sri Lanka tour packages</Link></li>
                                <li><Link to="/exclusive-journeys">Exclusive journeys</Link></li>
                            </ul>
                        </div>
                        <div className="gb-footer-col-group">
                            <h4 className="gb-footer-heading">Programs</h4>
                            <ul className="gb-footer-links">
                                <li><Link to="/volunteer">Medical electives</Link></li>
                                <li><Link to="/volunteer">Teaching placements</Link></li>
                                <li><Link to="/volunteer">Construction &amp; renovation</Link></li>
                                <li><Link to="/volunteer">Women's skills &amp; livelihoods</Link></li>
                                <li><Link to="/login">Volunteer log in</Link></li>
                            </ul>
                        </div>
                    </div>

                    {/* Column 3 */}
                    <div>
                        <div className="gb-footer-col-group">
                            <h4 className="gb-footer-heading">Guides</h4>
                            <ul className="gb-footer-links">
                                <li><Link to="/packages">Guide of the Year</Link></li>
                                <li><Link to="/contact">Guide registration</Link></li>
                                <li><Link to="/login">Guide log in</Link></li>
                            </ul>
                        </div>
                        <div className="gb-footer-col-group">
                            <h4 className="gb-footer-heading">Partners</h4>
                            <ul className="gb-footer-links">
                                <li><Link to="/contact">Travel agents &amp; advisors</Link></li>
                                <li><Link to="/contact">Affiliates &amp; creators</Link></li>
                                <li><Link to="/nda">Partner NDA</Link></li>
                                <li><Link to="/privacy-policy">Privacy policy</Link></li>
                                <li><Link to="/cookie-policy">Cookie policy</Link></li>
                            </ul>
                        </div>
                    </div>

                    {/* Column 4 */}
                    <div>
                        <div className="gb-footer-col-group">
                            <h4 className="gb-footer-heading">Support</h4>
                            <ul className="gb-footer-links">
                                <li><Link to="/contact">Contact us</Link></li>
                                <li><Link to="/contact">Help center</Link></li>
                                <li><span>Sri Lanka +94 77 494 4909</span></li>
                                <li><span>Email Hello@givebackjourney.com</span></li>
                                <li><span>Ambalangoda &amp; Kandy, Sri Lanka</span></li>
                            </ul>
                        </div>
                        <div className="gb-footer-col-group">
                            <h4 className="gb-footer-heading">Follow Us</h4>
                            <div className="gb-social-icons">
                                <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">
                                    <i className="fa-brands fa-facebook-f"></i>
                                </a>
                                <a href="https://www.tiktok.com" target="_blank" rel="noreferrer" aria-label="TikTok">
                                    <i className="fa-brands fa-tiktok"></i>
                                </a>
                                <a href="https://www.instagram.com/giveback_journey?igsh=b3J1ZzJkN2t5aG1l" target="_blank" rel="noreferrer" aria-label="Instagram">
                                    <i className="fa-brands fa-instagram"></i>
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
                </div>
            </div>
        </footer>
    );
};

export default Footer;
