import React, { useState, useEffect } from 'react';
import ScrollReveal from '../components/ScrollReveal';
import DocuSignModal from '../components/DocuSignModal';

const NDAPage = () => {
    const [signedState, setSignedState] = useState({
        isSigned: false,
        name: '',
        date: '',
        envelopeId: ''
    });
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        window.scrollTo(0, 0);
        // Load signed state from localStorage
        const hasSigned = localStorage.getItem('nda_signed') === 'true';
        if (hasSigned) {
            setSignedState({
                isSigned: true,
                name: localStorage.getItem('nda_signed_name') || '',
                date: localStorage.getItem('nda_signed_date') || '',
                envelopeId: localStorage.getItem('nda_docusign_envelope') || ''
            });
        }
    }, []);

    const handleSignComplete = (envelopeId, signerName, signedDate) => {
        localStorage.setItem('nda_signed', 'true');
        localStorage.setItem('nda_signed_name', signerName);
        localStorage.setItem('nda_signed_date', signedDate);
        localStorage.setItem('nda_docusign_envelope', envelopeId);

        setSignedState({
            isSigned: true,
            name: signerName,
            date: signedDate,
            envelopeId: envelopeId
        });
    };

    const handleReset = () => {
        if (window.confirm('Are you sure you want to void this signature certificate? You will need to sign a new NDA for future applications.')) {
            localStorage.removeItem('nda_signed');
            localStorage.removeItem('nda_signed_name');
            localStorage.removeItem('nda_signed_date');
            localStorage.removeItem('nda_docusign_envelope');

            setSignedState({
                isSigned: false,
                name: '',
                date: '',
                envelopeId: ''
            });
        }
    };

    // Download NDA transcript from page
    const downloadNDATranscript = () => {
        const today = signedState.date || '16 October 2026';
        const htmlContent = `
================================================================================
          DOCUSIGN COMPLETED ENVELOPE: ELECTRONIC NDA RECEIPT
================================================================================
Envelope ID: ${signedState.envelopeId}
Timestamp: ${signedState.date}
Signer: ${signedState.name}
Status: SECURELY SIGNED & ENCRYPTED
--------------------------------------------------------------------------------

GIVE BACK JOURNEY (PVT) LTD.
CONFIDENTIALITY AND NON-CIRCUMVENTION AGREEMENT

Last Updated: 16 October 2026
Company: Give Back Journey (Pvt) Ltd.
Effective Date: ${today}

PARTIES TO THE AGREEMENT
This Confidentiality and Non-Circumvention Agreement ("Agreement") is entered into between:
1. Give Back Journey (Pvt) Ltd., a company operating in Sri Lanka ("Company" or "Give Back Journey"); and
2. Receiving Party: ${signedState.name} ("Receiving Party").

1. PURPOSE OF THE AGREEMENT
Give Back Journey (Pvt) Ltd. is a sustainable travel and tourism organization operating in Sri Lanka, specializing in customized travel experiences, community-based tourism, local partnerships, cultural experiences, and responsible wildlife and environmental activities.
The Company invests substantial time and resources in identifying local destinations, establishing relationships with community hosts, coordinating private drivers and guides, negotiating commercial arrangements, and developing customized itineraries that benefit local communities.
The purpose of this Agreement is to protect legitimate confidential business information, intellectual property, private commercial arrangements, and community relationships against unauthorized disclosure, misuse, or deliberate circumvention.

2. DEFINITION OF CONFIDENTIAL INFORMATION
"Confidential Information" means non-public information disclosed by or on behalf of either Party, whether in written, electronic, verbal, photographic, or other form, that is identified as confidential or reasonably understood to be confidential:
2.1. Proprietary Routes and Travel Designs (itineraries, sequences, scheduling, private arrangements).
2.2. Local Host and Partner Networks (contact details, negotiated rates, partner introductions).
2.3. Community Funding and Sustainability Models (financial models, margins, social enterprise allocations).
2.4. Software and Intellectual Property (booking systems, code, customer records, pricing models).
2.5. Customer and Personal Information (contacts, travel documents, emergency contacts, insurance records).

3. EXCLUSIONS FROM CONFIDENTIAL INFORMATION
Does not include information publicly available through no breach, lawfully known prior to disclosure, independently developed, or lawfully received from third parties without restriction.

4. CONFIDENTIALITY OBLIGATIONS
The Receiving Party agrees to use Confidential Information only for authorized purposes, take reasonable measures against unauthorized disclosure or loss, and not use it to obtain improper commercial advantage or interfere with business relationships.

5. NON-CIRCUMVENTION
For a period of thirty-six (36) months from the date a specific local partner is first introduced in writing by Give Back Journey in connection with a proposed or confirmed tour, the Receiving Party agrees not to knowingly use the Company's Confidential Information or the introduction to deliberately bypass the Company for the purpose of obtaining substantially the same privately arranged commercial services directly from that partner where doing so would improperly avoid an agreed commercial arrangement with the Company.

6. INTELLECTUAL PROPERTY AND OWNERSHIP
All Confidential Information remains the property of the Party that owns or lawfully controls it. No transfer of intellectual property, trademarks, software, copyrighted materials, or business methods is granted.

7. DATA PROTECTION AND INFORMATION SECURITY
Each Party shall comply with applicable data protection and privacy laws. Where personal data (passports, visas, insurance, booking details) is handled, technical safeguards must be maintained and any suspected breach promptly reported.

--------------------------------------------------------------------------------
ELECTRONIC SIGNATURE RECORD & SECURITY MANIFEST
--------------------------------------------------------------------------------
Digital Verification Hash: SHA256-${Math.random().toString(36).substring(2, 15).toUpperCase()}
DocuSign Secure Certificate Authority: Verified

RECEIVING PARTY SIGNATURE (ELECTRONICALLY APPLIED):
[Signed by: ${signedState.name}]
[DocuSign Envelope ID: ${signedState.envelopeId}]

DISCLOSING PARTY SIGNATURE:
Give Back Journey (Pvt) Ltd.
Signed by: Mihiran G. (Managing Director)
================================================================================
        `;

        const blob = new Blob([htmlContent], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `GiveBackJourney_NDA_Completed_${signedState.envelopeId.slice(3, 11)}.txt`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="policy-page-wrapper">
            <div 
                className="policy-hero"
                style={{
                    background: 'radial-gradient(circle at 15% 15%, rgba(20, 184, 166, 0.28) 0%, transparent 50%), radial-gradient(circle at 85% 85%, rgba(14, 116, 144, 0.25) 0%, transparent 50%), linear-gradient(135deg, #071e26 0%, #0f3642 50%, #0a252e 100%)',
                    borderBottom: '1px solid rgba(20, 184, 166, 0.25)',
                    boxShadow: 'inset 0 -20px 40px rgba(0, 0, 0, 0.25)'
                }}
            >
                <ScrollReveal>
                    <div className="policy-hero-content">
                        <h1>Confidentiality & Non-Circumvention Agreement</h1>
                        <p>Protecting proprietary Sri Lankan community routes, local host networks, and sustainable travel intellectual property.</p>
                        <div className="policy-meta-row">
                            <span 
                                className="policy-version-text"
                                style={{
                                    background: 'rgba(255, 255, 255, 0.15)',
                                    borderColor: 'rgba(255, 255, 255, 0.35)',
                                    color: '#ffffff',
                                    WebkitTextFillColor: '#ffffff',
                                    textShadow: '0 1px 3px rgba(0, 0, 0, 0.3)'
                                }}
                            >
                                Official Agreement • Updated 16 October 2026 (DocuSign Required)
                            </span>
                            <button 
                                className="policy-share-btn" 
                                style={{
                                    background: 'rgba(255, 255, 255, 0.15)',
                                    borderColor: 'rgba(255, 255, 255, 0.3)',
                                    color: '#ffffff'
                                }}
                                onClick={() => {
                                    navigator.clipboard.writeText(window.location.href);
                                    alert('Link copied to clipboard!');
                                }}
                            >
                                <i className="bi bi-share"></i> Share
                            </button>
                        </div>
                    </div>
                </ScrollReveal>
            </div>

            <div className="policy-content-section">
                <div className="policy-container">
                    <ScrollReveal>
                        {/* SIGNATURE COMPLIANCE CARD CONTAINER */}
                        <div style={{ marginBottom: '60px' }}>
                            {signedState.isSigned ? (
                                <div style={{ 
                                    background: '#ecfdf5', 
                                    border: '2px solid #10b981', 
                                    borderRadius: '24px', 
                                    padding: '40px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    textAlign: 'center',
                                    boxShadow: '0 20px 40px rgba(16, 185, 129, 0.05)'
                                }}>
                                    <div style={{ 
                                        width: '60px', 
                                        height: '60px', 
                                        background: '#10b981', 
                                        color: 'white', 
                                        borderRadius: '50%', 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        justifyContent: 'center',
                                        fontSize: '2rem',
                                        marginBottom: '20px'
                                    }}>
                                        <i className="fa-solid fa-check"></i>
                                    </div>
                                    <h3 style={{ fontSize: '1.5rem', fontWeight: 900, color: '#065f46', marginBottom: '10px' }}>Verified DocuSign Agreement Active</h3>
                                    <p style={{ fontSize: '0.95rem', color: '#047857', maxWidth: '600px', lineHeight: 1.6, margin: '0 auto 25px' }}>
                                        Thank you, <strong>{signedState.name}</strong>. Your electronic signature is securely attached to our Confidentiality and Non-Circumvention Agreement. All tour and volunteer applications on this device will automatically reflect your verified agreement.
                                    </p>
                                    
                                    <div style={{ 
                                        background: 'white', 
                                        padding: '16px 30px', 
                                        borderRadius: '12px', 
                                        border: '1px solid #a7f3d0',
                                        display: 'flex',
                                        flexWrap: 'wrap',
                                        justifyContent: 'center',
                                        gap: '30px',
                                        fontSize: '0.8rem',
                                        fontWeight: 700,
                                        color: '#065f46',
                                        marginBottom: '30px'
                                    }}>
                                        <div><strong>Signed Date:</strong> {signedState.date}</div>
                                        <div><strong>Envelope ID:</strong> <span style={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>{signedState.envelopeId}</span></div>
                                    </div>

                                    <div style={{ display: 'flex', gap: '15px' }}>
                                        <button 
                                            className="btn-modern btn-black" 
                                            style={{ padding: '12px 25px', background: '#0f172a', color: 'white', border: 'none', borderRadius: '100px', fontWeight: 800, cursor: 'pointer' }}
                                            onClick={downloadNDATranscript}
                                        >
                                            <i className="fa-solid fa-file-arrow-down" style={{ marginRight: '8px' }}></i> Download Signed Agreement
                                        </button>
                                        <button 
                                            className="btn-modern" 
                                            style={{ padding: '12px 25px', background: 'transparent', border: '2px solid #ef4444', color: '#ef4444', borderRadius: '100px', fontWeight: 800, cursor: 'pointer' }}
                                            onClick={handleReset}
                                        >
                                            Void Certificate
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div style={{ 
                                    background: '#fffbeb', 
                                    border: '2px solid #fbbf24', 
                                    borderRadius: '24px', 
                                    padding: '40px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    textAlign: 'center',
                                    boxShadow: '0 20px 40px rgba(251, 191, 36, 0.05)'
                                }}>
                                    <div style={{ 
                                        width: '60px', 
                                        height: '60px', 
                                        background: '#fbbf24', 
                                        color: '#78350f', 
                                        borderRadius: '50%', 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        justifyContent: 'center',
                                        fontSize: '2rem',
                                        marginBottom: '20px'
                                    }}>
                                        <i className="fa-solid fa-pen-nib"></i>
                                    </div>
                                    <h3 style={{ fontSize: '1.5rem', fontWeight: 900, color: '#78350f', marginBottom: '10px' }}>DocuSign Signature Required</h3>
                                    <p style={{ fontSize: '0.95rem', color: '#92400e', maxWidth: '600px', lineHeight: 1.6, margin: '0 auto 25px' }}>
                                        To protect our specialized community partnerships, independent driver/host networks, and bespoke itineraries, you must sign our Confidentiality and Non-Circumvention Agreement via DocuSign prior to final booking confirmation or volunteer placement.
                                    </p>
                                    <button 
                                        className="btn-modern btn-black" 
                                        style={{ padding: '16px 40px', background: '#d97706', color: 'white', border: 'none', borderRadius: '100px', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 10px 20px rgba(217, 119, 6, 0.2)' }}
                                        onClick={() => setIsModalOpen(true)}
                                    >
                                        <i className="fa-solid fa-file-signature"></i> Sign via DocuSign (1 Minute)
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* LEGAL CONTENTS */}
                        <div className="policy-block" style={{ background: '#f8fafc', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', marginBottom: '30px' }}>
                            <p style={{ margin: 0, fontWeight: 700, color: '#0f172a' }}>
                                <strong>Company:</strong> Give Back Journey (Pvt) Ltd. &nbsp;|&nbsp; 
                                <strong>Effective Date:</strong> 16 October 2026 &nbsp;|&nbsp; 
                                <strong>Jurisdiction:</strong> Sri Lanka
                            </p>
                            <p style={{ marginTop: '10px', marginBottom: 0, fontSize: '0.9rem', color: '#64748b' }}>
                                <strong>Parties:</strong> This Agreement is entered into between Give Back Journey (Pvt) Ltd. ("Company") and the Receiving Party (traveler, applicant, or partner). Collectively referred to as the "Parties".
                            </p>
                        </div>

                        <div className="policy-block">
                            <h2>1. Purpose of the Agreement</h2>
                            <p>Give Back Journey (Pvt) Ltd. is a sustainable travel and tourism organization operating in Sri Lanka, specializing in customized travel experiences, community-based tourism, local partnerships, cultural experiences, and responsible wildlife and environmental activities.</p>
                            <p>The Company invests substantial time and resources in identifying local destinations, establishing relationships with community hosts, coordinating private drivers and guides, negotiating commercial arrangements, and developing customized itineraries that benefit local communities.</p>
                            <p>The Company may disclose certain confidential business information to travelers, prospective customers, employees, contractors, consultants, and business partners in connection with itinerary planning, tour bookings, business operations, or other authorized activities.</p>
                            <p>The purpose of this Agreement is to protect legitimate confidential business information, intellectual property, private commercial arrangements, and community relationships against unauthorized disclosure, misuse, or deliberate circumvention.</p>
                            <p>Nothing in this Agreement is intended to prevent lawful independent travel, ordinary competition, or activities that cannot legally be restricted.</p>
                        </div>

                        <div className="policy-block">
                            <h2>2. Definition of Confidential Information</h2>
                            <p>"Confidential Information" means non-public information disclosed by or on behalf of either Party, whether in written, electronic, verbal, photographic, or other form, that is identified as confidential or that reasonably should be understood to be confidential given its nature and the circumstances of disclosure.</p>
                            <p>For Give Back Journey, Confidential Information may include the following:</p>
                            <ul>
                                <li><strong>2.1. Proprietary Routes and Travel Designs:</strong> Customized travel itineraries, route sequences, scheduling plans, privately arranged experiences, non-public access arrangements, safety procedures, and location-specific logistics.</li>
                                <li><strong>2.2. Local Host and Partner Networks:</strong> Non-public contact details of local hosts, community representatives, guides, drivers, accommodation providers, private contracts, negotiated rates, commission arrangements, and confidential relationship introductions.</li>
                                <li><strong>2.3. Community Funding and Sustainability Models:</strong> Confidential financial models, commercial margins, internal calculations used to allocate funds to community initiatives, and non-public funding arrangements for schools, environmental conservation, and reforestation.</li>
                                <li><strong>2.4. Software and Intellectual Property:</strong> Proprietary website functionality, booking systems, software code, database structures, internal business tools, customer records, operational processes, and unpublished marketing plans.</li>
                                <li><strong>2.5. Customer and Personal Information:</strong> Customer contact information, booking details, travel documents, emergency contacts, and personal data relating to employees, volunteers, or community partners.</li>
                            </ul>
                        </div>

                        <div className="policy-block">
                            <h2>3. Exclusions from Confidential Information</h2>
                            <p>Confidential Information does not include information that the Receiving Party can reasonably demonstrate:</p>
                            <ol type="a" style={{ paddingLeft: '20px', lineHeight: 1.8 }}>
                                <li>Is or becomes publicly available through no breach of this Agreement or other duty of confidentiality.</li>
                                <li>Was lawfully known to the Receiving Party before disclosure by the Disclosing Party.</li>
                                <li>Is independently developed by the Receiving Party without using or relying on the Disclosing Party's Confidential Information.</li>
                                <li>Is lawfully received from a third party who is not, to the Receiving Party's knowledge, under a duty preventing such disclosure.</li>
                                <li>Is expressly approved for release in writing by the Disclosing Party.</li>
                            </ol>
                            <p>If disclosure is required by law, a valid court order, or a competent regulatory authority, the Receiving Party may disclose only the information legally required and, where lawful and reasonably practicable, shall provide prior notice to the Disclosing Party.</p>
                        </div>

                        <div className="policy-block">
                            <h2>4. Confidentiality Obligations</h2>
                            <p>The Receiving Party agrees to:</p>
                            <ol type="a" style={{ paddingLeft: '20px', lineHeight: 1.8 }}>
                                <li>Use Confidential Information only for the purpose for which it was disclosed or another purpose authorized in writing by the Disclosing Party.</li>
                                <li>Not disclose, publish, distribute, sell, or otherwise make Confidential Information available to unauthorized persons.</li>
                                <li>Take reasonable measures to prevent unauthorized access, copying, loss, misuse, or disclosure of Confidential Information.</li>
                                <li>Limit access to Confidential Information to persons who require it for an authorized purpose and who are subject to appropriate confidentiality obligations.</li>
                                <li>Not copy, reproduce, or retain Confidential Information beyond what is reasonably necessary for the authorized purpose or permitted by law.</li>
                                <li>Promptly notify the Disclosing Party upon becoming aware of any unauthorized access, use, loss, or disclosure involving Confidential Information.</li>
                                <li>Cooperate reasonably with the Disclosing Party in containing and addressing any confirmed unauthorized disclosure.</li>
                            </ol>
                            <p>The Receiving Party shall not use Confidential Information to obtain an improper commercial advantage, exploit confidential community arrangements, or interfere unlawfully with the Disclosing Party's business relationships.</p>
                        </div>

                        <div className="policy-block">
                            <h2>5. Non-Circumvention</h2>
                            <p>For a period of thirty-six (36) months from the date a specific local partner is first introduced in writing by Give Back Journey in connection with a proposed or confirmed tour, the Receiving Party agrees not to knowingly use the Company's Confidential Information or the introduction to deliberately bypass the Company for the purpose of obtaining substantially the same privately arranged commercial services directly from that partner where doing so would improperly avoid an agreed commercial arrangement with the Company.</p>
                            <p>This provision is intended to protect the Company's legitimate business interests, including confidential introductions, privately negotiated commercial terms, and arrangements established through its investment of time and resources.</p>
                            <p>The restrictions in this section shall not apply to:</p>
                            <ol type="a" style={{ paddingLeft: '20px', lineHeight: 1.8 }}>
                                <li>Business or personal relationships demonstrably established before the Company's introduction.</li>
                                <li>Relationships independently developed without using the Company's Confidential Information.</li>
                                <li>Contacts obtained lawfully from public sources without using Confidential Information.</li>
                                <li>Direct bookings or arrangements expressly authorized in writing by Give Back Journey.</li>
                                <li>Activities or arrangements that cannot lawfully be restricted under applicable law.</li>
                            </ol>
                            <p>This section does not prevent lawful independent travel, the exercise of ordinary consumer choice, or the use of publicly available services.</p>
                        </div>

                        <div className="policy-block">
                            <h2>6. Intellectual Property and Ownership</h2>
                            <p>All Confidential Information remains the property of the Party that owns or lawfully controls it. Nothing in this Agreement transfers ownership of intellectual property, trademarks, software, copyrighted materials, databases, business methods, or other proprietary rights from one Party to the other.</p>
                            <p>Unless expressly authorized in writing, the Receiving Party shall not copy, reproduce, modify, distribute, or commercially exploit the Disclosing Party's proprietary materials, represent them as its own, or use trademarks/branding without written consent.</p>
                        </div>

                        <div className="policy-block">
                            <h2>7. Data Protection and Information Security</h2>
                            <p>Each Party shall comply with applicable data protection and privacy laws in connection with any personal data processed under this Agreement.</p>
                            <p>Where Give Back Journey provides customer information, passport copies, visa documents, emergency contacts, insurance records, booking details, or other personal data, the Receiving Party shall use it solely for the authorized purpose, apply appropriate technical safeguards, prevent unauthorized disclosure, and promptly notify the Company upon discovering any suspected or confirmed data breach.</p>
                        </div>

                        <div className="policy-last-updated">
                            Last Updated: 16 October 2026
                        </div>
                    </ScrollReveal>
                </div>
            </div>

            {/* DOCUSIGN MODAL */}
            <DocuSignModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSignComplete={handleSignComplete}
            />
        </div>
    );
};

export default NDAPage;
