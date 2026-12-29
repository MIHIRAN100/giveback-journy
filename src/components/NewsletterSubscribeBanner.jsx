import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import defaultBgImage from '../assets/newsletter_beach_bg.png';
import medicalBgImage from '../assets/medical_gallery_new_1.jpg';
import supportAgentImg from '../assets/1768303274897.jpg';

const NewsletterSubscribeBanner = ({ bgImage = medicalBgImage }) => {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [isDownloading, setIsDownloading] = useState(false);
    const [downloaded, setDownloaded] = useState(false);

    const handleDownloadPDF = (e) => {
        e.preventDefault();
        setIsDownloading(true);

        try {
            const doc = new jsPDF('p', 'pt', 'a4');
            const pageWidth = doc.internal.pageSize.getWidth();
            const pageHeight = doc.internal.pageSize.getHeight();

            // Website Blue Palette
            const brandBlue = [11, 79, 158];      // #0B4F9E
            const accentBlue = [37, 99, 235];    // #2563EB
            const softBlueBg = [239, 246, 255];  // #EFF6FF
            const borderBlue = [191, 219, 254];  // #BFDBFE
            const darkSlate = [15, 23, 42];      // #0F172A
            const mutedSlate = [71, 85, 105];    // #475569
            const lightSlate = [100, 116, 139];  // #64748B

            // Modern Header Banner
            doc.setFillColor(...brandBlue);
            doc.rect(0, 0, pageWidth, 88, 'F');
            doc.setFillColor(...accentBlue);
            doc.rect(0, 84, pageWidth, 4, 'F');

            doc.setTextColor(255, 255, 255);
            doc.setFontSize(20);
            doc.setFont('helvetica', 'bold');
            doc.text('GIVEBACK JOURNEY — SRI LANKA', 40, 40);

            doc.setFontSize(10.5);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(219, 234, 254);
            doc.text('Official Volunteer Programs & Pricing Guide 2026', 40, 62);

            // Metadata Strip
            doc.setFillColor(248, 250, 252);
            doc.rect(40, 102, pageWidth - 80, 26, 'F');
            doc.setTextColor(...lightSlate);
            doc.setFontSize(8.5);
            const userRef = email ? email : 'Valued Volunteer';
            doc.text(`Prepared for: ${userRef}`, 52, 118);
            doc.text(`Updated: ${new Date().toLocaleDateString()}`, pageWidth - 140, 118);

            // Section Title with Blue Accent Bar
            doc.setFillColor(...accentBlue);
            doc.rect(40, 144, 4, 16, 'F');
            doc.setTextColor(...darkSlate);
            doc.setFontSize(13);
            doc.setFont('helvetica', 'bold');
            doc.text('Available Volunteer Projects & Official Pricing', 52, 156);

            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(...mutedSlate);
            doc.text(
                'All prices are in USD ($) and reflect current website rates. Every placement includes 3 daily meals, accommodation, airport pickup, and 24/7 local support.',
                40,
                174,
                { maxWidth: pageWidth - 80 }
            );

            let y = 202;

            const programs = [
                {
                    title: "Medical Elective Project",
                    location: "Kandy District",
                    duration: "1–4 Weeks",
                    desc: "Shadow senior Sri Lankan doctors in surgery, pediatrics, OB-GYN, and emergency medicine at Kandy Teaching Hospital.",
                    pricing: "1 Wk: $240  |  2 Wks: $410  |  3 Wks: $580  |  4 Wks: $750  (+$170/extra wk)"
                },
                {
                    title: "Teaching Volunteer Program",
                    location: "Galle & Kandy Districts",
                    duration: "1–24 Weeks",
                    desc: "Teach conversational English, IT, and creative arts in local primary schools, temples, and rural community centers.",
                    pricing: "1 Wk: $175  |  2 Wks: $225  |  3 Wks: $275  |  4 Wks: $325  (+$50/extra wk)"
                },
                {
                    title: "Special Needs Support",
                    location: "Kandy District",
                    duration: "1–8 Weeks",
                    desc: "Provide compassionate care, physical therapy support, and creative activities for children with special needs.",
                    pricing: "1 Wk: $175  |  2 Wks: $225  |  3 Wks: $275  |  4 Wks: $325  (+$50/extra wk)"
                },
                {
                    title: "Construction & Renovation",
                    location: "Galle & Kandy Districts",
                    duration: "1–4 Weeks",
                    desc: "Build and restore village school classrooms, playgrounds, and community facilities alongside local craftsmen.",
                    pricing: "1 Wk: $175  |  2 Wks: $225  |  3 Wks: $275  |  4 Wks: $325  (+$50/extra wk)"
                },
                {
                    title: "Women's Skills & Livelihoods",
                    location: "Kandy & Galle",
                    duration: "1–12 Weeks",
                    desc: "Empower local women through vocational training, entrepreneurship workshops, English, and digital literacy.",
                    pricing: "1 Wk: $175  |  2 Wks: $225  |  3 Wks: $275  |  4 Wks: $325  (+$50/extra wk)"
                },
                {
                    title: "Breathe Sri Lanka",
                    location: "Kandy & Coast",
                    duration: "27 Days",
                    desc: "Complete 27-day immersion combining wildlife conservation, medical/teaching outreach, coastal living, and heritage tours.",
                    pricing: "Fixed 27-Day Package: $1,400 USD (All-Inclusive)"
                },
                {
                    title: "Professional Impact Program",
                    location: "Customized Locations",
                    duration: "Customized",
                    desc: "Tailored high-impact placements for skilled professionals, corporate teams, and specialists across Sri Lanka.",
                    pricing: "Custom Pricing — Tailored to your skills, group size & duration"
                }
            ];

            programs.forEach((prog) => {
                if (y + 78 > pageHeight - 50) {
                    doc.addPage();
                    y = 44;
                }

                // Card container
                doc.setFillColor(255, 255, 255);
                doc.setDrawColor(226, 232, 240);
                doc.setLineWidth(1);
                doc.roundedRect(40, y, pageWidth - 80, 72, 6, 6, 'FD');

                // Left blue accent stripe
                doc.setFillColor(...accentBlue);
                doc.rect(40, y + 8, 3.5, 56, 'F');

                // Title
                doc.setTextColor(...brandBlue);
                doc.setFontSize(11);
                doc.setFont('helvetica', 'bold');
                doc.text(prog.title, 54, y + 19);

                // Location & Duration right-aligned
                doc.setTextColor(...lightSlate);
                doc.setFontSize(8.5);
                doc.setFont('helvetica', 'normal');
                doc.text(`${prog.location}  •  ${prog.duration}`, pageWidth - 52, y + 19, { align: 'right' });

                // Description
                doc.setTextColor(...mutedSlate);
                doc.setFontSize(8.5);
                doc.text(prog.desc, 54, y + 34, { maxWidth: pageWidth - 108 });

                // Pricing pill bar
                doc.setFillColor(...softBlueBg);
                doc.roundedRect(52, y + 48, pageWidth - 104, 18, 4, 4, 'F');
                doc.setTextColor(...darkSlate);
                doc.setFontSize(8.5);
                doc.setFont('helvetica', 'bold');
                doc.text(`Pricing: ${prog.pricing}`, 60, y + 60);

                y += 80;
            });

            // What's Included Section
            if (y + 130 > pageHeight - 40) {
                doc.addPage();
                y = 44;
            } else {
                y += 8;
            }

            doc.setFillColor(...accentBlue);
            doc.rect(40, y, 4, 14, 'F');
            doc.setTextColor(...darkSlate);
            doc.setFontSize(11.5);
            doc.setFont('helvetica', 'bold');
            doc.text('What Is Included in All Volunteer Programs', 52, y + 11);

            y += 26;
            const inclusions = [
                '• Airport Pick-up & Transport to Housing',
                '• Clean Accommodation in Locally Owned Hostels',
                '• 3 Daily Sri Lankan Meals (Breakfast, Lunch & Dinner)',
                '• In-Country Orientation & Cultural Training',
                '• 24/7 Dedicated Emergency & Program Support',
                '• Official Certificate of Completion & Work Letter'
            ];

            doc.setFontSize(8.5);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(...mutedSlate);

            inclusions.forEach((item, index) => {
                const colX = index % 2 === 0 ? 44 : 300;
                const rowY = y + Math.floor(index / 2) * 16;
                doc.text(item, colX, rowY);
            });

            // Contact Footer Box
            y += 56;
            doc.setFillColor(...softBlueBg);
            doc.setDrawColor(...borderBlue);
            doc.roundedRect(40, y, pageWidth - 80, 44, 6, 6, 'FD');

            doc.setTextColor(...brandBlue);
            doc.setFontSize(10);
            doc.setFont('helvetica', 'bold');
            doc.text('Questions or Ready to Book Your Placement?', 54, y + 18);

            doc.setTextColor(...mutedSlate);
            doc.setFontSize(8.5);
            doc.setFont('helvetica', 'normal');
            doc.text('Email: Hello@givebackjourney.com  |  WhatsApp / Call: +94 77 494 4909', 54, y + 32);

            // Save PDF immediately
            doc.save('GiveBack_Journey_Volunteer_Pricing_Guide_2026.pdf');

            setIsDownloading(false);
            setDownloaded(true);
            setTimeout(() => {
                setDownloaded(false);
            }, 5000);
        } catch (err) {
            console.error('Failed to generate PDF:', err);
            setIsDownloading(false);
        }
    };

    return (
        <section className="newsletter-subscribe-banner-wrapper" style={{ width: '100%', margin: 0 }}>
            <style>{`
                .subscribe-banner-container {
                    position: relative;
                    width: 100%;
                    background-image: linear-gradient(90deg, rgba(15, 23, 42, 0.78) 0%, rgba(15, 23, 42, 0.52) 55%, rgba(15, 23, 42, 0.25) 100%), url(${bgImage});
                    background-size: cover;
                    background-position: center 58%;
                    background-attachment: fixed;
                    box-shadow: 0 15px 35px rgba(0, 0, 0, 0.08);
                    padding: 42px 190px 42px 6%;
                    box-sizing: border-box;
                    color: #ffffff;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    flex-wrap: wrap;
                    gap: 30px;
                }

                .subscribe-left-title {
                    font-size: 2.3rem;
                    font-weight: 800;
                    line-height: 1.15;
                    margin: 0;
                    color: #ffffff;
                    letter-spacing: -0.5px;
                }

                .subscribe-cyan-underline {
                    position: absolute;
                    bottom: -6px;
                    left: 0;
                    width: 100%;
                    height: 10px;
                    pointer-events: none;
                }

                .subscribe-form-box {
                    flex: 1;
                    max-width: 580px;
                    min-width: 280px;
                    margin: 0 auto;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    gap: 10px;
                }

                .subscribe-input-group {
                    display: flex;
                    width: 100%;
                    border-radius: 8px;
                    overflow: hidden;
                    box-shadow: 0 6px 20px rgba(0,0,0,0.15);
                }

                .subscribe-input-field {
                    flex: 1;
                    padding: 16px 22px;
                    border: none;
                    outline: none;
                    font-size: 0.95rem;
                    color: #222;
                    background: #ffffff;
                }

                .subscribe-submit-btn {
                    background: var(--primary-green, #10b981);
                    color: #ffffff;
                    border: none;
                    padding: 16px 28px;
                    font-weight: 800;
                    font-size: 0.98rem;
                    cursor: pointer;
                    white-space: nowrap;
                    transition: all 0.3s ease;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }

                .subscribe-submit-btn:hover {
                    filter: brightness(0.9);
                }

                .subscribe-disclaimer {
                    margin: 0;
                    font-size: 0.78rem;
                    color: rgba(255, 255, 255, 0.9);
                    line-height: 1.4;
                    text-align: center;
                    width: 100%;
                }

                .subscribe-need-help-card {
                    position: absolute;
                    right: 0;
                    top: 50%;
                    transform: translateY(-50%);
                    background: #ffffff;
                    border-radius: 16px 0 0 16px;
                    padding: 18px 24px 18px 22px;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    gap: 6px;
                    box-shadow: -4px 8px 25px rgba(0,0,0,0.18);
                    cursor: pointer;
                    transition: transform 0.3s ease, box-shadow 0.3s ease;
                    min-width: 125px;
                    z-index: 2;
                }

                .subscribe-need-help-card:hover {
                    transform: translateY(-50%) translateX(-4px);
                    box-shadow: -8px 12px 30px rgba(0,0,0,0.25);
                }

                .subscribe-avatar-wrap {
                    position: relative;
                    display: inline-flex;
                    flex-shrink: 0;
                }

                .subscribe-avatar-img {
                    width: 54px;
                    height: 54px;
                    border-radius: 50%;
                    object-fit: cover;
                    box-shadow: 0 4px 10px rgba(0,0,0,0.1);
                }

                .subscribe-online-dot {
                    display: none;
                }

                .subscribe-help-text-wrap {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                }

                .subscribe-help-title {
                    font-weight: 800;
                    font-size: 0.95rem;
                    color: #222;
                    white-space: nowrap;
                    margin-top: 2px;
                }

                .subscribe-help-sub {
                    display: none;
                }

                .subscribe-help-arrow {
                    display: none;
                }

                .subscribe-title-highlight {
                    position: relative;
                    display: inline-block;
                }

                .subscribe-success-box {
                    background: rgba(16, 185, 129, 0.28);
                    border: 1px solid var(--primary-green, #10b981);
                    padding: 14px 20px;
                    border-radius: 10px;
                    color: #fff;
                    font-weight: 700;
                    text-align: center;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 10px;
                    width: 100%;
                    box-sizing: border-box;
                }

                @media (max-width: 992px) {
                    .subscribe-banner-container {
                        padding: 36px 5%;
                        justify-content: center;
                        text-align: center;
                        background-attachment: fixed;
                    }
                    .subscribe-left-title {
                        font-size: 1.9rem;
                    }
                    .subscribe-form-box {
                        max-width: 100%;
                        min-width: 0;
                        width: 100%;
                    }
                    .subscribe-need-help-card {
                        position: relative;
                        right: auto;
                        top: auto;
                        transform: none;
                        border-radius: 16px;
                        margin-top: 12px;
                    }
                    .subscribe-need-help-card:hover {
                        transform: translateY(-2px);
                    }
                }

                @media (max-width: 768px) {
                    section.newsletter-subscribe-banner-wrapper {
                        padding: 0 !important;
                        margin: 0 !important;
                        width: 100% !important;
                    }

                    .subscribe-banner-container {
                        width: 100%;
                        border-radius: 0;
                        padding: 36px 20px 28px;
                        gap: 18px;
                        flex-direction: column;
                        align-items: stretch;
                        text-align: center;
                        background-image: linear-gradient(180deg, rgba(15, 23, 42, 0.84) 0%, rgba(15, 23, 42, 0.72) 50%, rgba(15, 23, 42, 0.9) 100%), url(${bgImage});
                        background-size: cover;
                        background-position: center center;
                        background-attachment: fixed;
                        box-shadow: none;
                    }

                    .subscribe-left-title {
                        font-size: 1.65rem;
                        line-height: 1.28;
                        letter-spacing: -0.02em;
                    }

                    .subscribe-title-highlight {
                        margin-bottom: 5px;
                    }

                    .subscribe-cyan-underline {
                        bottom: -5px;
                        height: 8px;
                    }

                    .subscribe-form-box {
                        gap: 11px;
                        width: 100%;
                        min-width: 0;
                    }

                    .subscribe-input-group {
                        flex-direction: column;
                        gap: 10px;
                        border-radius: 0;
                        overflow: visible;
                        box-shadow: none;
                        background: transparent;
                    }

                    .subscribe-input-field {
                        width: 100%;
                        box-sizing: border-box;
                        padding: 14px 16px;
                        border-radius: 12px;
                        font-size: 0.92rem;
                        background: rgba(255, 255, 255, 0.97);
                        border: 1.5px solid rgba(255, 255, 255, 0.45);
                        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.14);
                        text-align: left;
                    }

                    .subscribe-input-field:focus {
                        border-color: #3b7fba;
                        box-shadow: 0 0 0 3px rgba(59, 127, 186, 0.28), 0 6px 18px rgba(0, 0, 0, 0.14);
                    }

                    .subscribe-submit-btn {
                        width: 100%;
                        box-sizing: border-box;
                        justify-content: center;
                        padding: 14px 18px;
                        border-radius: 12px;
                        font-size: 0.94rem;
                        letter-spacing: 0.1px;
                        background: linear-gradient(135deg, #1ba352 0%, #148341 100%);
                        box-shadow: 0 8px 22px rgba(27, 163, 82, 0.36);
                    }

                    .subscribe-disclaimer {
                        font-size: 0.75rem;
                        line-height: 1.5;
                        color: rgba(255, 255, 255, 0.86);
                        padding: 0 4px;
                    }

                    .subscribe-need-help-card {
                        width: 100%;
                        box-sizing: border-box;
                        flex-direction: row;
                        justify-content: flex-start;
                        align-items: center;
                        gap: 12px;
                        padding: 11px 14px;
                        border-radius: 14px;
                        margin-top: 2px;
                        background: rgba(255, 255, 255, 0.96);
                        backdrop-filter: blur(12px);
                        -webkit-backdrop-filter: blur(12px);
                        box-shadow: 0 10px 24px rgba(0, 0, 0, 0.2);
                        min-width: 0;
                    }

                    .subscribe-avatar-img {
                        width: 42px;
                        height: 42px;
                        border: 2px solid #ffffff;
                        box-shadow: 0 3px 10px rgba(15, 23, 42, 0.14);
                    }

                    .subscribe-online-dot {
                        display: block;
                        position: absolute;
                        right: 1px;
                        bottom: 1px;
                        width: 10px;
                        height: 10px;
                        border-radius: 50%;
                        background: #22c55e;
                        border: 2px solid #ffffff;
                    }

                    .subscribe-help-text-wrap {
                        align-items: flex-start;
                        text-align: left;
                        gap: 1px;
                    }

                    .subscribe-help-title {
                        font-size: 0.9rem;
                        color: #0f172a;
                        margin-top: 0;
                    }

                    .subscribe-help-sub {
                        display: block;
                        font-size: 0.74rem;
                        color: #64748b;
                        font-weight: 500;
                        line-height: 1.2;
                    }

                    .subscribe-help-arrow {
                        display: inline-flex;
                        align-items: center;
                        justify-content: center;
                        margin-left: auto;
                        width: 32px;
                        height: 32px;
                        border-radius: 50%;
                        background: linear-gradient(135deg, #3b7fba 0%, #245a8d 100%);
                        color: #ffffff;
                        font-size: 0.85rem;
                        flex-shrink: 0;
                        box-shadow: 0 4px 10px rgba(59, 127, 186, 0.3);
                    }

                    .subscribe-success-box {
                        font-size: 0.86rem;
                        padding: 13px 14px;
                        border-radius: 12px;
                    }
                }
            `}</style>

            <div className="subscribe-banner-container">
                {/* Left Title */}
                <div>
                    <h2 className="subscribe-left-title">
                        <span className="subscribe-title-highlight">
                            Volunteer &
                            <svg className="subscribe-cyan-underline" viewBox="0 0 200 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M2 9C40 3 140 2 198 8" stroke="var(--primary-green, #10b981)" strokeWidth="4" strokeLinecap="round" />
                            </svg>
                        </span>
                        <br />
                        Make an Impact
                    </h2>
                </div>

                {/* Center Form with Real-Time PDF Download */}
                <div className="subscribe-form-box">
                    {downloaded ? (
                        <div className="subscribe-success-box">
                            <i className="bi bi-file-earmark-check-fill" style={{ fontSize: '1.3rem', color: 'var(--primary-green, #10b981)' }}></i>
                            <span>✓ Volunteer Pricing Guide PDF Downloaded Successfully!</span>
                        </div>
                    ) : (
                        <form onSubmit={handleDownloadPDF} className="subscribe-input-group">
                            <input 
                                type="email" 
                                placeholder="Enter your email for the Pricing Guide" 
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="subscribe-input-field"
                            />
                            <button type="submit" className="subscribe-submit-btn" disabled={isDownloading}>
                                <i className={isDownloading ? "bi bi-hourglass-split" : "bi bi-file-earmark-pdf-fill"}></i>
                                <span>{isDownloading ? 'Generating...' : 'Download Guide & Pricing'}</span>
                            </button>
                        </form>
                    )}
                    <p className="subscribe-disclaimer">
                        Instantly download official medical, teaching & wildlife project pricings. Read our <Link to="/privacy-policy" style={{ color: '#ffffff', textDecoration: 'underline', fontWeight: 600 }}>Privacy Policy</Link> and <Link to="/terms-and-conditions" style={{ color: '#ffffff', textDecoration: 'underline', fontWeight: 600 }}>Terms & Conditions</Link>.
                    </p>
                </div>

                {/* Right Floating Need Help Card */}
                <div className="subscribe-need-help-card" onClick={() => navigate('/contact')}>
                    <div className="subscribe-avatar-wrap">
                        <img 
                            src={supportAgentImg} 
                            alt="Customer Support Agent" 
                            className="subscribe-avatar-img"
                        />
                        <span className="subscribe-online-dot" aria-hidden="true"></span>
                    </div>
                    <div className="subscribe-help-text-wrap">
                        <span className="subscribe-help-title">Need Help?</span>
                        <span className="subscribe-help-sub">Chat with our Sri Lanka team</span>
                    </div>
                    <span className="subscribe-help-arrow" aria-hidden="true">
                        <i className="bi bi-arrow-right"></i>
                    </span>
                </div>
            </div>
        </section>
    );
};

export default NewsletterSubscribeBanner;
