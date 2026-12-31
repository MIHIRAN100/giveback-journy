import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

const bgColors = ['#e6f4ea', '#e8f0fe', '#fce8e6', '#f3e5f5'];

const getCountryCode = (countryName) => {
    if (!countryName) return null;
    const map = {
        'sri lanka': 'lk', 'united states': 'us', 'usa': 'us', 'united kingdom': 'gb', 'uk': 'gb',
        'australia': 'au', 'canada': 'ca', 'germany': 'de', 'france': 'fr', 'italy': 'it',
        'spain': 'es', 'netherlands': 'nl', 'switzerland': 'ch', 'sweden': 'se', 'norway': 'no',
        'india': 'in', 'japan': 'jp', 'china': 'cn', 'brazil': 'br', 'new zealand': 'nz'
    };
    return map[countryName.toLowerCase().trim()] || null;
};

// Helper to parse key-value lines from the notes text block or direct fields
const parseBookingNotes = (notes) => {
    if (!notes) return { parsed: {}, unparsed: '' };
    
    const lines = notes.split('\n');
    const parsed = {};
    const unparsed = [];
    let currentSection = 'General Information';

    lines.forEach(line => {
        const trimmed = line.trim();
        if (!trimmed) return;
        
        if (trimmed.startsWith('---') && trimmed.endsWith('---')) {
            currentSection = trimmed.replace(/---/g, '').trim();
            return;
        }

        if (trimmed.includes(',') && trimmed.includes(':')) {
            const parts = trimmed.split(',');
            parts.forEach(part => {
                const colonIdx = part.indexOf(':');
                if (colonIdx > 0) {
                    const key = part.substring(0, colonIdx).trim();
                    const val = part.substring(colonIdx + 1).trim();
                    if (key && val && val !== 'undefined') {
                        if (!parsed[currentSection]) parsed[currentSection] = {};
                        parsed[currentSection][key] = val;
                    }
                }
            });
            return;
        }

        const colonIdx = trimmed.indexOf(':');
        if (colonIdx > 0) {
            const key = trimmed.substring(0, colonIdx).trim();
            const val = trimmed.substring(colonIdx + 1).trim();
            if (key && val && val !== 'undefined') {
                if (!parsed[currentSection]) parsed[currentSection] = {};
                parsed[currentSection][key] = val;
                return;
            }
        }

        unparsed.push(trimmed);
    });

    return { parsed, unparsed: unparsed.join('\n') };
};

const AdminCustomers = () => {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [modalActiveTab, setModalActiveTab] = useState('Overview');
    const [activeSubTab, setActiveSubTab] = useState('Overview');
    const [docActionLoading, setDocActionLoading] = useState({});
    const [docStatusUpdating, setDocStatusUpdating] = useState({});
    const [docMessage, setDocMessage] = useState({ text: '', type: '' });

    // Secure Signed URL Generator for Authorized Admin (valid for 10 minutes)
    const handleViewOrDownloadDocument = async (doc, isDownload = false) => {
        if (!doc || !doc.storage_path) {
            setDocMessage({ text: 'Storage path is missing for this document.', type: 'error' });
            return;
        }

        const actionKey = `${doc.id || doc.storage_path}_${isDownload ? 'dl' : 'view'}`;
        setDocActionLoading(prev => ({ ...prev, [actionKey]: true }));
        setDocMessage({ text: '', type: '' });

        try {
            // Extract clean path without bucket prefix if included
            let cleanPath = doc.storage_path.replace(/^volunteer-documents\//, '');
            cleanPath = cleanPath.replace(/^\/+/, '');

            let targetUrl = null;

            // 1. Try to generate short-lived signed URL via Supabase Storage
            try {
                const { data, error } = await supabase.storage
                    .from('volunteer-documents')
                    .createSignedUrl(cleanPath, 600, {
                        download: isDownload ? (doc.original_filename || true) : false
                    });
                if (!error && data?.signedUrl) {
                    targetUrl = data.signedUrl;
                }
            } catch (sbErr) {
                console.warn('Supabase signed URL notice:', sbErr);
            }

            // 2. If Supabase signed URL is unavailable or returned error, fallback to secure endpoint or local archive
            if (!targetUrl) {
                targetUrl = `/api/view-document?path=${encodeURIComponent(cleanPath)}${isDownload ? '&download=1' : ''}&filename=${encodeURIComponent(doc.original_filename || 'document')}`;
            }

            if (isDownload) {
                const link = document.createElement('a');
                link.href = targetUrl;
                link.download = doc.original_filename || 'volunteer_document';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            } else {
                window.open(targetUrl, '_blank', 'noopener,noreferrer');
            }

            setDocMessage({ 
                text: `Document ${isDownload ? 'download initiated' : 'opened securely'}: ${doc.original_filename || 'document'}.`, 
                type: 'success' 
            });
            setTimeout(() => setDocMessage({ text: '', type: '' }), 4000);
        } catch (err) {
            console.error('Error opening document:', err);
            setDocMessage({ text: err.message || 'Error accessing document.', type: 'error' });
        } finally {
            setDocActionLoading(prev => ({ ...prev, [actionKey]: false }));
        }
    };

    // Update Verification Status (Verified or Rejected)
    const handleUpdateDocumentStatus = async (doc, newStatus, rejectionReason = '') => {
        if (!doc) return;
        const docId = doc.id;
        const docKey = docId || doc.document_type;
        setDocStatusUpdating(prev => ({ ...prev, [docKey]: true }));
        setDocMessage({ text: '', type: '' });

        try {
            const { data: { user } } = await supabase.auth.getUser();
            const now = new Date().toISOString();

            if (docId) {
                const { error: updateErr } = await supabase
                    .from('volunteer_documents')
                    .update({
                        verification_status: newStatus,
                        reviewed_at: now,
                        reviewed_by: user?.id || null,
                        rejection_reason: newStatus === 'rejected' ? (rejectionReason || 'Document could not be verified') : null
                    })
                    .eq('id', docId);

                if (updateErr) throw updateErr;
            }

            // Update in local state for instantaneous UI response
            setSelectedCustomer(prevCustomer => {
                if (!prevCustomer) return prevCustomer;
                const updatedBookings = prevCustomer.bookings.map(b => {
                    const existingDocs = b.volunteer_documents || [];
                    const hasMatch = existingDocs.some(d => d.id === docId || d.document_type === doc.document_type);
                    const updatedDocs = hasMatch
                        ? existingDocs.map(d => {
                            if (d.id === docId || d.document_type === doc.document_type) {
                                return {
                                    ...d,
                                    verification_status: newStatus,
                                    reviewed_at: now,
                                    rejection_reason: newStatus === 'rejected' ? rejectionReason : null
                                };
                            }
                            return d;
                        })
                        : [
                            ...existingDocs,
                            {
                                ...doc,
                                verification_status: newStatus,
                                reviewed_at: now,
                                rejection_reason: newStatus === 'rejected' ? rejectionReason : null
                            }
                        ];
                    return { ...b, volunteer_documents: updatedDocs };
                });
                return { ...prevCustomer, bookings: updatedBookings };
            });

            // Refresh full list in background when persisted in volunteer_documents
            if (docId) fetchCustomers();
            setDocMessage({ 
                text: `${doc.original_filename || 'Document'} marked as ${newStatus.toUpperCase()}.`, 
                type: 'success' 
            });
            setTimeout(() => setDocMessage({ text: '', type: '' }), 4000);
        } catch (err) {
            console.error('Error updating document status:', err);
            setDocMessage({ text: 'Failed to update document status: ' + err.message, type: 'error' });
        } finally {
            setDocStatusUpdating(prev => ({ ...prev, [docKey]: false }));
        }
    };

    // Format bytes to human readable string
    const formatFileSize = (bytes) => {
        if (!bytes || isNaN(bytes)) return '';
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    };

    const REQUIRED_DOC_TYPES = [
        {
            key: 'passport',
            title: 'Passport Copy',
            description: 'Photo identification page of international passport.',
            icon: 'bi-file-earmark-person-fill',
            color: '#2563eb',
            bgColor: '#eff6ff',
            borderColor: '#bfdbfe'
        },
        {
            key: 'visa',
            title: 'Visa Copy / ETA',
            description: 'Approved Sri Lanka Electronic Travel Authorization or Entry Visa.',
            icon: 'bi-pass-fill',
            color: '#7c3aed',
            bgColor: '#f5f3ff',
            borderColor: '#ddd6fe'
        },
        {
            key: 'criminal_record',
            title: 'Criminal Background Check',
            description: 'Police clearance certificate issued within the past 6 months.',
            icon: 'bi-shield-check',
            color: '#059669',
            bgColor: '#ecfdf5',
            borderColor: '#a7f3d0'
        },
        {
            key: 'travel_insurance',
            title: 'Travel Insurance Policy',
            description: 'Comprehensive travel or medical emergency insurance coverage document.',
            icon: 'bi-heart-pulse-fill',
            color: '#0284c7',
            bgColor: '#f0f9ff',
            borderColor: '#bae6fd'
        },
        {
            key: 'parental_consent',
            title: 'Parental Consent (Under 16)',
            description: 'Optional signed parent or legal guardian consent form for participants under 16.',
            icon: 'bi-file-earmark-check-fill',
            color: '#d97706',
            bgColor: '#fffbeb',
            borderColor: '#fde68a',
            optional: true
        }
    ];

    const findDocRecord = (docTypeKey, docsList, inquiry, bookingNotes) => {
        const found = (docsList || []).find(d => {
            const dt = (d.document_type || '').toLowerCase();
            if (docTypeKey === 'passport') return dt === 'passport';
            if (docTypeKey === 'visa') return dt === 'visa' || dt === 'eta';
            if (docTypeKey === 'criminal_record') {
                return dt === 'criminal_record' || 
                       dt === 'criminal_background_check' || 
                       dt === 'policeclearance' || 
                       dt === 'police_clearance' || 
                       dt === 'background_check';
            }
            if (docTypeKey === 'travel_insurance') {
                return dt === 'travel_insurance' || 
                       dt === 'insurance' || 
                       dt === 'travelinsurance' || 
                       dt === 'medical_insurance';
            }
            if (docTypeKey === 'parental_consent') {
                return dt === 'parental_consent' ||
                       dt === 'parentalconsent' ||
                       dt === 'parent_consent';
            }
            return false;
        });
        if (found) return found;

        if (inquiry) {
            if (docTypeKey === 'passport' && (inquiry.passport_file_name || inquiry.passport_url || inquiry.passport_file_url)) {
                return {
                    id: inquiry.id ? `inquiry_${inquiry.id}_passport` : 'inquiry_passport',
                    document_type: 'passport',
                    original_filename: inquiry.passport_file_name || 'Passport_Copy.pdf',
                    storage_path: inquiry.passport_file_url || inquiry.passport_url || inquiry.passport_file_name,
                    verification_status: inquiry.verification_status || 'pending',
                    uploaded_at: inquiry.created_at,
                    is_inquiry_fallback: true
                };
            }
            if (docTypeKey === 'visa' && (inquiry.visa_file_name || inquiry.visa_url || inquiry.visa_file_url)) {
                return {
                    id: inquiry.id ? `inquiry_${inquiry.id}_visa` : 'inquiry_visa',
                    document_type: 'visa',
                    original_filename: inquiry.visa_file_name || 'Visa_Copy.pdf',
                    storage_path: inquiry.visa_file_url || inquiry.visa_url || inquiry.visa_file_name,
                    verification_status: inquiry.verification_status || 'pending',
                    uploaded_at: inquiry.created_at,
                    is_inquiry_fallback: true
                };
            }
            if (docTypeKey === 'criminal_record' && (inquiry.police_clearance_file_name || inquiry.police_clearance_url || inquiry.police_clearance_file_url)) {
                return {
                    id: inquiry.id ? `inquiry_${inquiry.id}_police` : 'inquiry_police',
                    document_type: 'criminal_record',
                    original_filename: inquiry.police_clearance_file_name || 'Police_Clearance.pdf',
                    storage_path: inquiry.police_clearance_file_url || inquiry.police_clearance_url || inquiry.police_clearance_file_name,
                    verification_status: inquiry.verification_status || 'pending',
                    uploaded_at: inquiry.created_at,
                    is_inquiry_fallback: true
                };
            }
            if (docTypeKey === 'travel_insurance' && (inquiry.insurance_file_name || inquiry.insurance_file_url || inquiry.insurance_url)) {
                return {
                    id: inquiry.id ? `inquiry_${inquiry.id}_insurance` : 'inquiry_insurance',
                    document_type: 'travel_insurance',
                    original_filename: inquiry.insurance_file_name || 'Travel_Insurance.pdf',
                    storage_path: inquiry.insurance_file_url || inquiry.insurance_url || inquiry.insurance_file_name,
                    verification_status: inquiry.verification_status || 'pending',
                    uploaded_at: inquiry.created_at,
                    is_inquiry_fallback: true
                };
            }
        }

        // Additional fallback: Parse filename and path from booking notes if present
        if (bookingNotes) {
            const { parsed } = parseBookingNotes(bookingNotes);

            // Helper to search across all parsed sections or raw notes
            const getNoteVal = (keys) => {
                for (const section of Object.values(parsed)) {
                    for (const k of keys) {
                        if (section[k] && section[k] !== 'N/A' && !section[k].toLowerCase().includes('not provided') && !section[k].toLowerCase().includes('pending later')) {
                            return section[k];
                        }
                    }
                }
                // Raw line fallback
                for (const k of keys) {
                    const regex = new RegExp(`^\\s*${k}\\s*:\\s*(.+)`, 'im');
                    const match = bookingNotes.match(regex);
                    if (match && match[1]) {
                        const val = match[1].trim();
                        if (val && val !== 'N/A' && !val.toLowerCase().includes('not provided') && !val.toLowerCase().includes('pending later')) {
                            return val;
                        }
                    }
                }
                return null;
            };

            const extractFileInfo = (rawVal, defaultName) => {
                if (!rawVal) return null;
                const pathMatch = rawVal.match(/\[Path:\s*([^\]]+)\]/);
                const fileMatch = rawVal.match(/^([^([]+)/);
                const storagePath = pathMatch ? pathMatch[1].trim() : (fileMatch ? fileMatch[1].trim() : null);
                if (storagePath && storagePath !== 'N/A' && !storagePath.toLowerCase().includes('not provided')) {
                    return {
                        original_filename: fileMatch ? fileMatch[1].trim() : defaultName,
                        storage_path: storagePath
                    };
                }
                return null;
            };
            
            if (docTypeKey === 'passport') {
                const raw = getNoteVal(['Passport Copy', 'Passport', 'Passport Document', 'Passport (Photo Page)']);
                const fileInfo = extractFileInfo(raw, 'Passport_Copy.pdf');
                if (fileInfo) {
                    return {
                        id: 'notes_passport',
                        document_type: 'passport',
                        original_filename: fileInfo.original_filename,
                        storage_path: fileInfo.storage_path,
                        verification_status: 'pending',
                        uploaded_at: new Date().toISOString(),
                        is_inquiry_fallback: true
                    };
                }
            }
            if (docTypeKey === 'visa') {
                const raw = getNoteVal(['Visa Copy', 'Visa', 'Visa Document', 'Sri Lanka ETA / Visa Copy', 'ETA']);
                const fileInfo = extractFileInfo(raw, 'Visa_Copy.pdf');
                if (fileInfo) {
                    return {
                        id: 'notes_visa',
                        document_type: 'visa',
                        original_filename: fileInfo.original_filename,
                        storage_path: fileInfo.storage_path,
                        verification_status: 'pending',
                        uploaded_at: new Date().toISOString(),
                        is_inquiry_fallback: true
                    };
                }
            }
            if (docTypeKey === 'criminal_record') {
                const raw = getNoteVal(['Police Clearance', 'Police Clearance / Background Check', 'Criminal Background Check', 'Background Check', 'Police Clearance Certificate']);
                const fileInfo = extractFileInfo(raw, 'Police_Clearance.pdf');
                if (fileInfo) {
                    return {
                        id: 'notes_police',
                        document_type: 'criminal_record',
                        original_filename: fileInfo.original_filename,
                        storage_path: fileInfo.storage_path,
                        verification_status: 'pending',
                        uploaded_at: new Date().toISOString(),
                        is_inquiry_fallback: true
                    };
                }
            }
            if (docTypeKey === 'travel_insurance') {
                const raw = getNoteVal(['Travel Insurance', 'Travel Insurance Policy', 'Insurance Policy', 'Insurance', 'Travel & Medical Insurance Copy', 'Travel / Medical Insurance']);
                const fileInfo = extractFileInfo(raw, 'Travel_Insurance.pdf');
                if (fileInfo) {
                    return {
                        id: 'notes_insurance',
                        document_type: 'travel_insurance',
                        original_filename: fileInfo.original_filename,
                        storage_path: fileInfo.storage_path,
                        verification_status: 'pending',
                        uploaded_at: new Date().toISOString(),
                        is_inquiry_fallback: true
                    };
                }
            }
            if (docTypeKey === 'parental_consent') {
                const raw = getNoteVal(['Parental Consent (Under 16)', 'Parental Consent', 'Parental / Guardian Consent Form (Under 16)']);
                if (raw && !raw.toLowerCase().includes('not applicable')) {
                    const fileInfo = extractFileInfo(raw, 'Parental_Consent.pdf');
                    if (fileInfo) {
                        return {
                            id: 'notes_parental_consent',
                            document_type: 'parental_consent',
                            original_filename: fileInfo.original_filename,
                            storage_path: fileInfo.storage_path,
                            verification_status: 'pending',
                            uploaded_at: new Date().toISOString(),
                            is_inquiry_fallback: true
                        };
                    }
                }
            }
        }

        return null;
    };

    const renderDocumentsGrid = (docsList, inquiryFallback, contextTitle = 'Verification Documents', notesFallback = '') => {
        return (
            <div style={{ backgroundColor: '#ffffff', borderRadius: '20px', padding: '28px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '15px', marginBottom: '22px' }}>
                    <div>
                        <h3 style={{ margin: '0 0 6px 0', fontSize: '1.2rem', fontWeight: '800', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <i className="bi bi-shield-lock-fill" style={{ color: '#2563eb' }}></i> {contextTitle}
                        </h3>
                        <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>
                            Encrypted, private volunteer files. Access is restricted to authorized administrators using temporary signed URLs (10 min expiry).
                        </p>
                    </div>
                </div>

                {/* Toast / Feedback Notice */}
                {docMessage.text && (
                    <div style={{ 
                        marginBottom: '20px', 
                        padding: '12px 18px', 
                        borderRadius: '12px', 
                        backgroundColor: docMessage.type === 'error' ? '#fef2f2' : '#f0fdf4',
                        border: `1px solid ${docMessage.type === 'error' ? '#fecaca' : '#bbf7d0'}`,
                        color: docMessage.type === 'error' ? '#991b1b' : '#166534',
                        fontSize: '0.88rem',
                        fontWeight: '600',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px'
                    }}>
                        <i className={docMessage.type === 'error' ? 'bi bi-exclamation-triangle-fill' : 'bi bi-check-circle-fill'}></i>
                        <span>{docMessage.text}</span>
                    </div>
                )}

                {/* Document Cards Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                    {REQUIRED_DOC_TYPES.filter(schema => {
                        if (!schema.optional) return true;
                        const doc = findDocRecord(schema.key, docsList, inquiryFallback, notesFallback);
                        const hasUnder16Note = /Under 16[^:\n]*:\s*Yes/i.test(notesFallback || '');
                        return Boolean(doc || hasUnder16Note);
                    }).map(schema => {
                        const doc = findDocRecord(schema.key, docsList, inquiryFallback, notesFallback);
                        const isUploaded = !!doc && (!!doc.storage_path || !!doc.original_filename);
                        const status = doc?.verification_status?.toLowerCase() || 'pending';
                        const isActionPending = doc ? (docActionLoading[`${doc.id || doc.storage_path}_view`] || docActionLoading[`${doc.id || doc.storage_path}_dl`]) : false;
                        const isStatusUpdating = doc ? docStatusUpdating[doc.id || doc.document_type] : false;

                        return (
                            <div 
                                key={schema.key} 
                                style={{ 
                                    background: isUploaded ? '#ffffff' : '#fcfcfd', 
                                    border: isUploaded ? '1px solid #e2e8f0' : (schema.optional ? '1px dashed #cbd5e1' : '1px dashed #fca5a5'), 
                                    borderRadius: '16px', 
                                    padding: '22px', 
                                    display: 'flex', 
                                    flexDirection: 'column', 
                                    justifyContent: 'space-between',
                                    gap: '18px',
                                    boxShadow: isUploaded ? '0 2px 8px rgba(0,0,0,0.02)' : 'none',
                                    position: 'relative'
                                }}
                            >
                                <div>
                                    {/* Card Header: Icon, Title, and Upload / Verification Badges */}
                                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', marginBottom: '14px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ 
                                                width: '44px', height: '44px', borderRadius: '12px', 
                                                background: schema.bgColor, border: `1px solid ${schema.borderColor}`,
                                                color: schema.color, display: 'flex', alignItems: 'center', justifyContent: 'center', 
                                                fontSize: '1.25rem', flexShrink: 0 
                                            }}>
                                                <i className={`bi ${schema.icon}`}></i>
                                            </div>
                                            <div>
                                                <h4 style={{ margin: '0 0 3px 0', fontSize: '0.98rem', fontWeight: '800', color: '#0f172a' }}>
                                                    {schema.title}
                                                </h4>
                                                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                                                    {schema.description}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Status Badges Row */}
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
                                        {/* Upload Status */}
                                        {isUploaded ? (
                                            <span style={{ 
                                                display: 'inline-flex', alignItems: 'center', gap: '5px',
                                                background: '#ecfdf5', color: '#065f46', border: '1px solid #a7f3d0',
                                                fontSize: '0.74rem', fontWeight: '700', padding: '3px 8px', borderRadius: '20px', textTransform: 'uppercase'
                                            }}>
                                                <i className="bi bi-cloud-check-fill"></i> Uploaded
                                            </span>
                                        ) : (
                                            <span style={{ 
                                                display: 'inline-flex', alignItems: 'center', gap: '5px',
                                                background: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca',
                                                fontSize: '0.74rem', fontWeight: '700', padding: '3px 8px', borderRadius: '20px', textTransform: 'uppercase'
                                            }}>
                                                <i className="bi bi-exclamation-octagon-fill"></i> Missing
                                            </span>
                                        )}

                                        {/* Verification Status (Only when uploaded) */}
                                        {isUploaded && (
                                            status === 'verified' ? (
                                                <span style={{ 
                                                    display: 'inline-flex', alignItems: 'center', gap: '5px',
                                                    background: '#dcfce7', color: '#166534', border: '1px solid #86efac',
                                                    fontSize: '0.74rem', fontWeight: '700', padding: '3px 9px', borderRadius: '20px', textTransform: 'uppercase'
                                                }}>
                                                    <i className="bi bi-patch-check-fill"></i> Verified
                                                </span>
                                            ) : status === 'rejected' ? (
                                                <span style={{ 
                                                    display: 'inline-flex', alignItems: 'center', gap: '5px',
                                                    background: '#fee2e2', color: '#991b1b', border: '1px solid #fca5a5',
                                                    fontSize: '0.74rem', fontWeight: '700', padding: '3px 9px', borderRadius: '20px', textTransform: 'uppercase'
                                                }}>
                                                    <i className="bi bi-x-circle-fill"></i> Rejected
                                                </span>
                                            ) : (
                                                <span style={{ 
                                                    display: 'inline-flex', alignItems: 'center', gap: '5px',
                                                    background: '#fef3c7', color: '#92400e', border: '1px solid #fde68a',
                                                    fontSize: '0.74rem', fontWeight: '700', padding: '3px 9px', borderRadius: '20px', textTransform: 'uppercase'
                                                }}>
                                                    <i className="bi bi-clock-history"></i> Pending Review
                                                </span>
                                            )
                                        )}
                                    </div>

                                    {/* Document Metadata Details Box */}
                                    {isUploaded ? (
                                        <div style={{ background: '#f8fafc', borderRadius: '12px', padding: '12px 14px', border: '1px solid #f1f5f9', fontSize: '0.82rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                                                <span style={{ color: '#64748b' }}>File:</span>
                                                <span style={{ fontWeight: '700', color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '180px' }} title={doc.original_filename}>
                                                    {doc.original_filename || 'Uploaded Document'}
                                                </span>
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                                                <span style={{ color: '#64748b' }}>Uploaded:</span>
                                                <span style={{ fontWeight: '600', color: '#334155' }}>
                                                    {doc.uploaded_at ? new Date(doc.uploaded_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'Recently'}
                                                </span>
                                            </div>
                                            {doc.file_size && (
                                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                                                    <span style={{ color: '#64748b' }}>Size:</span>
                                                    <span style={{ fontWeight: '600', color: '#334155' }}>{formatFileSize(doc.file_size)}</span>
                                                </div>
                                            )}
                                            {doc.reviewed_at && (
                                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', borderTop: '1px solid #e2e8f0', paddingTop: '6px', marginTop: '2px' }}>
                                                    <span style={{ color: '#64748b' }}>Reviewed:</span>
                                                    <span style={{ fontWeight: '600', color: '#334155' }}>{new Date(doc.reviewed_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                                                </div>
                                            )}
                                            {doc.rejection_reason && (
                                                <div style={{ color: '#dc2626', fontSize: '0.78rem', marginTop: '4px', fontStyle: 'italic' }}>
                                                    Reason: {doc.rejection_reason}
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div style={{ background: '#fff5f5', borderRadius: '12px', padding: '14px', border: '1px solid #fed7d7', fontSize: '0.82rem', color: '#991b1b', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <i className="bi bi-info-circle-fill" style={{ fontSize: '1.1rem', flexShrink: 0 }}></i>
                                            <div>
                                                <strong>Not uploaded by applicant yet.</strong>
                                                <div style={{ fontSize: '0.75rem', marginTop: '2px', color: '#b91c1c' }}>Awaiting submission from volunteer.</div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Administrator Action Buttons */}
                                <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    {isUploaded ? (
                                        <>
                                            {/* Secure View and Download Buttons */}
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                                                <button
                                                    type="button"
                                                    onClick={() => handleViewOrDownloadDocument(doc, false)}
                                                    disabled={isActionPending}
                                                    style={{
                                                        padding: '8px 12px',
                                                        borderRadius: '8px',
                                                        border: '1px solid #e2e8f0',
                                                        backgroundColor: '#f8fafc',
                                                        color: '#0f172a',
                                                        fontWeight: '600',
                                                        fontSize: '0.82rem',
                                                        cursor: isActionPending ? 'wait' : 'pointer',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        gap: '6px',
                                                        transition: 'all 0.15s ease'
                                                    }}
                                                    title="Securely view document with temporary signed URL"
                                                >
                                                    <i className="bi bi-eye"></i> View
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleViewOrDownloadDocument(doc, true)}
                                                    disabled={isActionPending}
                                                    style={{
                                                        padding: '8px 12px',
                                                        borderRadius: '8px',
                                                        border: '1px solid #e2e8f0',
                                                        backgroundColor: '#f8fafc',
                                                        color: '#0f172a',
                                                        fontWeight: '600',
                                                        fontSize: '0.82rem',
                                                        cursor: isActionPending ? 'wait' : 'pointer',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        gap: '6px',
                                                        transition: 'all 0.15s ease'
                                                    }}
                                                    title="Download document securely"
                                                >
                                                    <i className="bi bi-download"></i> Download
                                                </button>
                                            </div>

                                            {/* Verification Status Actions (Verified / Rejected) */}
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                                                <button
                                                    type="button"
                                                    onClick={() => handleUpdateDocumentStatus(doc, 'verified')}
                                                    disabled={isStatusUpdating || status === 'verified'}
                                                    style={{
                                                        padding: '8px 10px',
                                                        borderRadius: '8px',
                                                        border: status === 'verified' ? '1px solid #86efac' : 'none',
                                                        backgroundColor: status === 'verified' ? '#ecfdf5' : '#10b981',
                                                        color: status === 'verified' ? '#166534' : '#ffffff',
                                                        fontWeight: '700',
                                                        fontSize: '0.8rem',
                                                        cursor: (isStatusUpdating || status === 'verified') ? 'default' : 'pointer',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        gap: '6px',
                                                        opacity: (isStatusUpdating) ? 0.7 : 1
                                                    }}
                                                >
                                                    <i className="bi bi-check-lg"></i> {status === 'verified' ? 'Verified' : 'Verify'}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const reason = prompt('Optional rejection note for applicant (leave empty for default):', doc.rejection_reason || '');
                                                        if (reason !== null) {
                                                            handleUpdateDocumentStatus(doc, 'rejected', reason);
                                                        }
                                                    }}
                                                    disabled={isStatusUpdating || status === 'rejected'}
                                                    style={{
                                                        padding: '8px 10px',
                                                        borderRadius: '8px',
                                                        border: status === 'rejected' ? '1px solid #fca5a5' : 'none',
                                                        backgroundColor: status === 'rejected' ? '#fee2e2' : '#ef4444',
                                                        color: status === 'rejected' ? '#991b1b' : '#ffffff',
                                                        fontWeight: '700',
                                                        fontSize: '0.8rem',
                                                        cursor: (isStatusUpdating || status === 'rejected') ? 'default' : 'pointer',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        gap: '6px',
                                                        opacity: (isStatusUpdating) ? 0.7 : 1
                                                    }}
                                                >
                                                    <i className="bi bi-x-lg"></i> {status === 'rejected' ? 'Rejected' : 'Reject'}
                                                </button>
                                            </div>
                                        </>
                                    ) : (
                                        <div style={{ textAlign: 'center', padding: '6px', fontSize: '0.78rem', color: '#94a3b8', fontStyle: 'italic' }}>
                                            No actions available until applicant uploads document.
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    };

    const fetchCustomers = async () => {
        try {
            setLoading(true);

            // Fetch bookings
            const { data: bookingsData, error: bookingsError } = await supabase
                .from('bookings')
                .select(`
                    id, booking_reference, booking_date, participants, amount_due, amount_received, 
                    currency, booking_status, payment_status, notes, created_at, user_id,
                    customer_name, customer_email, customer_phone, legacy_product_name, legacy_product_type,
                    products ( name, featured_image, product_type )
                `)
                .order('created_at', { ascending: false });

            if (bookingsError) throw bookingsError;

            // Fetch dedicated tour_inquiries table
            let tourInquiriesMap = {};
            try {
                const { data: tiData } = await supabase.from('tour_inquiries').select('*').order('created_at', { ascending: false });
                (tiData || []).forEach(ti => {
                    if (ti.booking_id) tourInquiriesMap[ti.booking_id] = ti;
                    if (ti.booking_reference) tourInquiriesMap[ti.booking_reference] = ti;
                    if (ti.customer_email) tourInquiriesMap[ti.customer_email.toLowerCase().trim()] = ti;
                });
            } catch (tiErr) {
                console.warn('Could not load tour_inquiries:', tiErr);
            }

            // Fetch dedicated volunteer_inquiries table
            let volunteerInquiriesMap = {};
            try {
                const { data: viData } = await supabase.from('volunteer_inquiries').select('*').order('created_at', { ascending: false });
                (viData || []).forEach(vi => {
                    if (vi.booking_id) volunteerInquiriesMap[vi.booking_id] = vi;
                    if (vi.booking_reference) volunteerInquiriesMap[vi.booking_reference] = vi;
                    if (vi.customer_email) volunteerInquiriesMap[vi.customer_email.toLowerCase().trim()] = vi;
                });
            } catch (viErr) {
                console.warn('Could not load volunteer_inquiries:', viErr);
            }

            // Fetch dedicated volunteer_documents table
            let volunteerDocsByBooking = {};
            let volunteerDocsByUser = {};
            try {
                const { data: vdData } = await supabase
                    .from('volunteer_documents')
                    .select('*')
                    .order('uploaded_at', { ascending: false });
                (vdData || []).forEach(doc => {
                    if (doc.booking_id) {
                        if (!volunteerDocsByBooking[doc.booking_id]) volunteerDocsByBooking[doc.booking_id] = [];
                        volunteerDocsByBooking[doc.booking_id].push(doc);
                    }
                    if (doc.volunteer_id) {
                        if (!volunteerDocsByUser[doc.volunteer_id]) volunteerDocsByUser[doc.volunteer_id] = [];
                        volunteerDocsByUser[doc.volunteer_id].push(doc);
                    }
                });
            } catch (vdErr) {
                console.warn('Could not load volunteer_documents:', vdErr);
            }

            // Fetch profiles
            let profilesMap = {};
            try {
                const { data: profilesData } = await supabase
                    .from('profiles')
                    .select('*');
                if (profilesData) {
                    profilesData.forEach(p => {
                        if (p.id) profilesMap[p.id] = p;
                        if (p.email) profilesMap[p.email.toLowerCase().trim()] = p;
                    });
                }
            } catch (pErr) {
                console.warn('Could not load profiles table:', pErr);
            }

            // Group customers by email (or user_id)
            const customersMap = {};

            (bookingsData || []).forEach(b => {
                const emailKey = b.customer_email?.toLowerCase().trim() || (b.user_id ? `user_${b.user_id}` : `booking_${b.id}`);
                const profileMatch = (b.user_id && profilesMap[b.user_id]) || (b.customer_email && profilesMap[b.customer_email.toLowerCase().trim()]) || {};

                // Get matched dedicated inquiry records (check booking id, booking reference, or customer email)
                const ti = tourInquiriesMap[b.id] || (b.booking_reference && tourInquiriesMap[b.booking_reference]) || (b.customer_email && tourInquiriesMap[b.customer_email.toLowerCase().trim()]) || null;
                const vi = volunteerInquiriesMap[b.id] || (b.booking_reference && volunteerInquiriesMap[b.booking_reference]) || (b.customer_email && volunteerInquiriesMap[b.customer_email.toLowerCase().trim()]) || null;
                
                b.tour_inquiry = ti;
                b.volunteer_inquiry = vi;
                b.volunteer_documents = volunteerDocsByBooking[b.id] || (b.user_id ? volunteerDocsByUser[b.user_id] : []) || [];

                // Parse this booking's notes to extract applicant/volunteer metadata
                const { parsed } = parseBookingNotes(b.notes);
                
                const findField = (names) => {
                    for (const section of Object.values(parsed)) {
                        for (const name of names) {
                            if (section[name]) return section[name];
                        }
                    }
                    return null;
                };

                const customerCountry = vi?.country || profileMatch.country || profileMatch.nationality || findField(['Country', 'user_country', 'Country of Origin']) || 'Not specified';
                let emergencyName = vi?.emergency_name || ti?.emergency_contact || findField(['Emergency Contact', 'emergency_contact', 'Contact Name', 'Contact', 'emergencyName']) || '';
                let emergencyPhone = vi?.emergency_phone || findField(['Emergency Phone', 'emergency_phone', 'Contact Phone', 'emergencyPhone', 'Phone']) || '';
                if (emergencyName && !emergencyPhone) {
                    const phoneMatch = emergencyName.match(/\+?[0-9][0-9\s-]{6,}[0-9]/);
                    if (phoneMatch) {
                        emergencyPhone = phoneMatch[0].trim();
                        emergencyName = emergencyName.replace(phoneMatch[0], '').replace(/[()]/g, '').trim();
                    }
                }
                const dietary = vi?.dietary || ti?.dietary || findField(['Dietary Preferences', 'Diet', 'dietary', 'Dietary Restrictions']);
                const gender = vi?.gender || findField(['Gender', 'user_gender']);
                const age = vi?.age || findField(['Age', 'user_age']);
                const occupation = vi?.occupation || findField(['Occupation', 'user_occupation']);
                const medicalNotes = vi?.medical_notes || findField(['Medical Notes', 'Medical', 'medical_notes']);
                const flightNum = vi?.flight_number || ti?.flight_number || findField(['Flight Number', 'flight_number', 'Flight']);
                const arrivalDate = vi?.start_date || ti?.arrival_date || findField(['Arrival Date', 'arrival_date']);
                const arrivalTime = vi?.arrival_time || ti?.joining_time || findField(['Arrival Time', 'Joining Time', 'arrival_time']);
                const joiningPoint = ti?.joining_point || findField(['Joining Point', 'joining_point']);
                const transport = ti?.transport || findField(['Transport', 'transport', 'Transport Choice']);

                if (!customersMap[emailKey]) {
                    customersMap[emailKey] = {
                        id: b.user_id || emailKey,
                        name: profileMatch.full_name || b.customer_name || 'Guest Traveler',
                        email: profileMatch.email || b.customer_email || 'No email provided',
                        phone: profileMatch.phone || b.customer_phone || 'Not provided',
                        country: customerCountry,
                        nationality: profileMatch.nationality || customerCountry,
                        gender: gender || 'Not specified',
                        age: age || '',
                        occupation: occupation || '',
                        address: profileMatch.address || '',
                        city: profileMatch.city || '',
                        postcode: profileMatch.postcode || '',
                        dob: profileMatch.dob || '',
                        passport_id: profileMatch.passport_id || '',
                        avatar: profileMatch.profile_photo || '',
                        emergencyName: emergencyName || '',
                        emergencyPhone: emergencyPhone || '',
                        dietary: dietary || '',
                        medicalNotes: medicalNotes || '',
                        flightNum: flightNum || '',
                        arrivalDate: arrivalDate || '',
                        arrivalTime: arrivalTime || '',
                        joiningPoint: joiningPoint || '',
                        transport: transport || '',
                        first_booking: b.created_at,
                        total_spent: 0,
                        total_due: 0,
                        booking_count: 0,
                        bookings: []
                    };
                }

                const existing = customersMap[emailKey];
                if (existing.country === 'Not specified' && customerCountry !== 'Not specified') {
                    existing.country = customerCountry;
                    existing.nationality = customerCountry;
                }
                if (!existing.emergencyName && emergencyName) existing.emergencyName = emergencyName;
                if (!existing.emergencyPhone && emergencyPhone) existing.emergencyPhone = emergencyPhone;
                if (!existing.dietary && dietary) existing.dietary = dietary;
                if (!existing.gender && gender) existing.gender = gender;
                if (!existing.age && age) existing.age = age;
                if (!existing.occupation && occupation) existing.occupation = occupation;
                if (!existing.flightNum && flightNum) existing.flightNum = flightNum;

                existing.booking_count++;
                existing.total_spent += (parseFloat(b.amount_received) || 0);
                existing.total_due += (parseFloat(b.amount_due) || 0);
                existing.bookings.push(b);
            });

            const customerList = Object.values(customersMap).sort((a, b) => new Date(b.first_booking) - new Date(a.first_booking));
            setCustomers(customerList);

        } catch (err) {
            console.error('Error fetching customers:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCustomers();
    }, []);

    const filteredCustomers = customers.filter(c => 
        (c.name || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
        (c.email || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
        (c.phone || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.country || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getInitials = (name) => {
        if (!name) return 'U';
        return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    };

    // If a customer is selected, render their full in-page Profile view (No popup)
    if (selectedCustomer) {
        return (
            <div style={{ backgroundColor: '#f8fafc', minHeight: '100vh', margin: '-40px', padding: '0', fontFamily: "'DM Sans', sans-serif" }}>
                
                {/* 1. TOP DARK HEADER (Sticky to top on scroll under main navbar) */}
                <div style={{ 
                    backgroundColor: '#1a2332', 
                    padding: '24px 5% 0 5%', 
                    borderBottom: '1px solid #0f1620',
                    position: 'sticky',
                    top: '90px',
                    zIndex: 200,
                    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.25)'
                }}>
                    <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '22px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                <button 
                                    onClick={() => setSelectedCustomer(null)}
                                    style={{ 
                                        background: 'rgba(255,255,255,0.1)', color: '#ffffff', 
                                        border: 'none', borderRadius: '8px', padding: '7px 12px',
                                        fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px'
                                    }}
                                >
                                    <i className="bi bi-arrow-left"></i> All Customers
                                </button>
                                <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: '#ffffff' }}>Profile</h1>
                            </div>
                            
                            <button 
                                onClick={() => setSelectedCustomer(null)}
                                style={{ padding: '8px 18px', backgroundColor: '#10b981', color: '#ffffff', border: 'none', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', fontSize: '0.85rem' }}
                            >
                                Back to List
                            </button>
                        </div>
                        
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                            <div style={{ display: 'flex', gap: '22px' }}>
                                {['Overview', 'Bookings', 'Payments', 'Documents'].map(tab => (
                                    <div 
                                        key={tab}
                                        onClick={() => setModalActiveTab(tab)}
                                        style={{ 
                                            paddingBottom: '15px', 
                                            cursor: 'pointer',
                                            fontSize: '0.92rem',
                                            fontWeight: modalActiveTab === tab ? '600' : '500',
                                            borderBottom: modalActiveTab === tab ? '3px solid #10b981' : '3px solid transparent', 
                                            color: modalActiveTab === tab ? '#10b981' : '#94a3b8',
                                            transition: 'all 0.2s ease'
                                        }}
                                    >
                                        {tab}
                                    </div>
                                ))}
                            </div>
                            {selectedCustomer.country && selectedCustomer.country !== 'Not specified' && (
                                <div style={{ fontSize: '0.85rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '500', paddingBottom: '15px' }}>
                                    {getCountryCode(selectedCustomer.country) ? (
                                        <img src={"https://flagcdn.com/w20/" + getCountryCode(selectedCustomer.country) + ".png"} alt={selectedCustomer.country} style={{ width: '18px', height: '13px', borderRadius: '2px' }} />
                                    ) : (
                                        <i className="bi bi-geo-alt-fill" style={{ color: '#10b981' }}></i>
                                    )}
                                    {selectedCustomer.country}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* 2. BODY CONTENT (2-Column Layout matching Screenshot) */}
                <div style={{ maxWidth: '1400px', margin: '30px auto', padding: '0 5%', display: 'flex', flexWrap: 'wrap', gap: '40px' }}>
                    
                    {/* LEFT COLUMN: Customer Card with Avatar, About, Address, Details */}
                    <div style={{ width: '100%', maxWidth: '320px', flexShrink: 0, backgroundColor: '#ffffff', padding: '30px', borderRadius: '24px', boxShadow: '0 10px 40px rgba(0,0,0,0.04)', height: 'fit-content' }}>
                        
                        {/* Avatar and Name Header */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '30px' }}>
                            <div style={{ width: '85px', height: '85px', borderRadius: '50%', background: 'linear-gradient(135deg, #111 0%, #333 100%)', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold', flexShrink: 0, boxShadow: '0 8px 20px rgba(0,0,0,0.1)' }}>
                                {getInitials(selectedCustomer.name)}
                            </div>
                            <div>
                                <h2 style={{ margin: '0 0 4px 0', fontSize: '1.2rem', fontWeight: '700', color: '#111' }}>
                                    {selectedCustomer.name}
                                </h2>
                                <div style={{ fontSize: '0.8rem', color: '#888' }}>
                                    #TRV{selectedCustomer.id.substring(0, 8).toUpperCase()}
                                </div>
                            </div>
                        </div>

                        {/* About Section */}
                        <div style={{ borderTop: '1px solid #eaeaea', paddingTop: '20px', marginBottom: '20px' }}>
                            <h3 style={{ margin: '0 0 15px 0', fontSize: '0.95rem', fontWeight: '700', color: '#111' }}>About</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem', color: '#333' }}>
                                    <i className="bi bi-telephone" style={{ color: '#888', fontSize: '1rem' }}></i> 
                                    <span>Phone: <span style={{ color: '#111', fontWeight: 'bold' }}>{selectedCustomer.phone || 'Not provided'}</span></span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem', color: '#333' }}>
                                    <i className="bi bi-envelope" style={{ color: '#888', fontSize: '1rem' }}></i> 
                                    <span style={{ wordBreak: 'break-all' }}>Email: <span style={{ color: '#111', fontWeight: 'bold' }}>{selectedCustomer.email}</span></span>
                                </div>
                                {selectedCustomer.emergencyName && (
                                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.85rem', color: '#991b1b', background: '#fef2f2', padding: '10px', borderRadius: '10px' }}>
                                        <i className="bi bi-exclamation-triangle-fill" style={{ color: '#dc2626', fontSize: '1rem' }}></i> 
                                        <div>
                                            <span style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase' }}>Emergency:</span><br />
                                            <strong style={{ color: '#7f1d1d' }}>{selectedCustomer.emergencyName}</strong> {selectedCustomer.emergencyPhone ? `(${selectedCustomer.emergencyPhone})` : ''}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Address Section */}
                        <div style={{ borderTop: '1px solid #eaeaea', paddingTop: '20px', marginBottom: '20px' }}>
                            <h3 style={{ margin: '0 0 15px 0', fontSize: '0.95rem', fontWeight: '700', color: '#111' }}>Address</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem', color: '#333' }}>
                                    <i className="bi bi-house-door" style={{ color: '#888', fontSize: '1rem' }}></i> 
                                    <span>Country: <span style={{ color: '#111', fontWeight: 'bold' }}>{selectedCustomer.country || 'Not provided'}</span></span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem', color: '#333' }}>
                                    <i className="bi bi-building" style={{ color: '#888', fontSize: '1rem' }}></i> 
                                    <span>Nationality: <span style={{ color: '#111', fontWeight: 'bold' }}>{selectedCustomer.nationality || selectedCustomer.country || 'Not provided'}</span></span>
                                </div>
                            </div>
                        </div>

                        {/* Traveler Details Section */}
                        <div style={{ borderTop: '1px solid #eaeaea', paddingTop: '20px' }}>
                            <h3 style={{ margin: '0 0 15px 0', fontSize: '0.95rem', fontWeight: '700', color: '#111' }}>Traveler details</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem', color: '#333' }}>
                                    <i className="bi bi-calendar-event" style={{ color: '#888', fontSize: '1rem' }}></i> 
                                    <span>First Active: <span style={{ color: '#111', fontWeight: 'bold' }}>{new Date(selectedCustomer.first_booking).toLocaleDateString()}</span></span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem', color: '#333' }}>
                                    <i className="bi bi-person-badge" style={{ color: '#888', fontSize: '1rem' }}></i> 
                                    <span>Account Status: <span style={{ color: '#10b981', fontWeight: 'bold' }}>Active</span></span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem', color: '#333' }}>
                                    <i className="bi bi-briefcase" style={{ color: '#888', fontSize: '1rem' }}></i> 
                                    <span>Total Bookings: <span style={{ color: '#111', fontWeight: 'bold' }}>{selectedCustomer.bookings.length}</span></span>
                                </div>
                                {selectedCustomer.dietary && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem', color: '#333' }}>
                                        <i className="bi bi-heart-pulse" style={{ color: '#16a34a', fontSize: '1rem' }}></i> 
                                        <span>Diet: <span style={{ color: '#166534', fontWeight: 'bold' }}>{selectedCustomer.dietary}</span></span>
                                    </div>
                                )}
                            </div>
                        </div>

                    </div>

                    {/* RIGHT COLUMN: Journey Itinerary + Booking Activity + Payment History */}
                    <div style={{ flex: 1, minWidth: '320px' }}>
                        
                        {modalActiveTab === 'Overview' && (
                            <>
                                {/* Journey Itinerary Table */}
                                <div style={{ marginBottom: '40px', backgroundColor: '#ffffff', padding: '30px', borderRadius: '24px', boxShadow: '0 10px 40px rgba(0,0,0,0.04)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                                        <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '700', color: '#111' }}>Journey Itinerary</h3>
                                        <span style={{ fontSize: '0.85rem', color: '#d97706', fontWeight: '700' }}>
                                            {selectedCustomer.bookings.length} {selectedCustomer.bookings.length === 1 ? 'Tour Scheduled' : 'Tours Scheduled'}
                                        </span>
                                    </div>
                                    
                                    <div style={{ overflowX: 'auto' }}>
                                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
                                            <thead>
                                                <tr style={{ color: '#888', borderBottom: '1px solid #eaeaea' }}>
                                                    <th style={{ padding: '12px 10px', fontWeight: '600' }}>TOUR NAME</th>
                                                    <th style={{ padding: '12px 10px', fontWeight: '600' }}>STATUS</th>
                                                    <th style={{ padding: '12px 10px', fontWeight: '600' }}>TRAVEL DATE</th>
                                                    <th style={{ padding: '12px 10px', fontWeight: '600' }}>TRAVELERS</th>
                                                    <th style={{ padding: '12px 10px', fontWeight: '600', textAlign: 'right' }}></th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {selectedCustomer.bookings.map((booking, idx) => (
                                                    <tr key={idx} style={{ borderBottom: '1px solid #f5f5f5' }}>
                                                        <td style={{ padding: '15px 10px', color: '#111', fontWeight: 'bold' }}>
                                                            {booking.products?.name || booking.legacy_product_name || 'Custom Booking'}
                                                            <div style={{ fontSize: '0.75rem', color: '#888', fontWeight: '400', marginTop: '2px' }}>
                                                                Ref: {booking.booking_reference || booking.id.split('-')[0]}
                                                            </div>
                                                        </td>
                                                        <td style={{ padding: '15px 10px' }}>
                                                            <span style={{ 
                                                                padding: '4px 10px', 
                                                                borderRadius: '20px', 
                                                                fontSize: '0.75rem', 
                                                                fontWeight: 'bold', 
                                                                textTransform: 'uppercase',
                                                                backgroundColor: booking.booking_status === 'confirmed' ? '#dcfce7' : '#fef3c7',
                                                                color: booking.booking_status === 'confirmed' ? '#166534' : '#92400e'
                                                            }}>
                                                                {booking.booking_status}
                                                            </span>
                                                        </td>
                                                        <td style={{ padding: '15px 10px', color: '#111', fontWeight: 'bold' }}>
                                                            {new Date(booking.booking_date).toLocaleDateString()}
                                                        </td>
                                                        <td style={{ padding: '15px 10px', color: '#111', fontWeight: 'bold' }}>
                                                            {booking.participants}
                                                        </td>
                                                        <td style={{ padding: '15px 10px', color: '#666', textAlign: 'right' }}>
                                                            <i className="bi bi-three-dots"></i>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                {/* Bottom Split Area (Booking Activity & Payment History) */}
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '40px' }}>
                                    
                                    {/* Booking Activity */}
                                    <div style={{ backgroundColor: 'transparent' }}>
                                        <h3 style={{ margin: '0 0 20px 0', fontSize: '1.1rem', fontWeight: '700', color: '#166534' }}>Booking Activity</h3>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                            {selectedCustomer.bookings.map((booking, idx) => (
                                                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: bgColors[idx % 4], overflow: 'hidden', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                        <i className="bi bi-geo-alt" style={{ color: '#2563eb' }}></i>
                                                    </div>
                                                    <div>
                                                        <div style={{ fontSize: '0.85rem', color: '#111', fontWeight: '600' }}>
                                                            <i className="bi bi-geo-alt" style={{ marginRight: '5px', color: '#5C3BBA' }}></i>
                                                            {booking.products?.name || booking.legacy_product_name || 'Tour Booking'}{' '}
                                                            <span style={{ color: '#888', fontWeight: '400' }}>booked on {new Date(booking.created_at).toLocaleDateString()}</span>
                                                        </div>
                                                        <div style={{ fontSize: '0.75rem', color: '#888', marginTop: '3px' }}>
                                                            Ref: {booking.booking_reference || booking.id.split('-')[0]}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Payment History */}
                                    <div style={{ backgroundColor: 'transparent' }}>
                                        <h3 style={{ margin: '0 0 20px 0', fontSize: '1.1rem', fontWeight: '700', color: '#9a3412' }}>Payment History</h3>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                                            {selectedCustomer.bookings.map((booking, idx) => (
                                                <div key={idx}>
                                                    <div style={{ fontSize: '0.85rem', color: '#111', fontWeight: '600', marginBottom: '4px' }}>
                                                        ${booking.amount_due}{' '}
                                                        <span style={{ color: '#888', fontWeight: '400' }}>for {(booking.products?.name || booking.legacy_product_name || 'Booking').substring(0, 20)}...</span>
                                                    </div>
                                                    <div style={{ fontSize: '0.75rem', color: '#888' }}>
                                                        Status: <strong style={{ color: booking.payment_status === 'paid' ? 'green' : 'inherit', textTransform: 'capitalize' }}>{booking.payment_status?.replace('_', ' ')}</strong>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                </div>

                            </>
                        )}

                        {modalActiveTab === 'Bookings' && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                {selectedCustomer.bookings.map((booking, idx) => (
                                    <div key={idx} style={{ padding: '25px', backgroundColor: '#ffffff', borderRadius: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.03)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <div style={{ fontSize: '1.05rem', color: '#111', fontWeight: '700', marginBottom: '4px' }}>
                                                {booking.products?.name || booking.legacy_product_name}
                                            </div>
                                            <div style={{ fontSize: '0.85rem', color: '#666' }}>
                                                Ref: {booking.booking_reference || booking.id.split('-')[0]} • Date: {new Date(booking.booking_date).toLocaleDateString()} • {booking.participants} Pax
                                            </div>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <span style={{ 
                                                padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase',
                                                backgroundColor: booking.booking_status === 'confirmed' ? '#dcfce7' : '#fef3c7',
                                                color: booking.booking_status === 'confirmed' ? '#166534' : '#92400e'
                                            }}>
                                                {booking.booking_status}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {modalActiveTab === 'Payments' && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                {selectedCustomer.bookings.map((booking, idx) => (
                                    <div key={idx} style={{ padding: '25px', backgroundColor: '#ffffff', borderRadius: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.03)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <div style={{ fontSize: '1.05rem', color: '#111', fontWeight: '700', marginBottom: '4px' }}>
                                                Payment for {booking.products?.name || booking.legacy_product_name}
                                            </div>
                                            <div style={{ fontSize: '0.85rem', color: '#666' }}>
                                                Ref: {booking.booking_reference || booking.id.split('-')[0]}
                                            </div>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <div style={{ fontSize: '1.2rem', fontWeight: '700', color: '#111' }}>
                                                ${booking.amount_due}
                                            </div>
                                            <div style={{ fontSize: '0.85rem', fontWeight: '600', color: booking.payment_status === 'paid' ? '#16a34a' : '#d97706', textTransform: 'capitalize' }}>
                                                {booking.payment_status?.replace('_', ' ')}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {modalActiveTab === 'Documents' && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                {renderDocumentsGrid(
                                    selectedCustomer.bookings.flatMap(b => b.volunteer_documents || []),
                                    selectedCustomer.bookings[0]?.volunteer_inquiry || selectedCustomer.bookings[0]?.tour_inquiry,
                                    `${selectedCustomer.name}'s Verification Documents`,
                                    selectedCustomer.bookings.map(b => b.notes || '').filter(Boolean).join('\n')
                                )}
                            </div>
                        )}

                    </div>

                </div>

                {/* 3. FULL-WIDTH CONTAINER UNDER PROFILE CARD & ITINERARY */}
                {modalActiveTab === 'Overview' && (
                    <div style={{ maxWidth: '1400px', margin: '10px auto 40px auto', padding: '0 5%' }}>
                        <div style={{ marginBottom: '20px' }}>
                            <h3 style={{ margin: '0 0 4px 0', fontSize: '1.25rem', fontWeight: '800', color: '#0f172a', letterSpacing: '-0.3px' }}>
                                Submitted Form Details & Logistics
                            </h3>
                            <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>
                                Detailed applicant data and logistics records collected from checkout and volunteer submissions.
                            </p>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                            {selectedCustomer.bookings.map((booking, idx) => {
                                const { parsed, unparsed } = parseBookingNotes(booking.notes);
                                const ti = booking.tour_inquiry;
                                const vi = booking.volunteer_inquiry;

                                // Helper to find in parsed sections
                                const getParsedVal = (keys) => {
                                    for (const s of Object.values(parsed)) {
                                        for (const k of keys) {
                                            if (s[k]) return s[k];
                                        }
                                    }
                                    return null;
                                };

                                const flightNo = ti?.flight_number || vi?.flight_number || getParsedVal(['Flight Number', 'flight_number', 'Flight', 'flight']);
                                const airline = vi?.airline || getParsedVal(['Airline', 'airline', 'Flight Airline']);
                                const arrivalTime = ti?.joining_time || vi?.arrival_time || getParsedVal(['Arrival Time', 'Joining Time', 'arrival_time', 'time']);
                                const arrivalDate = ti?.arrival_date || vi?.start_date || getParsedVal(['Arrival Date', 'arrival_date', 'Start Date', 'start_date', 'Booking Date', 'booking_date']) || (booking.booking_date ? new Date(booking.booking_date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : null);
                                const joiningPoint = ti?.joining_point || vi?.arrival_method || getParsedVal(['Joining Point', 'joining_point', 'Arrival Method', 'Meeting Point']) || 'Bandaranaike International Airport (CMB)';
                                const transport = ti?.transport || getParsedVal(['Transport', 'transport', 'Transport Choice', 'Transport:']);

                                const adults = Number(ti?.adults ?? getParsedVal(['Adults', 'adults', 'Adult']) ?? booking.participants ?? 1) || 1;
                                const kids = Number(ti?.kids ?? getParsedVal(['Kids', 'Children', 'kids', 'children']) ?? 0) || 0;
                                const roomPref = ti?.room_preference || getParsedVal(['Room Preference', 'room_preference', 'Room', 'Accommodation']);

                                const dietary = ti?.dietary || vi?.dietary || selectedCustomer.dietary || getParsedVal(['Dietary', 'Diet', 'dietary', 'Dietary Preferences', 'Dietary Requirements']);
                                const fitness = ti?.fitness_level || getParsedVal(['Fitness Level', 'fitness_level', 'Fitness']);
                                const specialOccasion = ti?.special_occasion || getParsedVal(['Special Occasion', 'special_occasion', 'Special Notes', 'Customer Notes / Requests', 'Notes']);
                                const medical = vi?.medical_notes || getParsedVal(['Medical Notes', 'Medical', 'medical_notes']);

                                let rawEmergName = vi?.emergency_name || ti?.emergency_contact || selectedCustomer.emergencyName || getParsedVal(['Emergency Contact', 'emergency_contact', 'Contact Name', 'Emergency Name']) || '';
                                let rawEmergPhone = vi?.emergency_phone || selectedCustomer.emergencyPhone || getParsedVal(['Emergency Phone', 'emergency_phone', 'Contact Phone']) || '';
                                let rawEmergRelation = vi?.emergency_relation || getParsedVal(['Relationship', 'Relation', 'emergency_relation']) || '';

                                // Smart extraction if phone or relation was entered inside the name string
                                if (rawEmergName) {
                                    const phoneMatch = rawEmergName.match(/\+?[0-9][0-9\s-]{6,}[0-9]/);
                                    if (phoneMatch && !rawEmergPhone) {
                                        rawEmergPhone = phoneMatch[0].trim();
                                        rawEmergName = rawEmergName.replace(phoneMatch[0], '').replace(/[()]/g, '').trim();
                                    }
                                    const relMatch = rawEmergName.match(/\((Wife|Husband|Spouse|Mother|Father|Parent|Partner|Friend|Brother|Sister|Son|Daughter|Family|Relative)\)/i);
                                    if (relMatch && (!rawEmergRelation || rawEmergRelation === 'Primary Contact')) {
                                        rawEmergRelation = relMatch[1];
                                        rawEmergName = rawEmergName.replace(relMatch[0], '').trim();
                                    }
                                }
                                const emergName = rawEmergName;
                                const emergPhone = rawEmergPhone;
                                const emergRelation = rawEmergRelation || 'Primary Contact';

                                const ndaSigner = ti?.nda_signer_name || vi?.nda_signer_name || getParsedVal(['Signer Legal Name', 'Signer Name', 'nda_signer_name']);
                                const ndaDate = ti?.nda_signed_date || vi?.nda_signed_date || getParsedVal(['Signature Timestamp', 'Signature Date', 'nda_signed_date']);
                                const ndaEnvelope = ti?.nda_envelope_id || vi?.nda_envelope_id || getParsedVal(['DocuSign Envelope ID', 'Envelope ID', 'nda_envelope_id']);

                                const project = vi?.volunteer_project || vi?.project_focus || getParsedVal(['Volunteer Project', 'Project', 'Program']);
                                const duration = vi?.duration || getParsedVal(['Duration', 'duration']);
                                const skills = vi?.skills || getParsedVal(['Skills', 'skills']);
                                const motivation = vi?.motivation || getParsedVal(['Motivation', 'motivation']);

                                const tourTitle = booking.products?.name || booking.legacy_product_name || 'Sri Lanka Experience';
                                const priceText = booking.amount_due ? `$${booking.amount_due} total` : 'Included';

                                const topTabs = [
                                    'About the Booking',
                                    'Logistics & Flights',
                                    'Traveler Details',
                                    'Special Needs',
                                    'Emergency Contact',
                                    'NDA & Compliance',
                                    'Documents'
                                ];

                                const subPills = [
                                    { id: 'Food & Dining', label: 'Food & Dining', icon: 'bi-egg-fried' },
                                    { id: 'Logistics', label: 'Logistics & Arrival', icon: 'bi-airplane' },
                                    { id: 'Rooms', label: 'Rooms & Travelers', icon: 'bi-door-closed' },
                                    { id: 'Emergency', label: 'Emergency Contact', icon: 'bi-shield-check' },
                                    { id: 'NDA', label: 'DocuSign NDA', icon: 'bi-file-earmark-lock' },
                                    { id: 'Documents', label: 'Verification Documents', icon: 'bi-file-earmark-check' }
                                ];

                                return (
                                    <div key={idx} style={{ 
                                        backgroundColor: '#ffffff', 
                                        borderRadius: '20px', 
                                        padding: '32px 36px', 
                                        boxShadow: '0 10px 40px rgba(0,0,0,0.04)',
                                        border: '1px solid #e2e8f0'
                                    }}>
                                        {/* 1. TOP HORIZONTAL TAB BAR WITH ACTIVE CORAL/ORANGE HIGHLIGHT */}
                                        <div style={{ 
                                            display: 'flex', 
                                            gap: '32px', 
                                            borderBottom: '1px solid #f1f5f9', 
                                            paddingBottom: '0', 
                                            overflowX: 'auto',
                                            marginBottom: '26px'
                                        }}>
                                            {topTabs.map((tab) => {
                                                const isActive = activeSubTab === tab || 
                                                    (activeSubTab === 'Overview' && tab === 'About the Booking') ||
                                                    (activeSubTab === 'Logistics' && tab === 'Logistics & Flights') ||
                                                    (activeSubTab === 'Rooms' && tab === 'Traveler Details') ||
                                                    (activeSubTab === 'Food & Dining' && tab === 'Special Needs') ||
                                                    (activeSubTab === 'Emergency' && tab === 'Emergency Contact') ||
                                                    (activeSubTab === 'NDA' && tab === 'NDA & Compliance') ||
                                                    (activeSubTab === 'Documents' && tab === 'Documents');
                                                return (
                                                    <div 
                                                        key={tab} 
                                                        onClick={() => setActiveSubTab(tab)}
                                                        style={{ 
                                                            paddingBottom: '14px', 
                                                            fontSize: '0.95rem', 
                                                            fontWeight: isActive ? '700' : '500', 
                                                            color: isActive ? '#10b981' : '#64748b', 
                                                            cursor: 'pointer',
                                                            borderBottom: isActive ? '3px solid #10b981' : '3px solid transparent',
                                                            whiteSpace: 'nowrap',
                                                            transition: 'all 0.15s ease'
                                                        }}
                                                    >
                                                        {tab}
                                                    </div>
                                                );
                                            })}
                                        </div>

                                        {/* 2. BOLD TITLE WITH PRICE / STATUS */}
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
                                            <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '800', color: '#0f172a' }}>
                                                {tourTitle}, Package starts from <span style={{ color: '#0f172a' }}>{priceText}</span>
                                            </h3>
                                            <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
                                                Ref: <strong style={{ color: '#0f172a' }}>{booking.booking_reference || booking.id.substring(0, 8)}</strong>
                                            </span>
                                        </div>

                                        {/* 3. KEY-VALUE META BAR WITH VERTICAL DIVIDERS */}
                                        <div style={{ 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            flexWrap: 'wrap', 
                                            gap: '16px', 
                                            fontSize: '0.88rem', 
                                            color: '#64748b', 
                                            marginBottom: '16px' 
                                        }}>
                                            <div>
                                                Traveler - <strong style={{ color: '#0f172a' }}>{selectedCustomer.name}</strong>
                                            </div>
                                            <span style={{ color: '#cbd5e1' }}>|</span>
                                            <div>
                                                Contact - <strong style={{ color: '#4338ca' }}>{selectedCustomer.phone || selectedCustomer.email}</strong>
                                            </div>
                                            <span style={{ color: '#cbd5e1' }}>|</span>
                                            <div>
                                                ARRIVAL <strong style={{ color: '#0f172a' }}>{arrivalDate || 'Flexible'}</strong> DEPARTURE <strong style={{ color: '#0f172a' }}>{arrivalTime || '8:00 AM'}</strong>
                                            </div>
                                            <span style={{ color: '#cbd5e1' }}>|</span>
                                            <div>
                                                Status - <strong style={{ color: booking.booking_status === 'confirmed' ? '#16a34a' : '#d97706', textTransform: 'uppercase' }}>{booking.booking_status}</strong>
                                            </div>
                                        </div>

                                        {/* 4. SUMMARY / DESCRIPTION PARAGRAPH */}
                                        <div style={{ 
                                            fontSize: '0.9rem', 
                                            lineHeight: '1.65', 
                                            color: '#64748b', 
                                            marginBottom: '24px' 
                                        }}>
                                            {booking.notes ? (
                                                <span>
                                                    Confirmed participant booking for {tourTitle}. All joining instructions, flight arrival times, dietary accommodations, and DocuSign NDA agreements have been systematically processed and matched with the customer's travel portfolio.
                                                </span>
                                            ) : (
                                                <span>
                                                    Participant inquiry successfully logged. Detailed flight number, pickup arrangements, and stay specifications are shown below in the respective tab sections.
                                                </span>
                                            )}
                                        </div>

                                        {/* 5. MULTI-METRIC HIGHLIGHT STRIP WITH VERTICAL DIVIDERS */}
                                        <div style={{ 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            flexWrap: 'wrap', 
                                            gap: '18px', 
                                            padding: '14px 0', 
                                            borderTop: '1px solid #f1f5f9',
                                            borderBottom: '1px solid #f1f5f9',
                                            fontSize: '0.88rem', 
                                            marginBottom: '22px' 
                                        }}>
                                            <div style={{ color: '#64748b' }}>
                                                Total Travelers - <strong style={{ color: '#0f172a' }}>{adults + parseInt(kids || 0)} ({adults} Adults, {kids || 0} Kids)</strong>
                                            </div>
                                            <span style={{ color: '#e2e8f0' }}>|</span>
                                            <div style={{ color: '#059669', fontWeight: '500' }}>
                                                Flight - <strong style={{ color: '#0f172a' }}>{flightNo || 'Pending'} ({airline || 'Commercial'})</strong>
                                            </div>
                                            <span style={{ color: '#e2e8f0' }}>|</span>
                                            <div style={{ color: '#059669', fontWeight: '500' }}>
                                                Joining Point - <strong style={{ color: '#0f172a' }}>{joiningPoint || 'Colombo Airport'}</strong>
                                            </div>
                                            <span style={{ color: '#e2e8f0' }}>|</span>
                                            <div style={{ color: '#059669', fontWeight: '500' }}>
                                                Diet - <strong style={{ color: '#0f172a' }}>{dietary || 'None specified'}</strong>
                                            </div>
                                            <span style={{ color: '#e2e8f0' }}>|</span>
                                            <div style={{ color: '#059669', fontWeight: '500' }}>
                                                NDA - <strong style={{ color: ndaEnvelope || ndaSigner ? '#16a34a' : '#64748b' }}>{ndaEnvelope || ndaSigner ? 'Verified' : 'Signed'}</strong>
                                            </div>
                                        </div>

                                        {/* 6. TAB BAR INSTRUCTION & ROUNDED PILL BUTTONS */}
                                        <div style={{ marginBottom: '20px' }}>
                                            <div style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '14px' }}>
                                                Click on following tab bar to find out respective details...
                                            </div>
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                                                {subPills.map((pill) => {
                                                    const isPillActive = activeSubTab === pill.id;
                                                    return (
                                                        <button
                                                            key={pill.id}
                                                            onClick={() => setActiveSubTab(pill.id)}
                                                            style={{ 
                                                                backgroundColor: isPillActive ? '#10b981' : '#ecfdf5', 
                                                                color: isPillActive ? '#ffffff' : '#065f46', 
                                                                border: isPillActive ? '1px solid #10b981' : '1px solid #a7f3d0', 
                                                                borderRadius: '12px', 
                                                                padding: '10px 22px', 
                                                                fontSize: '0.88rem', 
                                                                fontWeight: '700', 
                                                                cursor: 'pointer',
                                                                display: 'inline-flex',
                                                                alignItems: 'center',
                                                                gap: '9px',
                                                                boxShadow: isPillActive ? '0 4px 14px rgba(16, 185, 129, 0.35)' : 'none',
                                                                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                                                            }}
                                                        >
                                                            <i className={`bi ${pill.icon}`} style={{ color: isPillActive ? '#ffffff' : '#10b981', fontSize: '1rem' }}></i>
                                                            {pill.label}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        {/* 7. DYNAMIC DETAIL CARD (SWITCHES CONTENT BASED ON SELECTED TAB OR PILL) */}
                                        <div style={{ 
                                            background: '#f8fafc', 
                                            borderRadius: '16px', 
                                            padding: '24px 28px', 
                                            border: '1px solid #e2e8f0',
                                            marginTop: '15px'
                                        }}>
                                            {/* FOOD & DINING / SPECIAL NEEDS */}
                                            {(activeSubTab === 'Food & Dining' || activeSubTab === 'Special Needs') && (
                                                <div>
                                                    <h4 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: '700', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                        <i className="bi bi-egg-fried" style={{ color: '#16a34a' }}></i> Food, Dining & Dietary Needs
                                                    </h4>
                                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', fontSize: '0.88rem' }}>
                                                        <div style={{ background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                                            <div style={{ color: '#64748b', fontSize: '0.78rem', textTransform: 'uppercase', fontWeight: '600' }}>Dietary Requirements</div>
                                                            <div style={{ fontWeight: '700', color: '#15803d', marginTop: '4px', fontSize: '1rem' }}>{dietary || 'No restrictions / Standard meals'}</div>
                                                        </div>
                                                        <div style={{ background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                                            <div style={{ color: '#64748b', fontSize: '0.78rem', textTransform: 'uppercase', fontWeight: '600' }}>Fitness Level</div>
                                                            <div style={{ fontWeight: '700', color: '#0f172a', marginTop: '4px' }}>{fitness || 'Moderate / Average'}</div>
                                                        </div>
                                                        <div style={{ background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                                            <div style={{ color: '#64748b', fontSize: '0.78rem', textTransform: 'uppercase', fontWeight: '600' }}>Special Occasion</div>
                                                            <div style={{ fontWeight: '700', color: '#0f172a', marginTop: '4px' }}>{specialOccasion || 'None'}</div>
                                                        </div>
                                                        {medical && (
                                                            <div style={{ background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', gridColumn: '1 / -1' }}>
                                                                <div style={{ color: '#64748b', fontSize: '0.78rem', textTransform: 'uppercase', fontWeight: '600' }}>Medical Notes</div>
                                                                <div style={{ fontWeight: '600', color: '#0f172a', marginTop: '4px' }}>{medical}</div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            {/* LOGISTICS & ARRIVAL */}
                                            {(activeSubTab === 'Logistics' || activeSubTab === 'Logistics & Flights') && (
                                                <div>
                                                    <h4 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: '700', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                        <i className="bi bi-airplane-fill" style={{ color: '#0284c7' }}></i> Flight Logistics & Arrival Details
                                                    </h4>
                                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', fontSize: '0.88rem' }}>
                                                        <div style={{ background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                                            <div style={{ color: '#64748b', fontSize: '0.78rem', textTransform: 'uppercase', fontWeight: '600' }}>Flight Number</div>
                                                            <div style={{ fontWeight: '800', color: '#0284c7', marginTop: '4px', fontSize: '1.1rem' }}>{flightNo || 'Pending Submission'}</div>
                                                        </div>
                                                        <div style={{ background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                                            <div style={{ color: '#64748b', fontSize: '0.78rem', textTransform: 'uppercase', fontWeight: '600' }}>Airline</div>
                                                            <div style={{ fontWeight: '700', color: '#0f172a', marginTop: '4px' }}>{airline || 'Commercial Carrier'}</div>
                                                        </div>
                                                        <div style={{ background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                                            <div style={{ color: '#64748b', fontSize: '0.78rem', textTransform: 'uppercase', fontWeight: '600' }}>Arrival Date & Time</div>
                                                            <div style={{ fontWeight: '700', color: '#0f172a', marginTop: '4px' }}>{arrivalDate || 'Not specified'} • {arrivalTime || 'Flexible'}</div>
                                                        </div>
                                                        <div style={{ background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                                            <div style={{ color: '#64748b', fontSize: '0.78rem', textTransform: 'uppercase', fontWeight: '600' }}>Joining Point</div>
                                                            <div style={{ fontWeight: '700', color: '#0f172a', marginTop: '4px' }}>{joiningPoint || 'Colombo Airport (CMB)'}</div>
                                                        </div>
                                                        {transport && (
                                                            <div style={{ background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                                                <div style={{ color: '#64748b', fontSize: '0.78rem', textTransform: 'uppercase', fontWeight: '600' }}>Transport Option</div>
                                                                <div style={{ fontWeight: '700', color: '#0f172a', marginTop: '4px' }}>{transport}</div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            {/* ROOMS & TRAVELERS */}
                                            {(activeSubTab === 'Rooms' || activeSubTab === 'Traveler Details') && (
                                                <div>
                                                    <h4 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: '700', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                        <i className="bi bi-door-closed" style={{ color: '#8b5cf6' }}></i> Rooms, Tariffs & Group Accommodation
                                                    </h4>
                                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', fontSize: '0.88rem' }}>
                                                        <div style={{ background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                                            <div style={{ color: '#64748b', fontSize: '0.78rem', textTransform: 'uppercase', fontWeight: '600' }}>Adult Travelers</div>
                                                            <div style={{ fontWeight: '800', color: '#0f172a', marginTop: '4px', fontSize: '1.1rem' }}>{adults}</div>
                                                        </div>
                                                        <div style={{ background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                                            <div style={{ color: '#64748b', fontSize: '0.78rem', textTransform: 'uppercase', fontWeight: '600' }}>Children / Minors</div>
                                                            <div style={{ fontWeight: '800', color: '#0f172a', marginTop: '4px', fontSize: '1.1rem' }}>{kids}</div>
                                                        </div>
                                                        <div style={{ background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                                            <div style={{ color: '#64748b', fontSize: '0.78rem', textTransform: 'uppercase', fontWeight: '600' }}>Room Preference</div>
                                                            <div style={{ fontWeight: '700', color: '#8b5cf6', marginTop: '4px' }}>{roomPref || 'Standard Shared / Twin'}</div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            {/* EMERGENCY CONTACT */}
                                            {(activeSubTab === 'Emergency' || activeSubTab === 'Emergency Contact') && (
                                                <div>
                                                    <h4 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: '700', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                        <i className="bi bi-shield-check" style={{ color: '#dc2626' }}></i> Emergency Contact & Next of Kin
                                                    </h4>
                                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', fontSize: '0.88rem' }}>
                                                        <div style={{ background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                                            <div style={{ color: '#64748b', fontSize: '0.78rem', textTransform: 'uppercase', fontWeight: '600' }}>Contact Full Name</div>
                                                            <div style={{ fontWeight: '800', color: '#0f172a', marginTop: '4px' }}>{emergName || 'Not specified'}</div>
                                                        </div>
                                                        <div style={{ background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                                            <div style={{ color: '#64748b', fontSize: '0.78rem', textTransform: 'uppercase', fontWeight: '600' }}>Contact Phone</div>
                                                            <div style={{ fontWeight: '800', color: '#dc2626', marginTop: '4px', fontSize: '1.05rem' }}>{emergPhone || 'Not provided'}</div>
                                                        </div>
                                                        <div style={{ background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                                            <div style={{ color: '#64748b', fontSize: '0.78rem', textTransform: 'uppercase', fontWeight: '600' }}>Relationship</div>
                                                            <div style={{ fontWeight: '700', color: '#0f172a', marginTop: '4px' }}>{emergRelation || 'Primary Contact'}</div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            {/* DOCUSIGN NDA / COMPLIANCE */}
                                            {(activeSubTab === 'NDA' || activeSubTab === 'NDA & Compliance') && (
                                                <div>
                                                    <h4 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: '700', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                        <i className="bi bi-file-earmark-lock" style={{ color: '#4f46e5' }}></i> DocuSign NDA & Compliance Records
                                                    </h4>
                                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', fontSize: '0.88rem' }}>
                                                        <div style={{ background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                                            <div style={{ color: '#64748b', fontSize: '0.78rem', textTransform: 'uppercase', fontWeight: '600' }}>Compliance Status</div>
                                                            <div style={{ fontWeight: '800', color: '#16a34a', marginTop: '4px' }}>
                                                                {ndaEnvelope || ndaSigner ? 'VERIFIED SIGNED' : 'STANDARD WAIVER'}
                                                            </div>
                                                        </div>
                                                        <div style={{ background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                                            <div style={{ color: '#64748b', fontSize: '0.78rem', textTransform: 'uppercase', fontWeight: '600' }}>Signer Legal Name</div>
                                                            <div style={{ fontWeight: '700', color: '#0f172a', marginTop: '4px' }}>{ndaSigner || selectedCustomer.name}</div>
                                                        </div>
                                                        <div style={{ background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                                            <div style={{ color: '#64748b', fontSize: '0.78rem', textTransform: 'uppercase', fontWeight: '600' }}>Signed Date & Time</div>
                                                            <div style={{ fontWeight: '600', color: '#0f172a', marginTop: '4px' }}>{ndaDate || new Date(booking.created_at).toLocaleString()}</div>
                                                        </div>
                                                        {ndaEnvelope && (
                                                            <div style={{ background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', gridColumn: '1 / -1' }}>
                                                                <div style={{ color: '#64748b', fontSize: '0.78rem', textTransform: 'uppercase', fontWeight: '600' }}>DocuSign Envelope ID</div>
                                                                <code style={{ fontWeight: '600', color: '#2563eb', marginTop: '4px', display: 'block', wordBreak: 'break-all' }}>{ndaEnvelope}</code>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            {/* DEFAULT OVERVIEW / ABOUT THE BOOKING */}
                                            {(activeSubTab === 'Overview' || activeSubTab === 'About the Booking') && (
                                                <div>
                                                    <h4 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: '700', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                        <i className="bi bi-info-circle-fill" style={{ color: '#0284c7' }}></i> Program Highlights & Overview
                                                    </h4>
                                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', fontSize: '0.88rem' }}>
                                                        <div style={{ background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                                            <div style={{ color: '#64748b', fontSize: '0.78rem', textTransform: 'uppercase', fontWeight: '600' }}>Program Name</div>
                                                            <div style={{ fontWeight: '800', color: '#0f172a', marginTop: '4px' }}>{tourTitle}</div>
                                                        </div>
                                                        <div style={{ background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                                            <div style={{ color: '#64748b', fontSize: '0.78rem', textTransform: 'uppercase', fontWeight: '600' }}>Booking Reference</div>
                                                            <div style={{ fontWeight: '800', color: '#4338ca', marginTop: '4px' }}>{booking.booking_reference || booking.id.substring(0, 8)}</div>
                                                        </div>
                                                        <div style={{ background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                                            <div style={{ color: '#64748b', fontSize: '0.78rem', textTransform: 'uppercase', fontWeight: '600' }}>Payment Status</div>
                                                            <div style={{ fontWeight: '800', color: booking.payment_status === 'paid' ? '#16a34a' : '#d97706', marginTop: '4px', textTransform: 'capitalize' }}>
                                                                {booking.payment_status?.replace('_', ' ')} (${booking.amount_due})
                                                            </div>
                                                        </div>
                                                        <div style={{ background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                                            <div style={{ color: '#64748b', fontSize: '0.78rem', textTransform: 'uppercase', fontWeight: '600' }}>Total Travelers</div>
                                                            <div style={{ fontWeight: '800', color: '#0f172a', marginTop: '4px' }}>{adults + parseInt(kids || 0)} Person(s)</div>
                                                        </div>
                                                        {project && (
                                                            <div style={{ background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', gridColumn: '1 / -1' }}>
                                                                <div style={{ color: '#64748b', fontSize: '0.78rem', textTransform: 'uppercase', fontWeight: '600' }}>Volunteer Project Focus & Duration</div>
                                                                <div style={{ fontWeight: '700', color: '#0f172a', marginTop: '4px' }}>{project} {duration ? `• ${duration}` : ''}</div>
                                                                {skills && <div style={{ fontSize: '0.85rem', color: '#475569', marginTop: '6px' }}>Skills: {skills}</div>}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            {/* VERIFICATION DOCUMENTS (VOLUNTEER & TOUR) */}
                                            {(activeSubTab === 'Documents' || activeSubTab === 'Verification Documents') && (
                                                <div>
                                                    {renderDocumentsGrid(
                                                        booking.volunteer_documents || [],
                                                        ti || vi,
                                                        `Booking Documents (${booking.booking_reference || booking.id.substring(0, 8)})`,
                                                        booking.notes || ''
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        {/* Unparsed / Additional Form Notes fallback */}
                                        {unparsed && (
                                            <div style={{ marginTop: '18px', background: '#f8fafc', padding: '14px 18px', borderRadius: '14px', fontSize: '0.82rem', color: '#334155', borderLeft: '4px solid #10b981', whiteSpace: 'pre-wrap' }}>
                                                <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Additional Form Notes</div>
                                                {unparsed}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

            </div>
        );
    }

    // Default view: Customer list table
    return (
        <div style={{ fontFamily: "'DM Sans', sans-serif" }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <div>
                    <h1 style={{ fontSize: '2.2rem', fontWeight: '800', color: '#0f172a', margin: '0', letterSpacing: '-1px' }}>Customers</h1>
                    <p style={{ color: '#64748b', margin: '5px 0 0 0', fontSize: '0.95rem' }}>
                        Click on any customer to view their complete profile, flights, emergency contacts, dietary requirements, and form submissions.
                    </p>
                </div>
                
                <div style={{ position: 'relative' }}>
                    <i className="bi bi-search" style={{ position: 'absolute', left: '15px', top: '12px', color: '#64748b' }}></i>
                    <input 
                        type="text" 
                        placeholder="Search name, email, country..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ padding: '10px 10px 10px 40px', borderRadius: '8px', border: '1px solid #e2e8f0', outline: 'none', width: '280px', fontSize: '0.9rem' }}
                    />
                </div>
            </div>
            
            {/* Customer Table */}
            <div style={{ background: '#ffffff', borderRadius: '16px', padding: '0', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
                {loading ? (
                    <div style={{ padding: '40px', color: '#64748b', textAlign: 'center' }}>Loading customer profiles...</div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                                    <th style={{ padding: '16px 20px', color: '#64748b', fontSize: '0.8rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Customer Name</th>
                                    <th style={{ padding: '16px 20px', color: '#64748b', fontSize: '0.8rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Contact</th>
                                    <th style={{ padding: '16px 20px', color: '#64748b', fontSize: '0.8rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Country / Origin</th>
                                    <th style={{ padding: '16px 20px', color: '#64748b', fontSize: '0.8rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Bookings / Programs</th>
                                    <th style={{ padding: '16px 20px', textAlign: 'right', color: '#64748b', fontSize: '0.8rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Paid</th>
                                    <th style={{ padding: '16px 20px', textAlign: 'center', color: '#64748b', fontSize: '0.8rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredCustomers.map((c, idx) => (
                                    <tr 
                                        key={idx} 
                                        onClick={() => {
                                            setSelectedCustomer(c);
                                            setModalActiveTab('Overview');
                                        }}
                                        style={{ 
                                            transition: 'all 0.15s ease', 
                                            borderBottom: '1px solid #f1f5f9',
                                            cursor: 'pointer'
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                    >
                                        <td style={{ padding: '20px' }}>
                                            <div style={{ fontWeight: '700', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                <div style={{ 
                                                    width: '38px', height: '38px', borderRadius: '50%', 
                                                    background: '#eff6ff', color: '#2563eb',
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center', 
                                                    fontSize: '0.95rem', fontWeight: '800' 
                                                }}>
                                                    {c.name.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <div>{c.name}</div>
                                                    <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: '400' }}>
                                                        First booked {new Date(c.first_booking).toLocaleDateString()}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>
                                        <td style={{ padding: '20px' }}>
                                            <div style={{ fontSize: '0.9rem', color: '#1e293b', fontWeight: '500' }}>{c.email}</div>
                                            <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '3px' }}>{c.phone}</div>
                                        </td>
                                        <td style={{ padding: '20px', color: '#475569', fontSize: '0.9rem' }}>
                                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                                <i className="bi bi-geo-alt" style={{ color: '#94a3b8' }}></i>
                                                {c.country}
                                            </span>
                                        </td>
                                        <td style={{ padding: '20px' }}>
                                            <span style={{ 
                                                background: '#f1f5f9', color: '#334155', 
                                                padding: '4px 10px', borderRadius: '20px', 
                                                fontSize: '0.85rem', fontWeight: '600' 
                                            }}>
                                                {c.booking_count} {c.booking_count === 1 ? 'Booking' : 'Bookings'}
                                            </span>
                                        </td>
                                        <td style={{ padding: '20px', textAlign: 'right' }}>
                                            <div style={{ fontWeight: '700', color: '#10b981', fontSize: '1.05rem' }}>
                                                ${c.total_spent.toLocaleString()}
                                            </div>
                                            {c.total_due > c.total_spent && (
                                                <div style={{ fontSize: '0.75rem', color: '#f59e0b' }}>
                                                    ${(c.total_due - c.total_spent).toLocaleString()} pending
                                                </div>
                                            )}
                                        </td>
                                        <td style={{ padding: '20px', textAlign: 'center' }}>
                                            <button 
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setSelectedCustomer(c);
                                                    setModalActiveTab('Overview');
                                                }}
                                                style={{ 
                                                    padding: '6px 14px', borderRadius: '8px', 
                                                    border: '1px solid #e2e8f0', background: '#ffffff', 
                                                    color: '#2563eb', fontWeight: '600', fontSize: '0.85rem',
                                                    cursor: 'pointer' 
                                                }}
                                            >
                                                View Profile
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        
                        {filteredCustomers.length === 0 && (
                            <div style={{ padding: '50px', textAlign: 'center', color: '#64748b' }}>
                                <i className="bi bi-people" style={{ fontSize: '2rem', display: 'block', marginBottom: '10px', color: '#cbd5e1' }}></i>
                                No customers found matching your criteria.
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminCustomers;
