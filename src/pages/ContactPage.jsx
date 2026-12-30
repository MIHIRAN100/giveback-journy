import React, { useState, useEffect, useRef } from 'react';
import ScrollReveal from '../components/ScrollReveal';
import emailjs from '@emailjs/browser';

const subjectOptions = [
    { value: 'General Inquiry', label: 'General' },
    { value: 'Booking a Tour', label: 'Book a Tour' },
    { value: 'Customizing an Itinerary', label: 'Custom Plan' },
    { value: 'Group Travel (8+ People)', label: 'Group (8+)' },
    { value: 'Volunteering Projects', label: 'Volunteering' },
];

const contactFaqs = [
    {
        q: 'Can I customize my tour?',
        a: 'Absolutely! All our signature tours can be fully customized to match your pace, interests, and budget.',
    },
    {
        q: 'When is the best time to visit?',
        a: 'Sri Lanka is a year-round destination. The west/south is best from Dec-April, while the east is perfect from May-Sept.',
    },
    {
        q: "What's included in the price?",
        a: 'Typically, our tours include accommodation, private transport, breakfast, and all listed entrance fees.',
    },
    {
        q: 'Is it safe for solo travelers?',
        a: 'Sri Lanka is very welcoming to solo travelers. Our private drivers act as guides and companions for added safety.',
    },
];

const ContactPage = () => {
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [openFaqIndex, setOpenFaqIndex] = useState(0);
    const isSending = useRef(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: 'General Inquiry',
        details: ''
    });

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isSending.current) return;
        isSending.current = true;
        setLoading(true);

        // Auto-fix common email typos to prevent delivery failure
        let cleanEmail = formData.email.trim().toLowerCase();
        if (cleanEmail.endsWith('@gmai.com')) cleanEmail = cleanEmail.replace('@gmai.com', '@gmail.com');

        const SERVICE_ID = "service_95ud991";
        const TEMPLATE_ID = "template_fvq4czg";
        const PUBLIC_KEY = "Z-S0sHMSNtxZTuFwF";

        const templateParams = {
            name: formData.name,
            email: cleanEmail,
            reply_to: cleanEmail,
            admin_email: "hello@givebackjourney.com",
            phone: 'N/A',
            birthday: 'N/A',
            notes: formData.details,
            tour_package: formData.subject,
            submitted_at: new Date().toLocaleString(),
            to_email: "hello@givebackjourney.com"
        };

        try {
            const res = await emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams, PUBLIC_KEY);
            if (res.status === 200) {
                setSubmitted(true);
                setTimeout(() => setSubmitted(false), 8000);
                setFormData({ name: '', email: '', subject: 'General Inquiry', details: '' });
            }
        } catch (err) {
            console.error('Submission error:', err);
            alert('Could not send inquiry. Please try again later.');
        } finally {
            setLoading(false);
            isSending.current = false;
        }
    };

    return (
        <div className="contact-page">
            <div className="contact-hero">
                <div className="contact-hero-overlay"></div>
                <div className="contact-hero-content">
                    <span className="section-tag contact-tag">
                        <span className="contact-live-dot" aria-hidden="true"></span>
                        Contact Us
                    </span>
                    <h1>We're here to help you <br className="contact-desktop-br" /> plan your next adventure</h1>
                    <p className="hero-sub">Whether you have a specific question about a tour or just want some island inspiration, our team of experts is ready to assist.</p>
                </div>
            </div>

            {/* Mobile-Only Floating Quick-Connect Hub (eliminates duplicate channel list on mobile) */}
            <div className="contact-mobile-hub" aria-label="Direct contact options">
                <a
                    href="https://wa.me/94774944909"
                    target="_blank"
                    rel="noreferrer"
                    className="mobile-hub-whatsapp"
                >
                    <span className="hub-wa-icon" aria-hidden="true">
                        <i className="fa-brands fa-whatsapp"></i>
                    </span>
                    <span className="hub-wa-text">
                        <strong>Chat on WhatsApp</strong>
                        <span>Fastest reply • +94 77 494 4909</span>
                    </span>
                    <i className="fa-solid fa-arrow-right hub-wa-arrow" aria-hidden="true"></i>
                </a>

                <div className="mobile-hub-secondary">
                    <a href="tel:+94774944909" className="mobile-hub-tile">
                        <span className="hub-tile-icon" aria-hidden="true">
                            <i className="fa-solid fa-phone"></i>
                        </span>
                        <span className="hub-tile-text">
                            <strong>Call Directly</strong>
                            <span>Mon–Fri, 9–6 SL</span>
                        </span>
                    </a>

                    <a href="mailto:hello@givebackjourney.com" className="mobile-hub-tile">
                        <span className="hub-tile-icon" aria-hidden="true">
                            <i className="fa-solid fa-envelope"></i>
                        </span>
                        <span className="hub-tile-text">
                            <strong>Email Team</strong>
                            <span>Plans & quotes</span>
                        </span>
                    </a>
                </div>
            </div>

            <section className="contact-modern-container">
                <div className="contact-grid">
                    {/* Left Column (Desktop) / Below Form (Mobile): Human Touch & Headquarters */}
                    <div className="contact-details-column">
                        <ScrollReveal margin="-20px" duration={0.45} y={16}>
                            <div className="contact-mobile-info-card">
                                <div className="contact-desc-block">
                                    <span className="contact-mobile-kicker">Local Sri Lanka Team</span>
                                    <h2>Talk to a human</h2>
                                    <p>No automated bots here. When you reach out, you'll speak directly with one of our experienced travel designers who knows Sri Lanka like the back of their hand.</p>
                                </div>

                                {/* Desktop channel list (hidden on mobile because Quick-Connect Hub handles it above) */}
                                <div className="contact-channels">
                                    <a
                                        href="https://wa.me/94774944909"
                                        target="_blank"
                                        rel="noreferrer"
                                        className="channel-item channel-link-card"
                                    >
                                        <div className="channel-icon"><i className="fa-brands fa-whatsapp"></i></div>
                                        <div className="channel-info">
                                            <h4>WhatsApp Support</h4>
                                            <p>Fastest for quick questions</p>
                                            <span className="channel-value">+94 77 494 4909</span>
                                        </div>
                                    </a>

                                    <a href="tel:+94774944909" className="channel-item channel-link-card">
                                        <div className="channel-icon"><i className="fa-solid fa-phone"></i></div>
                                        <div className="channel-info">
                                            <h4>Call Us Directly</h4>
                                            <p>Mon-Fri, 9am - 6pm (SL Time)</p>
                                            <span className="channel-value">+94 77 494 4909</span>
                                        </div>
                                    </a>

                                    <a href="mailto:hello@givebackjourney.com" className="channel-item channel-link-card">
                                        <div className="channel-icon"><i className="fa-solid fa-envelope"></i></div>
                                        <div className="channel-info">
                                            <h4>Email Inquiries</h4>
                                            <p>Detailed plans & quotes</p>
                                            <span className="channel-value">hello@givebackjourney.com</span>
                                        </div>
                                    </a>
                                </div>

                                <div className="office-location">
                                    <div className="office-location-head">
                                        <span className="office-pin-icon" aria-hidden="true">
                                            <i className="fa-solid fa-location-dot"></i>
                                        </span>
                                        <h4>Our Headquarters</h4>
                                    </div>
                                    <p>
                                        Give Back Journey (Pvt) Ltd.<br/>
                                        Sirimadura, Viharagoda,<br/>
                                        Wathugedara, Ambalangoda,<br/>
                                        Sri Lanka.
                                    </p>
                                    <a
                                        href="https://maps.google.com/?q=Wathugedara,Ambalangoda,Sri+Lanka"
                                        target="_blank"
                                        rel="noreferrer"
                                        className="office-map-link"
                                    >
                                        Open in Google Maps <i className="fa-solid fa-arrow-up-right-from-square"></i>
                                    </a>
                                </div>
                            </div>
                        </ScrollReveal>
                    </div>

                    {/* Right Column (Desktop) / Primary Top Card (Mobile): Inquiry Form */}
                    <div id="contact-form" className="contact-form-column">
                        <ScrollReveal margin="-20px" duration={0.45} y={16} delay={0.04}>
                            <div className="modern-form-card">
                                {submitted ? (
                                    <div className="submission-success">
                                        <div className="success-icon"><i className="fa-solid fa-paper-plane"></i></div>
                                        <h2>Message Sent!</h2>
                                        <p>Thank you for reaching out. A travel designer will review your inquiry and get back to you within 24 hours.</p>
                                        <button className="btn-modern btn-black" onClick={() => setSubmitted(false)}>Send Another Message</button>
                                    </div>
                                ) : (
                                    <>
                                        <div className="form-header">
                                            <span className="contact-form-badge">
                                                <i className="fa-regular fa-clock" aria-hidden="true"></i> Replies within 24h
                                            </span>
                                            <h3>Share your travel dreams</h3>
                                            <p>Fill out the form below and we'll start crafting your custom itinerary.</p>
                                        </div>
                                        <form onSubmit={handleSubmit} className="premium-form">
                                            <div className="input-group">
                                                <label htmlFor="contact-name">Your Name</label>
                                                <div className="input-with-icon">
                                                    <i className="fa-regular fa-user input-field-icon" aria-hidden="true"></i>
                                                    <input
                                                        id="contact-name"
                                                        type="text"
                                                        placeholder="e.g. Alexander Mitchell"
                                                        value={formData.name}
                                                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                                                        required
                                                    />
                                                </div>
                                            </div>

                                            <div className="input-group">
                                                <label htmlFor="contact-email">Email Address</label>
                                                <div className="input-with-icon">
                                                    <i className="fa-regular fa-envelope input-field-icon" aria-hidden="true"></i>
                                                    <input
                                                        id="contact-email"
                                                        type="email"
                                                        placeholder="name@email.com"
                                                        value={formData.email}
                                                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                                                        required
                                                    />
                                                </div>
                                            </div>

                                            <div className="input-group">
                                                <label htmlFor="contact-subject">What are you looking for?</label>
                                                {/* Mobile Tappable Topic Chips */}
                                                <div className="mobile-topic-chips" role="group" aria-label="Inquiry topic">
                                                    {subjectOptions.map((opt) => (
                                                        <button
                                                            key={opt.value}
                                                            type="button"
                                                            className={`topic-chip ${formData.subject === opt.value ? 'active' : ''}`}
                                                            onClick={() => setFormData({ ...formData, subject: opt.value })}
                                                            aria-pressed={formData.subject === opt.value}
                                                        >
                                                            {opt.label}
                                                        </button>
                                                    ))}
                                                </div>
                                                {/* Desktop Select */}
                                                <select
                                                    id="contact-subject"
                                                    className="desktop-subject-select"
                                                    value={formData.subject}
                                                    onChange={(e) => setFormData({...formData, subject: e.target.value})}
                                                >
                                                    {subjectOptions.map((opt) => (
                                                        <option key={opt.value} value={opt.value}>{opt.value}</option>
                                                    ))}
                                                </select>
                                            </div>

                                            <div className="input-group">
                                                <label htmlFor="contact-details">How can we help?</label>
                                                <textarea
                                                    id="contact-details"
                                                    rows="4"
                                                    placeholder="Tell us about your group size, preferred dates, or dream stops in Sri Lanka..."
                                                    value={formData.details}
                                                    onChange={(e) => setFormData({...formData, details: e.target.value})}
                                                    required
                                                ></textarea>
                                            </div>

                                            <button type="submit" className="btn-modern btn-black btn-block contact-submit-btn" disabled={loading}>
                                                <span>{loading ? 'Sending...' : 'Send My Inquiry'}</span>
                                                {!loading && <i className="fa-solid fa-paper-plane" aria-hidden="true"></i>}
                                            </button>

                                            <p className="contact-form-reassurance">
                                                <i className="fa-solid fa-shield-halved" aria-hidden="true"></i>
                                                100% private • No bots • Direct reply from our Sri Lanka team
                                            </p>
                                        </form>
                                    </>
                                )}
                            </div>
                        </ScrollReveal>
                    </div>
                </div>
            </section>

            {/* FAQ Section */}
            <section className="contact-faq-preview">
                <ScrollReveal margin="-20px" duration={0.45} y={16}>
                    <div className="faq-header">
                        <span className="about-tag">Quick Answers</span>
                        <h2>Frequently Asked Questions</h2>
                    </div>
                    <div className="faq-grid">
                        {contactFaqs.map((item, idx) => {
                            const isOpen = openFaqIndex === idx;
                            return (
                                <div key={item.q} className={`faq-item contact-faq-card ${isOpen ? 'is-open' : ''}`}>
                                    <button
                                        type="button"
                                        className="contact-faq-trigger"
                                        onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                                        aria-expanded={isOpen}
                                    >
                                        <span>{item.q}</span>
                                        <span className={`contact-faq-plus ${isOpen ? 'open' : ''}`} aria-hidden="true">
                                            <i className={`fa-solid ${isOpen ? 'fa-minus' : 'fa-plus'}`}></i>
                                        </span>
                                    </button>
                                    <h4 className="contact-faq-desktop-title">{item.q}</h4>
                                    <div className="contact-faq-answer">
                                        <p>{item.a}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </ScrollReveal>
            </section>

            <style dangerouslySetInnerHTML={{ __html: `
                .contact-page {
                    background: #ffffff;
                }

                /* Flush hero below fixed navbar on desktop & mobile */
                .contact-page .contact-hero {
                    padding-top: 88px;
                    box-sizing: border-box;
                }
                .contact-page .contact-tag {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                }
                .contact-live-dot {
                    width: 7px;
                    height: 7px;
                    border-radius: 50%;
                    background: #22c55e;
                    box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.28);
                    display: inline-block;
                }
                .contact-page #contact-form {
                    scroll-margin-top: 96px;
                }

                /* Hide mobile-only helpers on desktop */
                .contact-mobile-hub,
                .contact-mobile-kicker,
                .mobile-topic-chips,
                .contact-faq-trigger,
                .input-field-icon {
                    display: none;
                }

                .channel-link-card {
                    text-decoration: none;
                    color: inherit;
                }
                .channel-info .channel-value {
                    display: inline-block;
                    font-size: 1.15rem;
                    font-weight: 700;
                    color: var(--pitch-black);
                    transition: var(--transition);
                    word-break: break-word;
                }
                .channel-link-card:hover .channel-value {
                    color: var(--primary-green);
                }
                .office-location-head {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    margin-bottom: 12px;
                }
                .office-location-head h4 {
                    margin-bottom: 0;
                }
                .office-pin-icon {
                    display: none;
                }
                .office-map-link {
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    margin-top: 12px;
                    font-size: 0.88rem;
                    font-weight: 700;
                    color: var(--primary-green);
                    text-decoration: none;
                }
                .office-map-link:hover {
                    text-decoration: underline;
                }
                .contact-form-badge {
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    font-size: 0.72rem;
                    font-weight: 800;
                    text-transform: uppercase;
                    letter-spacing: 0.9px;
                    color: #15803d;
                    background: #edf9f1;
                    border: 1px solid #d4eedc;
                    padding: 5px 11px;
                    border-radius: 999px;
                    margin-bottom: 12px;
                }
                .premium-form input,
                .premium-form select,
                .premium-form textarea {
                    box-sizing: border-box;
                }
                .contact-submit-btn {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: 10px;
                }
                .contact-form-reassurance {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 7px;
                    margin: 14px 0 0 0;
                    font-size: 0.78rem;
                    color: #6b7280;
                    text-align: center;
                }
                .contact-form-reassurance i {
                    color: #1ba352;
                }

                /* =========================================================
                   Mobile-First Contact Experience (<= 768px)
                   ========================================================= */
                @media (max-width: 768px) {
                    .contact-page {
                        background: #f6f8f7;
                    }

                    /* Compact, atmospheric hero flush under navbar with room for floating hub */
                    .contact-page .contact-hero {
                        height: auto !important;
                        min-height: 315px !important;
                        padding: 110px 20px 62px !important;
                        background-attachment: scroll !important;
                        background-position: center center !important;
                    }
                    .contact-page .contact-hero-overlay {
                        background: linear-gradient(
                            180deg,
                            rgba(10, 16, 14, 0.58) 0%,
                            rgba(10, 16, 14, 0.76) 58%,
                            rgba(10, 16, 14, 0.92) 100%
                        ) !important;
                    }
                    .contact-page .contact-hero-content {
                        padding: 0 !important;
                        max-width: 340px;
                    }
                    .contact-page .contact-tag {
                        font-size: 0.68rem !important;
                        padding: 5px 12px !important;
                        margin-bottom: 12px !important;
                        background: rgba(255, 255, 255, 0.12) !important;
                        border-color: rgba(255, 255, 255, 0.28) !important;
                        backdrop-filter: blur(8px);
                    }
                    .contact-page .contact-hero h1 {
                        font-size: 1.68rem !important;
                        line-height: 1.2 !important;
                        letter-spacing: -0.4px;
                        margin: 0 0 10px 0 !important;
                        text-wrap: balance;
                    }
                    .contact-desktop-br {
                        display: none;
                    }
                    .contact-page .hero-sub {
                        font-size: 0.9rem !important;
                        line-height: 1.52 !important;
                        color: rgba(255, 255, 255, 0.85) !important;
                        margin: 0 !important;
                    }

                    /* Floating Quick-Connect Hub overlapping hero bottom */
                    .contact-mobile-hub {
                        display: block;
                        position: relative;
                        z-index: 20;
                        margin: -34px 16px 0;
                        padding: 12px;
                        background: #ffffff;
                        border-radius: 22px;
                        border: 1px solid rgba(15, 23, 42, 0.06);
                        box-shadow: 0 14px 36px rgba(15, 23, 42, 0.1);
                    }
                    .mobile-hub-whatsapp {
                        display: flex;
                        align-items: center;
                        gap: 12px;
                        padding: 13px 14px;
                        border-radius: 15px;
                        background: linear-gradient(135deg, #1ba352 0%, #15803d 100%);
                        color: #ffffff;
                        text-decoration: none;
                        box-shadow: 0 8px 18px rgba(27, 163, 82, 0.24);
                        transition: transform 0.15s ease;
                    }
                    .mobile-hub-whatsapp:active {
                        transform: scale(0.985);
                    }
                    .hub-wa-icon {
                        width: 40px;
                        height: 40px;
                        border-radius: 12px;
                        background: rgba(255, 255, 255, 0.18);
                        display: inline-flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 1.3rem;
                        flex-shrink: 0;
                    }
                    .hub-wa-text {
                        display: flex;
                        flex-direction: column;
                        flex: 1;
                        min-width: 0;
                    }
                    .hub-wa-text strong {
                        font-size: 0.96rem;
                        font-weight: 800;
                        line-height: 1.25;
                    }
                    .hub-wa-text span {
                        font-size: 0.76rem;
                        color: rgba(255, 255, 255, 0.9);
                        margin-top: 2px;
                    }
                    .hub-wa-arrow {
                        font-size: 0.9rem;
                        opacity: 0.92;
                        flex-shrink: 0;
                    }

                    .mobile-hub-secondary {
                        display: grid;
                        grid-template-columns: 1fr 1fr;
                        gap: 10px;
                        margin-top: 10px;
                    }
                    .mobile-hub-tile {
                        display: flex;
                        align-items: center;
                        gap: 10px;
                        padding: 11px 12px;
                        border-radius: 14px;
                        background: #f5faf7;
                        border: 1px solid #e2efe7;
                        text-decoration: none;
                        color: #111827;
                        transition: transform 0.15s ease, border-color 0.2s ease;
                    }
                    .mobile-hub-tile:active {
                        transform: scale(0.98);
                        border-color: #1ba352;
                    }
                    .hub-tile-icon {
                        width: 34px;
                        height: 34px;
                        border-radius: 10px;
                        background: #ffffff;
                        color: #1ba352;
                        display: inline-flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 0.92rem;
                        flex-shrink: 0;
                        box-shadow: 0 2px 6px rgba(27, 163, 82, 0.08);
                    }
                    .hub-tile-text {
                        display: flex;
                        flex-direction: column;
                        min-width: 0;
                    }
                    .hub-tile-text strong {
                        font-size: 0.84rem;
                        font-weight: 800;
                        line-height: 1.2;
                        color: #111827;
                    }
                    .hub-tile-text span {
                        font-size: 0.72rem;
                        color: #6b7280;
                        margin-top: 2px;
                        white-space: nowrap;
                        overflow: hidden;
                        text-overflow: ellipsis;
                    }

                    /* Main Section: Put Inquiry Form FIRST on Mobile! */
                    .contact-page .contact-modern-container {
                        padding: 20px 16px 32px;
                    }
                    .contact-page .contact-grid {
                        display: flex;
                        flex-direction: column;
                        gap: 18px;
                    }
                    .contact-page .contact-form-column {
                        order: 1;
                    }
                    .contact-page .contact-details-column {
                        order: 2;
                    }

                    /* Hide duplicate channel list on mobile (already in top floating hub) */
                    .contact-page .contact-channels {
                        display: none;
                    }

                    /* Elevated Form Card */
                    .contact-page .modern-form-card {
                        padding: 22px 18px 20px;
                        border-radius: 22px;
                        box-shadow: 0 10px 28px rgba(15, 23, 42, 0.055);
                        border: 1px solid rgba(15, 23, 42, 0.06);
                    }
                    .contact-page .form-header {
                        margin-bottom: 18px;
                    }
                    .contact-page .form-header h3 {
                        font-size: 1.32rem !important;
                        line-height: 1.25 !important;
                        margin: 0 0 5px 0;
                        color: #111827;
                    }
                    .contact-page .form-header p {
                        font-size: 0.86rem;
                        line-height: 1.48;
                        color: #6b7280;
                        margin: 0;
                    }
                    .contact-page .premium-form .input-group {
                        margin-bottom: 15px;
                    }
                    .contact-page .premium-form label {
                        font-size: 0.72rem;
                        margin-bottom: 7px;
                        letter-spacing: 0.7px;
                        color: #374151;
                    }

                    /* Icon-assisted Inputs */
                    .input-with-icon {
                        position: relative;
                    }
                    .input-field-icon {
                        display: inline-block;
                        position: absolute;
                        left: 14px;
                        top: 50%;
                        transform: translateY(-50%);
                        color: #9ca3af;
                        font-size: 0.92rem;
                        pointer-events: none;
                    }
                    .contact-page .input-with-icon input {
                        padding-left: 40px;
                    }
                    .contact-page .premium-form input,
                    .contact-page .premium-form textarea {
                        padding: 13px 14px;
                        font-size: 16px; /* Prevents iOS Safari zoom */
                        border-radius: 13px;
                        background: #f8faf9;
                        border: 1px solid #e3e8e5;
                    }
                    .contact-page .premium-form textarea {
                        min-height: 108px;
                        resize: vertical;
                    }

                    /* Tappable Mobile Topic Chips (replaces native select) */
                    .desktop-subject-select {
                        display: none;
                    }
                    .mobile-topic-chips {
                        display: flex;
                        flex-wrap: wrap;
                        gap: 8px;
                    }
                    .topic-chip {
                        border: 1px solid #dce5df;
                        background: #f7faf8;
                        color: #374151;
                        font-size: 0.8rem;
                        font-weight: 700;
                        padding: 8px 13px;
                        border-radius: 999px;
                        cursor: pointer;
                        transition: all 0.18s ease;
                    }
                    .topic-chip.active {
                        background: #1ba352;
                        border-color: #1ba352;
                        color: #ffffff;
                        box-shadow: 0 4px 12px rgba(27, 163, 82, 0.22);
                    }

                    .contact-page .contact-submit-btn {
                        padding: 15px 22px;
                        font-size: 0.96rem;
                        font-weight: 700;
                        border-radius: 14px;
                        margin-top: 2px;
                        background: #111827;
                        box-shadow: 0 8px 20px rgba(17, 24, 39, 0.16);
                    }
                    .contact-form-reassurance {
                        font-size: 0.74rem;
                        margin-top: 12px;
                    }

                    /* Compact Local Team & Headquarters Card */
                    .contact-mobile-info-card {
                        background: #ffffff;
                        border-radius: 22px;
                        padding: 20px 18px;
                        border: 1px solid rgba(15, 23, 42, 0.06);
                        box-shadow: 0 6px 20px rgba(15, 23, 42, 0.04);
                    }
                    .contact-mobile-kicker {
                        display: inline-block;
                        font-size: 0.72rem;
                        font-weight: 800;
                        text-transform: uppercase;
                        letter-spacing: 1.3px;
                        color: #1ba352;
                        margin-bottom: 6px;
                    }
                    .contact-page .contact-desc-block h2 {
                        font-size: 1.4rem !important;
                        line-height: 1.25 !important;
                        margin: 0 0 8px 0;
                    }
                    .contact-page .contact-desc-block p {
                        font-size: 0.88rem;
                        line-height: 1.62;
                        color: #525960;
                        margin-bottom: 18px;
                    }
                    .contact-page .office-location {
                        margin-top: 0;
                        padding: 16px;
                        border-top: none;
                        background: #f5faf7;
                        border: 1px solid #e2efe7;
                        border-radius: 16px;
                    }
                    .office-pin-icon {
                        width: 32px;
                        height: 32px;
                        border-radius: 10px;
                        background: #e5f5eb;
                        color: #1ba352;
                        display: inline-flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 0.9rem;
                        flex-shrink: 0;
                    }
                    .contact-page .office-location h4 {
                        font-size: 0.8rem;
                        letter-spacing: 1px;
                        color: #111827;
                    }
                    .contact-page .office-location p {
                        font-size: 0.88rem;
                        line-height: 1.58;
                        color: #4b5563;
                        margin: 0;
                    }
                    .office-map-link {
                        margin-top: 12px;
                        padding: 8px 13px;
                        border-radius: 999px;
                        background: #ffffff;
                        border: 1px solid #d6eadc;
                        font-size: 0.8rem;
                    }

                    /* FAQ Section: Sleek Mobile Accordions with Footer Clearance */
                    .contact-page .contact-faq-preview {
                        padding: 36px 16px 84px;
                        background: #ffffff;
                        border-top: 1px solid #e8eeea;
                    }
                    .contact-page .faq-header {
                        text-align: left;
                        margin-bottom: 18px;
                    }
                    .contact-page .faq-header h2 {
                        font-size: 1.45rem !important;
                        line-height: 1.25 !important;
                        margin-top: 10px;
                        margin-bottom: 0;
                    }
                    .contact-page .faq-grid {
                        gap: 10px;
                    }
                    .contact-page .contact-faq-card {
                        padding: 0;
                        background: #f9fbfa;
                        border: 1px solid #e6ece8;
                        border-radius: 16px;
                        overflow: hidden;
                        transition: background 0.2s ease, border-color 0.2s ease;
                    }
                    .contact-page .contact-faq-card.is-open {
                        background: #ffffff;
                        border-color: rgba(27, 163, 82, 0.35);
                        box-shadow: 0 6px 18px rgba(27, 163, 82, 0.06);
                    }
                    .contact-faq-desktop-title {
                        display: none;
                    }
                    .contact-faq-trigger {
                        width: 100%;
                        display: flex;
                        align-items: center;
                        justify-content: space-between;
                        gap: 12px;
                        padding: 15px 16px;
                        border: none;
                        background: transparent;
                        text-align: left;
                        font-size: 0.94rem;
                        font-weight: 700;
                        color: #111827;
                        cursor: pointer;
                    }
                    .contact-faq-plus {
                        width: 26px;
                        height: 26px;
                        border-radius: 50%;
                        background: #ebf7ef;
                        color: #1ba352;
                        display: inline-flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 0.72rem;
                        flex-shrink: 0;
                        transition: background 0.2s ease, color 0.2s ease;
                    }
                    .contact-faq-plus.open {
                        background: #1ba352;
                        color: #ffffff;
                    }
                    .contact-faq-answer {
                        display: none;
                        padding: 0 16px 15px;
                    }
                    .contact-faq-card.is-open .contact-faq-answer {
                        display: block;
                    }
                    .contact-faq-answer p {
                        font-size: 0.88rem;
                        line-height: 1.6;
                        color: #4b5563;
                        margin: 0;
                    }
                }
            `}} />
        </div>
    );
};

export default ContactPage;
