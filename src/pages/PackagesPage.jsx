import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import TourPackages, { TourCard } from '../components/TourPackages';
import NewsletterSubscribeBanner from '../components/NewsletterSubscribeBanner';
import SriLankaGlance from '../components/SriLankaGlance';

import { tourPackages } from '../data/tours';
import heroBg from '../assets/praveen-maleesha-gCjCxFUugoQ-unsplash.jpg';
import brandLogo from '../assets/WhatsApp_Image_2026-07-27_at_11.04.19-removebg-preview.png';

const PackagesPage = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const query = params.get('search');
        if (query) {
            setSearchTerm(query);
        }
    }, [location]);

    return (
        <div className="packages-page">
            <style>{`
                @media (max-width: 768px) {
                    .packages-page .secondary-hero {
                        height: auto !important;
                        min-height: 255px !important;
                        padding: 88px 18px 28px !important;
                        background-size: cover !important;
                        background-position: center !important;
                    }
                    .packages-page .secondary-hero .hero-content {
                        padding-top: 0 !important;
                    }
                    .packages-page .packages-hero-logo-wrap {
                        margin-bottom: 10px !important;
                    }
                    .packages-page .packages-hero-logo {
                        height: 58px !important;
                    }
                    .packages-page .secondary-hero h1 {
                        font-size: 1.6rem !important;
                        line-height: 1.15 !important;
                        margin: 0 0 8px 0 !important;
                    }
                    .packages-page .secondary-hero p {
                        font-size: 0.84rem !important;
                        line-height: 1.45 !important;
                        margin: 0 auto !important;
                    }
                    .packages-page section.cta-section {
                        padding: 36px 18px !important;
                    }
                    .packages-page .cta-content h2 {
                        font-size: 1.35rem !important;
                        margin-bottom: 8px !important;
                    }
                    .packages-page .cta-content p {
                        font-size: 0.84rem !important;
                        margin-bottom: 18px !important;
                    }
                }
            `}</style>
            <div className="secondary-hero" style={{ backgroundImage: `url("${heroBg}")` }}>
                <div className="hero-overlay"></div>
                <div className="hero-content">
                    <div className="packages-hero-logo-wrap" style={{ display: 'flex', justifyContent: 'center', marginBottom: '22px' }}>
                        <img 
                            src={brandLogo} 
                            alt="Give Back Journey Logo" 
                            className="packages-hero-logo"
                            style={{ height: '110px', width: 'auto', display: 'block', objectFit: 'contain', filter: 'drop-shadow(0 4px 14px rgba(0,0,0,0.5))' }} 
                        />
                    </div>
                    <h1>Our Curated Collections<span style={{ color: 'var(--primary-green)' }}>.</span></h1>
                    <p>Discover every corner of the island with our signature tour plans.</p>
                </div>
            </div>
            
            <TourPackages searchTerm={searchTerm} />

            <NewsletterSubscribeBanner />

            <SriLankaGlance />
            
            <section className="cta-section">
                <div className="cta-content">
                    <h2>Didn't find what you're looking for?</h2>
                    <p>Our travel designers can build a custom itinerary just for you.</p>
                    <button className="btn-modern btn-solid-green" onClick={() => navigate('/contact')}>Request Custom Plan</button>
                </div>
            </section>
        </div>
    );
};

export default PackagesPage;
