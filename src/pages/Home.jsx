import React from 'react';
import { Link } from 'react-router-dom';
import Hero from '../components/Hero';
import TopDealsSection from '../components/TopDealsSection';
import HomeMetricsSection from '../components/HomeMetricsSection';
import PartnerSlider from '../components/PartnerSlider';
import WelcomeSriLanka from '../components/WelcomeSriLanka';
import TravelerMoments from '../components/TravelerMoments';
import ExclusiveExperiences from '../components/ExclusiveExperiences';
import FAQSection from '../components/FAQSection';
import VolunteerSection from '../components/VolunteerSection';
import FeedbackSection from '../components/FeedbackSection';
import ScrollReveal from '../components/ScrollReveal';

import PackageHighlight from '../components/PackageHighlight';
import ctaBgImg from '../assets/kevin-olson-ScBHbYokiQE-unsplash.jpg';

const Home = () => {
    return (
        <div className="home-page">
                <Hero />
                <ScrollReveal><TopDealsSection /></ScrollReveal>
                <ScrollReveal><HomeMetricsSection /></ScrollReveal>
                <ScrollReveal><WelcomeSriLanka /></ScrollReveal>
                <ScrollReveal><PackageHighlight /></ScrollReveal>
                <ScrollReveal><TravelerMoments /></ScrollReveal>
                <ScrollReveal><ExclusiveExperiences /></ScrollReveal>
                <ScrollReveal><VolunteerSection /></ScrollReveal>

                <ScrollReveal><FeedbackSection /></ScrollReveal>
                <ScrollReveal><FAQSection /></ScrollReveal>
                
                <ScrollReveal>
                    <section
                        className="cta-section"
                        style={{
                            backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.62), rgba(15, 23, 42, 0.72)), url(${ctaBgImg})`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                            backgroundAttachment: 'fixed',
                            color: '#ffffff',
                            width: '100%',
                            padding: '72px 24px 110px'
                        }}
                    >
                        <div className="cta-content">
                            <h2 style={{ color: '#ffffff' }}>Ready to Begin Your Journey?</h2>
                            <p style={{ color: '#e2e8f0' }}>Connect with our expert travel designers to create a bespoke itinerary tailored exclusively for you.</p>
                            <Link
                                to="/contact"
                                className="btn-modern cta-btn"
                                style={{
                                    textDecoration: 'none',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    width: 'auto',
                                    margin: '0 auto',
                                    gap: '8px',
                                    background: 'rgba(255, 255, 255, 0.18)',
                                    backdropFilter: 'blur(14px) saturate(180%)',
                                    WebkitBackdropFilter: 'blur(14px) saturate(180%)',
                                    border: '1px solid rgba(255, 255, 255, 0.38)',
                                    color: '#ffffff',
                                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.18)'
                                }}
                            >
                                <i className="fa-regular fa-comments" style={{ color: '#60a5fa' }}></i>
                                <span>Talk to an Expert</span>
                            </Link>
                        </div>
                </section>
            </ScrollReveal>
        </div>
    );
};

export default Home;
