import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ScrollReveal from '../components/ScrollReveal';
import HeroImg from '../assets/tom-paisley-v2zEiziFb44-unsplash.jpg';

const ExclusiveJourneys = () => {
    const [openSections, setOpenSections] = useState({
        mindset: true,
        lodging: false,
        impact: false,
    });

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const toggleNoticeSection = (key) => {
        setOpenSections((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    const allNoticeOpen = Object.values(openSections).every(Boolean);
    const toggleAllNoticeSections = () => {
        const nextState = !allNoticeOpen;
        setOpenSections({
            mindset: nextState,
            lodging: nextState,
            impact: nextState,
        });
    };

    const scrollToSection = (id) => {
        const el = document.getElementById(id);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    return (
        <div className="exclusive-joy-page">
            {/* Centered Hero with Decorative Shapes */}
            <section className="joy-hero" style={{ backgroundImage: `url("${HeroImg}")` }}>
                <div className="joy-hero-overlay"></div>

                {/* Decorative Elements - Green Themed */}
                <div className="joy-shape joy-shape-green-light"></div>
                <div className="joy-shape joy-shape-green-dark"></div>
                <div className="joy-squiggle">
                    <svg width="100" height="100" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M20 50C20 33.4315 33.4315 20 50 20C66.5685 20 80 33.4315 80 50C80 66.5685 66.5685 80 50 80C33.4315 80 20 66.5685 20 50Z" stroke="#1ba352" strokeWidth="6" strokeLinecap="round" strokeDasharray="10 20"/>
                        <path d="M50 10C50 10 70 30 50 50C30 70 50 90 50 90" stroke="#1ba352" strokeWidth="6" strokeLinecap="round"/>
                    </svg>
                </div>

                <div className="joy-hero-content">
                    <span className="joy-hero-eyebrow">About Giveback Journey</span>
                    <h1>Looking for a budget friendly<br className="desktop-br" /> way to travel?</h1>
                    <p>You're in the right place</p>
                </div>
            </section>

            {/* Mobile Quick-Jump Navigation */}
            <nav className="joy-mobile-quicknav" aria-label="Page sections">
                <button type="button" onClick={() => scrollToSection('about-story')}>Our Story</button>
                <button type="button" onClick={() => scrollToSection('about-what-we-do')}>What We Do</button>
                <button type="button" onClick={() => scrollToSection('about-notice')}>Expectations</button>
                <button type="button" onClick={() => scrollToSection('about-vision')}>Our Vision</button>
                <button type="button" onClick={() => scrollToSection('about-promise')}>Promises</button>
            </nav>

            {/* Section 1: What is Give Back Journey? */}
            <section id="about-story" className="joy-about-section">
                <div className="joy-container">
                    <ScrollReveal margin="-20px" duration={0.45} y={16}>
                        <h2 className="joy-about-title">What is Give Back Journey?</h2>
                        <h3 className="joy-about-subtitle">
                            Give Back Journey is where affordable adventure meets meaningful impact.
                        </h3>
                        <div className="joy-about-text">
                            <p>
                                Looking for a budget friendly way to explore Sri Lanka? Give Back Journey is more than just a travel platform; it's a bridge between passionate travelers and local communities. We specialize in combining low-cost, authentic island experiences with unique volunteering opportunities. We believe that everyone should have the chance to see the world's beauty while contributing to its preservation, which is why our journeys are designed to be as impactful as they are affordable. From the misty highlands to the golden southern shores, our mission is to ensure that your adventure leaves a lasting, positive legacy on the hearts of the people you meet and the land you explore.
                            </p>
                            <p>
                                Our approach is rooted in transparency and local expertise. By working directly with grassroots organizations and local families, we cut out the middleman, ensuring that more of your travel funds reach the people who need it most. This allows us to provide you with an unfiltered, raw look at the island's culture while maintaining the high safety and comfort standards that every traveler deserves.
                            </p>
                        </div>
                    </ScrollReveal>
                </div>
            </section>

            {/* Section 2: What we do - with dashed background */}
            <section id="about-what-we-do" className="what-we-do-section">
                <div className="dashed-bg"></div>
                <div className="joy-container">
                    <ScrollReveal margin="-20px" duration={0.45} y={16}>
                        <h2 className="joy-about-title">What we do</h2>
                        <h3 className="joy-about-subtitle what-we-do-subtitle">
                            We bring the world closer together by making impactful travel accessible to everyone.
                        </h3>
                        <div className="joy-about-text">
                            <p>
                                We bridge the gap between global curiosity and local necessity by curating travel experiences that are intrinsically linked to social and environmental responsibility. We prove that you don't need a massive budget to make a tangible difference in the world. Whether it's assisting teachers in rural village schools, participating in reforestation efforts in the rainforests, or supporting sustainable farming initiatives, our journeys ensure that your presence in Sri Lanka directly translates into resources and support for the growth and well being of local communities.
                            </p>
                            <p>
                                Our work goes far beyond simply organizing logistics; we are dedicated to fostering deep, long term relationships between our travelers and our project partners on the ground. We don't believe in "voluntourism" that provides only surface level interaction. Instead, we facilitate immersion that allows for genuine cultural exchange and skill sharing. Many of our guests find themselves returning year after year, not just as tourists, but as mentors, friends, and active supporters, creating a powerful global network of "Givebackers" who are united by their love for the island and their commitment to its future.
                            </p>
                        </div>
                    </ScrollReveal>
                </div>
            </section>

            {/* Section: Important Notice */}
            <section id="about-notice" className="joy-notice-section">
                <div className="joy-container-narrow">
                    <ScrollReveal margin="-20px" duration={0.45} y={16}>
                        <div className="notice-header-simple">
                            <span className="notice-badge-simple">Important Notice</span>
                            <h2 className="notice-main-title">Expectations & Travel Philosophy</h2>
                            <p className="notice-lead">
                                Please read this carefully before deciding to join our journeys. We believe in transparency and aligning expectations for a truly life changing experience.
                            </p>
                            <button
                                type="button"
                                className="notice-expand-all-btn"
                                onClick={toggleAllNoticeSections}
                            >
                                {allNoticeOpen ? 'Collapse all topics' : 'Expand all topics'}
                                <i className={`fa-solid ${allNoticeOpen ? 'fa-angles-up' : 'fa-angles-down'}`}></i>
                            </button>
                        </div>
                    </ScrollReveal>

                    <div className="notice-content-simple">
                        <ScrollReveal margin="-20px" duration={0.45} y={16}>
                            <div className={`notice-section-block ${openSections.mindset ? 'is-open' : ''}`}>
                                <button
                                    type="button"
                                    className="notice-accordion-trigger"
                                    onClick={() => toggleNoticeSection('mindset')}
                                    aria-expanded={openSections.mindset}
                                >
                                    <span className="notice-trigger-left">
                                        <span className="notice-mobile-icon" aria-hidden="true">
                                            <i className="fa-solid fa-seedling"></i>
                                        </span>
                                        <span className="notice-trigger-titles">
                                            <span className="notice-trigger-heading">Mindset & Growth</span>
                                            <span className="notice-trigger-hint">Open-minded immersion & real community life</span>
                                        </span>
                                    </span>
                                    <i className={`fa-solid fa-chevron-down notice-chevron ${openSections.mindset ? 'rotated' : ''}`} aria-hidden="true"></i>
                                </button>
                                <h3 className="notice-desktop-heading">Mindset & Growth</h3>
                                <div className="notice-accordion-body">
                                    <p>This experience is designed for open minded travelers who are willing to step outside their comfort zone, embrace new cultures, and grow as individuals through meaningful real life experiences.</p>
                                    <p>If you are looking for personal growth, authentic human connection, cultural exchange, and the opportunity to make a positive impact while learning from local communities, we would love to welcome you on this journey.</p>
                                    <p>This can become a once in a lifetime experience where you do not feel like a visitor, but rather a part of the culture, the people, and the community itself. Throughout your journey, you will experience the true grassroots level of Sri Lankan community life, with the real stories, real smiles, real struggles, and real human connections that many travelers never get the chance to see.</p>
                                    <p>This is not a program where you simply travel around taking photographs as souvenirs. It is an experience where you live among local communities, share moments with people, and take those memories, emotions, and life lessons back home with you, not only in pictures, but within yourself forever.</p>
                                    <p>Along this journey, you may witness beautiful moments that inspire happiness and gratitude, as well as situations that may touch your heart and change your perspective on life. Overall, this experience is designed to give a balanced and meaningful understanding of the world around you. Many participants return home with a deeper appreciation for the simple things they may once have overlooked in their own lives.</p>
                                </div>
                            </div>
                        </ScrollReveal>

                        <ScrollReveal margin="-20px" duration={0.45} y={16}>
                            <div className={`notice-section-block ${openSections.lodging ? 'is-open' : ''}`}>
                                <button
                                    type="button"
                                    className="notice-accordion-trigger"
                                    onClick={() => toggleNoticeSection('lodging')}
                                    aria-expanded={openSections.lodging}
                                >
                                    <span className="notice-trigger-left">
                                        <span className="notice-mobile-icon" aria-hidden="true">
                                            <i className="fa-solid fa-train-subway"></i>
                                        </span>
                                        <span className="notice-trigger-titles">
                                            <span className="notice-trigger-heading">Travel & Lodging Style</span>
                                            <span className="notice-trigger-hint">Authentic local transport & community stays</span>
                                        </span>
                                    </span>
                                    <i className={`fa-solid fa-chevron-down notice-chevron ${openSections.lodging ? 'rotated' : ''}`} aria-hidden="true"></i>
                                </button>
                                <h3 className="notice-desktop-heading">Travel & Lodging Style</h3>
                                <div className="notice-accordion-body">
                                    <p>Our programs focus more on experience, community, learning, and connection rather than luxury tourism or resort style travel. While we provide comfortable support and dedicated assistance throughout your stay, this experience may not be ideal for travelers whose main priority is high end luxury accommodation or traditional tourist style services.</p>
                                    <p>Another important part of this experience is the way you travel throughout Sri Lanka. Whenever possible, participants are encouraged to travel like locals and experience the country in a more authentic and meaningful way rather than as high end luxury tourists. Depending on the location and activity, transportation may include local trains, public buses, tuk tuks, or other locally used transport methods. This allows participants to connect more closely with everyday Sri Lankan life, culture, and people while also helping support local communities directly.</p>
                                </div>
                            </div>
                        </ScrollReveal>

                        <ScrollReveal margin="-20px" duration={0.45} y={16}>
                            <div className={`notice-section-block ${openSections.impact ? 'is-open' : ''}`}>
                                <button
                                    type="button"
                                    className="notice-accordion-trigger"
                                    onClick={() => toggleNoticeSection('impact')}
                                    aria-expanded={openSections.impact}
                                >
                                    <span className="notice-trigger-left">
                                        <span className="notice-mobile-icon" aria-hidden="true">
                                            <i className="fa-solid fa-hand-holding-heart"></i>
                                        </span>
                                        <span className="notice-trigger-titles">
                                            <span className="notice-trigger-heading">Direct Impact & Support</span>
                                            <span className="notice-trigger-hint">Where your contribution goes & local care</span>
                                        </span>
                                    </span>
                                    <i className={`fa-solid fa-chevron-down notice-chevron ${openSections.impact ? 'rotated' : ''}`} aria-hidden="true"></i>
                                </button>
                                <h3 className="notice-desktop-heading">Direct Impact & Support</h3>
                                <div className="notice-accordion-body">
                                    <p>What makes us different is the unmatched level of personalized support, flexibility, and genuine care we provide to every participant. From the moment you arrive until the end of your journey, our local team is available to assist, guide, and support you throughout your experience in Sri Lanka.</p>
                                    <p>As one of the Give Back Journey ambassadors, you have the right to know where your hard earned contribution is allocated.</p>
                                    <p>Your contribution helps support many important areas of the program, including:</p>
                                    <ul className="notice-list">
                                        <li>Accommodation and daily living facilities</li>
                                        <li>Food and meal preparations</li>
                                        <li>Local transportation and project related travel</li>
                                        <li>Community projects and grassroots initiatives</li>
                                        <li>Support for local families, instructors, and community members</li>
                                        <li>Project coordination and local staffing</li>
                                        <li>Cultural exchange activities and educational experiences</li>
                                        <li>Maintenance and improvement of volunteer and community spaces</li>
                                        <li>Support for sustainable and responsible tourism initiatives</li>
                                        <li>Operational and administrative costs required to safely and effectively manage programs, staff coordination, participant support, logistics, and day to day operations</li>
                                    </ul>
                                    <p>A large portion of the funds goes directly back into local communities and helps create meaningful opportunities for the people who are part of these experiences.</p>
                                    <p>At Give Back Journey, we believe in transparency, fairness, and responsible travel. Our goal is not only to create life changing experiences for participants, but also to ensure that local communities genuinely benefit from every journey.</p>
                                    <p>This is designed as a meaningful way of travel where participants are not just “tourists,” but active contributors to local communities, offering more value, respect, and direct support to the people who make these experiences possible.</p>
                                    <p>Every person who joins us to create an impact becomes an ambassador of Give Back Journeys, helping spread kindness, cultural understanding, responsible travel, and meaningful human connection across the world.</p>
                                </div>
                            </div>
                        </ScrollReveal>
                    </div>
                </div>
            </section>

            {/* Section: Our Goal & Vision */}
            <section id="about-vision" className="joy-vision-section">
                <div className="joy-container">
                    <ScrollReveal margin="-20px" duration={0.45} y={16}>
                        <div className="vision-grid">
                            <div className="vision-left">
                                <span className="vision-tag">Our Philosophy</span>
                                <h2 className="vision-title">Our Goal & Vision</h2>
                            </div>
                            <div className="vision-right">
                                <p className="vision-lead">
                                    We are not simply another travel or voluntourism provider. Our goal is to work closely with grassroots level community needs while creating real human connections, meaningful cultural exchange, and life-changing experiences for both participants and local communities alike.
                                </p>
                                <p className="vision-body">
                                    There may be many organizations offering similar style programs, but we strongly believe that the level of personalized service, local connection, flexibility, community impact, and overall value we provide is difficult to match.
                                </p>
                                <div className="vision-cta-box">
                                    <p>If this sounds like the kind of meaningful journey you have been searching for, we invite you to take the next step and become part of the experience.</p>
                                    <Link to="/contact" className="vision-btn-modern">
                                        Join the Experience <i className="fa-solid fa-arrow-right-long"></i>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </ScrollReveal>
                </div>
            </section>

            {/* Section 3: What we promise */}
            <section id="about-promise" className="promise-section">
                <div className="joy-container">
                    <ScrollReveal margin="-20px" duration={0.45} y={16}>
                        <h2 className="joy-about-title">What we promise</h2>
                    </ScrollReveal>

                    <div className="promise-grid">
                        <ScrollReveal margin="-20px" duration={0.45} y={16}>
                            <div className="promise-card">
                                <div className="promise-icon-box">
                                    <div className="promise-blob"></div>
                                    <i className="fa-solid fa-wand-magic-sparkles"></i>
                                </div>
                                <div className="promise-card-body">
                                    <h4>Simplicity</h4>
                                    <p>From discovering to booking and taking part, we're here to make the journey easy.</p>
                                </div>
                            </div>
                        </ScrollReveal>

                        <ScrollReveal margin="-20px" duration={0.45} y={16} delay={0.05}>
                            <div className="promise-card">
                                <div className="promise-icon-box">
                                    <div className="promise-blob"></div>
                                    <i className="fa-solid fa-compass"></i>
                                </div>
                                <div className="promise-card-body">
                                    <h4>Authenticity</h4>
                                    <p>Our local teams have the inside knowledge for must-dos across thousands of destinations.</p>
                                </div>
                            </div>
                        </ScrollReveal>

                        <ScrollReveal margin="-20px" duration={0.45} y={16} delay={0.1}>
                            <div className="promise-card">
                                <div className="promise-icon-box">
                                    <div className="promise-blob"></div>
                                    <i className="fa-solid fa-camera"></i>
                                </div>
                                <div className="promise-card-body">
                                    <h4>Curiosity</h4>
                                    <p>We're always on the lookout for new and unique experiences for you to enjoy.</p>
                                </div>
                            </div>
                        </ScrollReveal>
                    </div>
                </div>
            </section>

            <style dangerouslySetInnerHTML={{ __html: `
                .exclusive-joy-page {
                    background: #ffffff;
                }

                .exclusive-joy-page section[id] {
                    scroll-margin-top: 110px;
                }

                /* Hero Styles */
                .joy-hero {
                    position: relative;
                    height: 460px;
                    padding-top: 88px;
                    box-sizing: border-box;
                    background-size: cover;
                    background-position: center;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    overflow: hidden;
                    text-align: center;
                    color: white;
                }
                .joy-hero-overlay {
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: linear-gradient(180deg, rgba(10, 20, 14, 0.28) 0%, rgba(10, 20, 14, 0.45) 100%);
                    z-index: 1;
                }
                .joy-hero-content {
                    position: relative;
                    z-index: 5;
                    padding: 0 24px;
                    max-width: 820px;
                }
                .joy-hero-eyebrow {
                    display: inline-block;
                    padding: 6px 14px;
                    margin-bottom: 14px;
                    border-radius: 999px;
                    background: rgba(255, 255, 255, 0.16);
                    border: 1px solid rgba(255, 255, 255, 0.28);
                    backdrop-filter: blur(8px);
                    -webkit-backdrop-filter: blur(8px);
                    font-size: 0.78rem;
                    font-weight: 700;
                    letter-spacing: 1.2px;
                    text-transform: uppercase;
                    color: #ffffff;
                }
                .joy-hero-content h1 {
                    font-size: clamp(2rem, 4.5vw, 3.5rem);
                    font-weight: 800;
                    margin: 0 0 10px 0;
                    letter-spacing: -1px;
                    text-shadow: 0 2px 18px rgba(0, 0, 0, 0.3);
                    text-wrap: balance;
                }
                .joy-hero-content p {
                    font-size: 1.15rem;
                    font-weight: 500;
                    opacity: 0.96;
                    margin: 0;
                    text-shadow: 0 1px 10px rgba(0, 0, 0, 0.35);
                }

                /* Mobile Quick-Jump Nav (hidden on desktop) */
                .joy-mobile-quicknav {
                    display: none;
                }

                /* Decorative Shapes */
                .joy-shape {
                    position: absolute;
                    z-index: 2;
                    pointer-events: none;
                }
                .joy-shape-green-light {
                    top: 26%;
                    left: -50px;
                    width: 150px;
                    height: 200px;
                    background: #A5D6A7;
                    border-radius: 40% 60% 70% 30% / 40% 50% 60% 50%;
                    transform: rotate(-15deg);
                    opacity: 0.6;
                }
                .joy-shape-green-dark {
                    bottom: 10%;
                    right: -40px;
                    width: 200px;
                    height: 300px;
                    background: #1ba352;
                    border-radius: 60% 40% 30% 70% / 60% 30% 70% 40%;
                    transform: rotate(10deg);
                    opacity: 0.7;
                }
                .joy-squiggle {
                    position: absolute;
                    top: 24%;
                    right: 15%;
                    z-index: 3;
                    opacity: 0.8;
                    pointer-events: none;
                }

                /* General Section Styles */
                .joy-about-section, .what-we-do-section, .promise-section, .investors-section {
                    padding: 80px 5%;
                    text-align: center;
                    background: #fff;
                    position: relative;
                }
                .joy-container {
                    max-width: 1100px;
                    margin: 0 auto;
                    position: relative;
                    z-index: 2;
                }
                .joy-about-title {
                    color: #1ba352;
                    font-size: 1.8rem;
                    font-weight: 700;
                    margin-bottom: 30px;
                }
                .joy-about-subtitle {
                    font-size: 1.3rem;
                    font-weight: 800;
                    color: #111;
                    margin-bottom: 20px;
                    line-height: 1.4;
                }
                .what-we-do-subtitle {
                    max-width: 700px;
                    margin: 0 auto 25px;
                }
                .joy-about-text p {
                    font-size: 1.05rem;
                    color: #555;
                    line-height: 1.7;
                    margin-bottom: 20px;
                }
                .joy-about-text p:last-child {
                    margin-bottom: 0;
                }

                /* Dashed Background Section */
                .what-we-do-section {
                    background: #fafafa;
                    overflow: hidden;
                }
                .dashed-bg {
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    z-index: 1;
                    opacity: 0.2;
                    background-image: url("data:image/svg+xml,%3Csvg width='1000' height='400' viewBox='0 0 1000 400' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M-100 100C100 50 300 150 500 100C700 50 900 150 1100 100' stroke='%231DB954' stroke-width='1.5' stroke-dasharray='10 15'/%3E%3Cpath d='M-100 300C100 250 300 350 500 300C700 250 900 350 1100 300' stroke='%231DB954' stroke-width='1.5' stroke-dasharray='10 15'/%3E%3C/svg%3E");
                    background-repeat: no-repeat;
                    background-size: cover;
                    pointer-events: none;
                }

                /* Notice Section Styles (Minimal Typographic Document on Desktop) */
                .joy-notice-section {
                    padding: 90px 5%;
                    background: #ffffff;
                    text-align: left;
                }
                .joy-container-narrow {
                    max-width: 800px;
                    margin: 0 auto;
                }
                .notice-header-simple {
                    margin-bottom: 50px;
                    border-bottom: 1px solid #e5e5e7;
                    padding-bottom: 35px;
                }
                .notice-badge-simple {
                    display: inline-block;
                    color: #1ba352;
                    font-size: 0.85rem;
                    font-weight: 800;
                    letter-spacing: 1.5px;
                    margin-bottom: 12px;
                    text-transform: uppercase;
                }
                .notice-main-title {
                    font-size: clamp(2rem, 3.5vw, 2.5rem);
                    font-weight: 700;
                    color: #1d1d1f;
                    margin: 0 0 15px 0;
                    letter-spacing: -0.5px;
                }
                .notice-lead {
                    font-size: 1.15rem;
                    color: #515154;
                    line-height: 1.6;
                    margin: 0;
                }
                .notice-expand-all-btn {
                    display: none;
                }
                .notice-content-simple {
                    display: flex;
                    flex-direction: column;
                    gap: 50px;
                }
                .notice-accordion-trigger {
                    display: none;
                }
                .notice-desktop-heading {
                    font-size: 1.4rem;
                    font-weight: 700;
                    color: #1d1d1f;
                    margin: 0 0 18px 0;
                    letter-spacing: -0.2px;
                    border-left: 3px solid #1ba352;
                    padding-left: 12px;
                }
                .notice-section-block p {
                    font-size: 1.05rem;
                    line-height: 1.8;
                    color: #424245;
                    margin: 0 0 20px 0;
                }
                .notice-section-block p:last-child {
                    margin-bottom: 0;
                }
                .notice-list {
                    list-style-type: none;
                    padding-left: 0;
                    margin: 0 0 25px 0;
                }
                .notice-list li {
                    font-size: 1.05rem;
                    line-height: 1.8;
                    color: #424245;
                    margin-bottom: 12px;
                    position: relative;
                    padding-left: 24px;
                }
                .notice-list li::before {
                    content: "•";
                    color: #1ba352;
                    font-size: 1.4rem;
                    position: absolute;
                    left: 4px;
                    top: -2px;
                }

                /* Vision Section Styles */
                .joy-vision-section {
                    padding: 100px 5%;
                    background: #f5f5f7;
                    border-top: 1px solid #e5e5e7;
                }
                .vision-grid {
                    display: grid;
                    grid-template-columns: 1fr 1.5fr;
                    gap: 60px;
                    text-align: left;
                    max-width: 1100px;
                    margin: 0 auto;
                }
                .vision-left {
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                }
                .vision-tag {
                    font-size: 0.85rem;
                    font-weight: 800;
                    color: #1ba352;
                    letter-spacing: 1.5px;
                    text-transform: uppercase;
                }
                .vision-title {
                    font-size: clamp(2rem, 3.5vw, 2.8rem);
                    font-weight: 800;
                    color: #1d1d1f;
                    line-height: 1.2;
                    letter-spacing: -0.5px;
                    margin: 0;
                }
                .vision-right {
                    display: flex;
                    flex-direction: column;
                    gap: 25px;
                }
                .vision-lead {
                    font-size: 1.25rem;
                    line-height: 1.8;
                    color: #1d1d1f;
                    font-weight: 500;
                    margin: 0;
                }
                .vision-body {
                    font-size: 1.05rem;
                    line-height: 1.8;
                    color: #515154;
                    margin: 0;
                }
                .vision-cta-box {
                    background: #ffffff;
                    border: 1px solid rgba(27, 163, 82, 0.15);
                    border-radius: 20px;
                    padding: 35px;
                    margin-top: 15px;
                    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.02);
                }
                .vision-cta-box p {
                    font-size: 1.05rem;
                    line-height: 1.7;
                    color: #1d1d1f;
                    font-weight: 600;
                    margin: 0 0 20px 0;
                }
                .vision-btn-modern {
                    display: inline-flex;
                    align-items: center;
                    gap: 10px;
                    padding: 14px 30px;
                    background: #1ba352;
                    color: #ffffff !important;
                    border-radius: 100px;
                    font-weight: 700;
                    text-decoration: none;
                    transition: all 0.3s ease;
                    font-size: 0.95rem;
                    box-shadow: 0 10px 20px rgba(27, 163, 82, 0.15);
                }
                .vision-btn-modern:hover {
                    transform: translateY(-2px);
                    background: #158a3d;
                    box-shadow: 0 15px 25px rgba(27, 163, 82, 0.25);
                }
                .vision-btn-modern i {
                    transition: transform 0.3s ease;
                }
                .vision-btn-modern:hover i {
                    transform: translateX(4px);
                }

                /* Promise Section */
                .promise-grid {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 40px;
                    margin-top: 50px;
                }
                .promise-icon-box {
                    position: relative;
                    width: 100px;
                    height: 100px;
                    margin: 0 auto 30px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .promise-blob {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    width: 80px;
                    height: 80px;
                    background: #f0f7f2;
                    border-radius: 40% 60% 60% 40% / 40% 40% 60% 60%;
                    z-index: 1;
                }
                .promise-icon-box i {
                    position: relative;
                    z-index: 2;
                    font-size: 2.2rem;
                    color: #1ba352;
                }
                .promise-card h4 {
                    font-size: 1.25rem;
                    font-weight: 700;
                    margin: 0 0 12px 0;
                    color: #1d1d1f;
                }
                .promise-card p {
                    font-size: 0.95rem;
                    color: #666;
                    margin: 0;
                    line-height: 1.6;
                }

                @media (max-width: 900px) {
                    .vision-grid {
                        grid-template-columns: 1fr;
                        gap: 30px;
                    }
                    .joy-vision-section {
                        padding: 70px 5%;
                    }
                    .vision-cta-box {
                        padding: 25px;
                    }
                    .promise-grid {
                        grid-template-columns: 1fr;
                    }
                }

                /* =========================================================
                   Mobile Experience Refinements (<= 768px)
                   ========================================================= */
                @media (max-width: 768px) {
                    .exclusive-joy-page section[id] {
                        scroll-margin-top: 105px;
                    }

                    /* Hero: high contrast, clean framing, flush under navbar */
                    .joy-hero {
                        height: auto;
                        min-height: 360px;
                        padding: 128px 20px 44px;
                    }
                    .joy-hero-overlay {
                        background: linear-gradient(
                            180deg,
                            rgba(10, 20, 14, 0.44) 0%,
                            rgba(10, 20, 14, 0.62) 55%,
                            rgba(10, 20, 14, 0.78) 100%
                        );
                    }
                    .joy-hero-content {
                        padding: 0;
                    }
                    .joy-hero-eyebrow {
                        font-size: 0.7rem;
                        padding: 5px 12px;
                        margin-bottom: 12px;
                        letter-spacing: 1.1px;
                    }
                    .exclusive-joy-page .joy-hero-content h1 {
                        font-size: 1.85rem !important;
                        line-height: 1.18 !important;
                        letter-spacing: -0.5px;
                        margin-bottom: 10px;
                    }
                    .desktop-br {
                        display: none;
                    }
                    .joy-hero-content p {
                        font-size: 0.98rem;
                        line-height: 1.45;
                        color: rgba(255, 255, 255, 0.95);
                    }
                    .joy-shape-green-light {
                        width: 96px;
                        height: 120px;
                        left: -48px;
                        top: 8%;
                        opacity: 0.25;
                    }
                    .joy-shape-green-dark {
                        width: 110px;
                        height: 150px;
                        right: -52px;
                        bottom: -24px;
                        opacity: 0.3;
                    }
                    .joy-squiggle {
                        display: none;
                    }

                    /* Mobile Quick-Jump Pill Strip */
                    .joy-mobile-quicknav {
                        display: flex;
                        align-items: center;
                        gap: 8px;
                        overflow-x: auto;
                        -webkit-overflow-scrolling: touch;
                        scrollbar-width: none;
                        padding: 12px 16px;
                        background: #ffffff;
                        border-bottom: 1px solid #eceef0;
                    }
                    .joy-mobile-quicknav::-webkit-scrollbar {
                        display: none;
                    }
                    .joy-mobile-quicknav button {
                        flex: 0 0 auto;
                        border: 1px solid #e2ebe5;
                        background: #f5faf7;
                        color: #156e38;
                        font-size: 0.8rem;
                        font-weight: 700;
                        padding: 8px 14px;
                        border-radius: 999px;
                        cursor: pointer;
                        white-space: nowrap;
                        transition: background 0.2s ease, color 0.2s ease, transform 0.15s ease;
                    }
                    .joy-mobile-quicknav button:active {
                        background: #1ba352;
                        color: #ffffff;
                        transform: scale(0.97);
                    }

                    /* Story & What We Do: left-aligned editorial reading on mobile */
                    .joy-about-section,
                    .what-we-do-section {
                        padding: 40px 20px;
                        text-align: left;
                    }
                    .what-we-do-section {
                        background: #f6f9f7;
                        border-top: 1px solid #e6eee9;
                        border-bottom: 1px solid #e6eee9;
                    }
                    .dashed-bg {
                        display: none;
                    }
                    .exclusive-joy-page .joy-about-title {
                        font-size: 0.78rem !important;
                        line-height: 1.35 !important;
                        font-weight: 800;
                        text-transform: uppercase;
                        letter-spacing: 1.4px;
                        margin: 0 0 10px 0;
                    }
                    .exclusive-joy-page .joy-about-subtitle,
                    .exclusive-joy-page .what-we-do-subtitle {
                        font-size: 1.35rem !important;
                        line-height: 1.32 !important;
                        letter-spacing: -0.3px;
                        margin: 0 0 16px 0;
                        max-width: none;
                        color: #15191d;
                    }
                    .joy-about-text p {
                        font-size: 0.96rem;
                        line-height: 1.72;
                        color: #42484f;
                        margin-bottom: 14px;
                    }

                    /* Important Notice: Scannable Mobile Accordion Cards */
                    .joy-notice-section {
                        padding: 44px 20px;
                    }
                    .notice-header-simple {
                        margin-bottom: 22px;
                        padding-bottom: 20px;
                    }
                    .notice-badge-simple {
                        font-size: 0.76rem;
                        letter-spacing: 1.3px;
                        margin-bottom: 8px;
                    }
                    .exclusive-joy-page .notice-main-title {
                        font-size: 1.55rem !important;
                        line-height: 1.24 !important;
                        margin-bottom: 10px;
                    }
                    .notice-lead {
                        font-size: 0.96rem;
                        line-height: 1.62;
                    }
                    .notice-expand-all-btn {
                        display: inline-flex;
                        align-items: center;
                        gap: 8px;
                        margin-top: 16px;
                        padding: 8px 14px;
                        border-radius: 999px;
                        border: 1px solid #d7e7dd;
                        background: #f4faf6;
                        color: #156e38;
                        font-size: 0.8rem;
                        font-weight: 700;
                        cursor: pointer;
                    }
                    .notice-content-simple {
                        gap: 14px;
                    }
                    .notice-desktop-heading {
                        display: none;
                    }
                    .notice-section-block {
                        background: #ffffff;
                        border: 1px solid #e4eae6;
                        border-radius: 16px;
                        overflow: hidden;
                        box-shadow: 0 2px 10px rgba(17, 24, 39, 0.03);
                        transition: border-color 0.2s ease, box-shadow 0.2s ease;
                    }
                    .notice-section-block.is-open {
                        border-color: rgba(27, 163, 82, 0.35);
                        box-shadow: 0 6px 20px rgba(27, 163, 82, 0.06);
                    }
                    .notice-accordion-trigger {
                        width: 100%;
                        display: flex;
                        align-items: center;
                        justify-content: space-between;
                        gap: 12px;
                        padding: 16px;
                        background: transparent;
                        border: none;
                        text-align: left;
                        cursor: pointer;
                    }
                    .notice-trigger-left {
                        display: flex;
                        align-items: center;
                        gap: 12px;
                        min-width: 0;
                    }
                    .notice-mobile-icon {
                        width: 38px;
                        height: 38px;
                        border-radius: 12px;
                        background: #eef8f1;
                        color: #1ba352;
                        display: inline-flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 1rem;
                        flex-shrink: 0;
                    }
                    .notice-trigger-titles {
                        display: flex;
                        flex-direction: column;
                        gap: 2px;
                        min-width: 0;
                    }
                    .notice-trigger-heading {
                        font-size: 1.04rem;
                        font-weight: 700;
                        color: #1d1d1f;
                        line-height: 1.3;
                    }
                    .notice-trigger-hint {
                        font-size: 0.78rem;
                        color: #6b7280;
                        line-height: 1.35;
                    }
                    .notice-chevron {
                        color: #1ba352;
                        font-size: 0.9rem;
                        flex-shrink: 0;
                        transition: transform 0.25s ease;
                    }
                    .notice-chevron.rotated {
                        transform: rotate(180deg);
                    }
                    .notice-accordion-body {
                        display: none;
                        padding: 2px 16px 18px;
                        border-top: 1px solid #f0f3f1;
                    }
                    .notice-section-block.is-open .notice-accordion-body {
                        display: block;
                        padding-top: 14px;
                    }
                    .notice-section-block p {
                        font-size: 0.94rem;
                        line-height: 1.72;
                        margin-bottom: 14px;
                    }
                    .notice-list {
                        background: #f5faf7;
                        border: 1px solid #e1efe6;
                        border-radius: 12px;
                        padding: 14px 14px 6px;
                        margin: 0 0 16px 0;
                    }
                    .notice-list li {
                        font-size: 0.9rem;
                        line-height: 1.55;
                        margin-bottom: 10px;
                        padding-left: 20px;
                    }
                    .notice-list li::before {
                        font-size: 1.25rem;
                        left: 2px;
                        top: -2px;
                    }

                    /* Vision Section */
                    .joy-vision-section {
                        padding: 44px 20px;
                    }
                    .vision-grid {
                        gap: 16px;
                    }
                    .vision-left {
                        gap: 6px;
                    }
                    .vision-tag {
                        font-size: 0.76rem;
                        letter-spacing: 1.3px;
                    }
                    .exclusive-joy-page .vision-title {
                        font-size: 1.65rem !important;
                        line-height: 1.2 !important;
                    }
                    .vision-right {
                        gap: 16px;
                    }
                    .vision-lead {
                        font-size: 1.05rem;
                        line-height: 1.65;
                    }
                    .vision-body {
                        font-size: 0.95rem;
                        line-height: 1.7;
                    }
                    .vision-cta-box {
                        padding: 22px 20px;
                        border-radius: 18px;
                        margin-top: 6px;
                        border-color: rgba(27, 163, 82, 0.22);
                        box-shadow: 0 8px 24px rgba(27, 163, 82, 0.06);
                    }
                    .vision-cta-box p {
                        font-size: 0.96rem;
                        line-height: 1.6;
                        margin-bottom: 16px;
                    }
                    .vision-btn-modern {
                        width: 100%;
                        justify-content: center;
                        padding: 15px 24px;
                        font-size: 0.95rem;
                        box-sizing: border-box;
                    }

                    /* Promise Section: Compact Horizontal Cards */
                    .promise-section {
                        padding: 44px 20px 68px;
                        text-align: left;
                    }
                    .exclusive-joy-page .promise-section .joy-about-title {
                        font-size: 1.55rem !important;
                        line-height: 1.25 !important;
                        text-transform: none;
                        letter-spacing: -0.3px;
                        color: #1d1d1f;
                        text-align: left;
                        margin-bottom: 6px;
                    }
                    .promise-grid {
                        gap: 12px;
                        margin-top: 18px;
                    }
                    .promise-card {
                        display: flex;
                        align-items: flex-start;
                        gap: 15px;
                        text-align: left;
                        padding: 16px;
                        border-radius: 16px;
                        background: #f7fbf8;
                        border: 1px solid #e4f0e8;
                    }
                    .promise-icon-box {
                        width: 52px;
                        height: 52px;
                        margin: 0;
                        flex-shrink: 0;
                    }
                    .promise-blob {
                        width: 48px;
                        height: 48px;
                        background: #e6f5eb;
                    }
                    .promise-icon-box i {
                        font-size: 1.25rem;
                    }
                    .promise-card h4 {
                        font-size: 1.05rem;
                        margin-bottom: 4px;
                    }
                    .promise-card p {
                        font-size: 0.9rem;
                        line-height: 1.55;
                        color: #525960;
                    }
                }
            `}} />
        </div>
    );
};

export default ExclusiveJourneys;
