import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { TourCard } from './TourPackages';
import { tourPackages } from '../data/tours';

const PackageHighlight = () => {
    const [activeFilter, setActiveFilter] = useState('All');
    const filters = ['All', 'Wildlife', 'Culture', 'Beaches', 'Adventure'];

    const getFilteredPackages = () => {
        if (activeFilter === 'All') return tourPackages.slice(0, 4);
        const filtered = tourPackages.filter(pkg => {
            const text = (pkg.name + ' ' + pkg.description).toLowerCase();
            if (activeFilter === 'Wildlife') return text.includes('safari') || text.includes('wild') || text.includes('elephant') || text.includes('yala');
            if (activeFilter === 'Culture') return text.includes('kandy') || text.includes('sigiriya') || text.includes('culture') || text.includes('temple');
            if (activeFilter === 'Beaches') return text.includes('beach') || text.includes('coast') || text.includes('southern');
            if (activeFilter === 'Adventure') return text.includes('rafting') || text.includes('peak') || text.includes('hike') || text.includes('quest');
            return true;
        });
        return filtered.length > 0 ? filtered.slice(0, 4) : tourPackages.slice(0, 4);
    };

    const featuredPackages = getFilteredPackages();

    return (
        <section className="packages-section" style={{ padding: '80px 5%', background: '#fcfcfc' }}>
            <style>
                {`
                .packages-section .packages-grid {
                    grid-template-columns: repeat(4, 1fr) !important;
                    gap: 24px !important;
                }

                .mobile-only-filter-wrapper {
                    display: none;
                }

                @media (max-width: 1200px) {
                    .packages-section .packages-grid {
                        display: flex !important;
                        overflow-x: auto !important;
                        flex-wrap: nowrap !important;
                        scroll-snap-type: x mandatory;
                        -webkit-overflow-scrolling: touch;
                        gap: 20px !important;
                        padding: 10px 5px 30px !important;
                        width: 100% !important;
                        margin: 0 !important;
                        justify-content: flex-start !important;
                    }
                    
                    .packages-section .packages-grid::-webkit-scrollbar {
                        height: 6px;
                    }
                    
                    .packages-section .packages-grid::-webkit-scrollbar-track {
                        background: rgba(0, 0, 0, 0.05);
                        border-radius: 10px;
                    }
                    
                    .packages-section .packages-grid::-webkit-scrollbar-thumb {
                        background: #3b7fba;
                        border-radius: 10px;
                    }
                    
                    .packages-section .packages-grid .package-card {
                        flex: 0 0 280px !important;
                        scroll-snap-align: start;
                    }
                }

                @media (max-width: 768px) {
                    section.packages-section {
                        padding: 34px 14px 32px !important;
                    }
                    .packages-section .packages-header {
                        margin-bottom: 14px !important;
                    }
                    .packages-section .packages-header h2 {
                        font-size: 1.45rem !important;
                        line-height: 1.2 !important;
                        margin: 8px 0 8px !important;
                    }
                    .packages-section .packages-header p {
                        font-size: 0.82rem !important;
                        line-height: 1.48 !important;
                    }
                    .mobile-only-filter-wrapper {
                        display: block;
                        margin-bottom: 12px;
                    }
                    .mobile-filter-container {
                        display: flex;
                        overflow-x: auto;
                        gap: 8px;
                        padding: 4px 14px 10px 14px;
                        scrollbar-width: none;
                        -ms-overflow-style: none;
                        margin: 0 -14px;
                    }
                    .mobile-filter-container::-webkit-scrollbar {
                        display: none;
                    }
                    .mobile-filter-btn {
                        white-space: nowrap;
                        padding: 6px 14px;
                        border-radius: 100px;
                        background: #f1f5f9;
                        color: #64748b;
                        font-size: 0.76rem;
                        font-weight: 700;
                        border: none;
                        transition: all 0.3s ease;
                        cursor: pointer;
                    }
                    .mobile-filter-btn.active {
                        background: linear-gradient(135deg, #3b7fba 0%, #245a8d 100%);
                        color: white;
                        box-shadow: 0 4px 14px rgba(59, 127, 186, 0.35);
                    }
                    
                    .packages-section .packages-grid {
                        gap: 12px !important;
                        padding: 6px 2px 16px !important;
                    }
                    
                    .packages-section .packages-grid .package-card {
                        flex: 0 0 215px !important;
                        border-radius: 16px !important;
                    }

                    .packages-section .gyg-card-img-wrapper {
                        height: 136px !important;
                    }

                    .packages-section .gyg-days-badge {
                        padding: 3px 7px !important;
                        font-size: 0.64rem !important;
                    }

                    .packages-section .gyg-discount-badge {
                        padding: 3px 7px !important;
                        font-size: 0.64rem !important;
                    }

                    .packages-section .gyg-card-body {
                        padding: 11px 11px 12px !important;
                        gap: 5px !important;
                    }

                    .packages-section .gyg-card-category {
                        font-size: 0.65rem !important;
                    }

                    .packages-section .gyg-card-title {
                        font-size: 0.88rem !important;
                        line-height: 1.25 !important;
                        margin: 0 !important;
                    }

                    .packages-section .gyg-card-meta {
                        gap: 4px !important;
                    }

                    .packages-section .gyg-meta-tag {
                        font-size: 0.64rem !important;
                        padding: 2px 6px !important;
                    }

                    .packages-section .gyg-card-rating-row {
                        font-size: 0.72rem !important;
                    }

                    .packages-section .tour-price-box-wrapper {
                        margin-top: 4px !important;
                    }

                    .packages-section .tour-price-box-top {
                        padding: 8px 9px !important;
                    }

                    .packages-section .tour-price-duration-label,
                    .packages-section .tour-price-twin-share,
                    .packages-section .tour-price-valued-label {
                        font-size: 0.62rem !important;
                    }

                    .packages-section .tour-price-symbol {
                        font-size: 0.76rem !important;
                    }

                    .packages-section .tour-price-value {
                        font-size: 1.05rem !important;
                    }

                    .packages-section .tour-price-valued-amount {
                        font-size: 0.74rem !important;
                    }

                    .packages-section .tour-price-save-badge {
                        font-size: 0.58rem !important;
                        padding: 2px 5px !important;
                    }

                    .packages-section .tour-price-box-bottom {
                        padding: 6px 8px !important;
                        font-size: 0.66rem !important;
                    }

                    .packages-section .tour-promo-banner {
                        padding: 6px 8px !important;
                        font-size: 0.66rem !important;
                        gap: 6px !important;
                    }

                    .packages-section .tour-promo-icon-circle {
                        width: 20px !important;
                        height: 20px !important;
                        font-size: 0.64rem !important;
                    }

                    .packages-view-all-wrap {
                        margin-top: 24px !important;
                    }

                    .packages-view-all-btn {
                        padding: 11px 24px !important;
                        font-size: 0.82rem !important;
                    }
                }
                `}
            </style>

            <div className="packages-header" style={{ marginBottom: '30px', textAlign: 'center' }}>
                <span className="about-tag">Signature Collections</span>
                <h2 style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: '20px' }}>Our Most Loved Journeys.</h2>
                <p style={{ maxWidth: '700px', margin: '0 auto', color: '#666' }}>
                    Carefully curated itineraries designed to reveal the true soul of the island. 
                    From ancient heritage to wild jungles.
                </p>
            </div>

            {/* Mobile Filter Section */}
            <div className="mobile-only-filter-wrapper">
                <div className="mobile-filter-container">
                    {filters.map(filter => (
                        <button
                            key={filter}
                            className={`mobile-filter-btn ${activeFilter === filter ? 'active' : ''}`}
                            onClick={() => setActiveFilter(filter)}
                        >
                            {filter}
                        </button>
                    ))}
                </div>
            </div>

            <div className="packages-grid">
                {featuredPackages.map((pkg) => (
                    <TourCard key={pkg.id} pkg={pkg} />
                ))}
            </div>

            <div className="packages-view-all-wrap" style={{ textAlign: 'center', marginTop: '60px' }}>
                <Link to="/packages" className="btn-modern btn-black packages-view-all-btn" style={{ padding: '15px 40px', fontSize: '0.9rem' }}>
                    View All Collections
                </Link>
            </div>
        </section>
    );
};

export default PackageHighlight;
