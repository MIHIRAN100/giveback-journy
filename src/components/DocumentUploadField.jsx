import React, { useRef, useState } from 'react';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png'];
const ALLOWED_MIME_TYPES = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];

export const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const validateFileClientSide = (file) => {
    if (!file) {
        return { isValid: false, error: 'No file selected.' };
    }

    const fileName = file.name || '';
    const lastDot = fileName.lastIndexOf('.');
    const ext = lastDot !== -1 ? fileName.slice(lastDot).toLowerCase() : '';

    if (!ALLOWED_EXTENSIONS.includes(ext)) {
        return {
            isValid: false,
            error: `Invalid file format (${ext || 'unknown'}). Only PDF, JPG, JPEG, and PNG files are accepted.`
        };
    }

    const mime = (file.type || '').toLowerCase();
    if (mime && !ALLOWED_MIME_TYPES.includes(mime)) {
        return {
            isValid: false,
            error: `Invalid file type (${mime}). Only PDF, JPG, JPEG, and PNG files are accepted.`
        };
    }

    if (file.size === 0) {
        return {
            isValid: false,
            error: 'The selected file is empty. Please choose a valid document.'
        };
    }

    if (file.size > MAX_FILE_SIZE) {
        return {
            isValid: false,
            error: `File size (${formatFileSize(file.size)}) exceeds the maximum 5MB limit.`
        };
    }

    return { isValid: true, error: null };
};

const DocumentUploadField = ({
    id,
    label,
    subtitle,
    required = true,
    icon = 'fa-solid fa-file-lines',
    docState,
    onFileSelected,
    onRemoveFile,
    onRetry
}) => {
    const inputRef = useRef(null);
    const [isDragOver, setIsDragOver] = useState(false);

    const { fileName, fileSize, fileType, fileUrl, status, errorMessage, previewUrl } = docState || {
        fileName: '',
        fileSize: 0,
        fileType: '',
        fileUrl: '',
        status: 'idle',
        errorMessage: '',
        previewUrl: null
    };

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            onFileSelected(id, file);
        }
        if (inputRef.current) inputRef.current.value = '';
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);
        const file = e.dataTransfer.files?.[0];
        if (file) {
            onFileSelected(id, file);
        }
    };

    const isPdf = (fileType && fileType.includes('pdf')) || (fileName && fileName.toLowerCase().endsWith('.pdf'));

    return (
        <div className="doc-upload-card" style={{
            background: status === 'error' 
                ? 'linear-gradient(135deg, #ffffff 0%, #fff7f7 100%)' 
                : status === 'success' 
                    ? 'linear-gradient(135deg, #ffffff 0%, #f4f9fd 100%)' 
                    : isDragOver
                        ? 'linear-gradient(135deg, #f5f9fc 0%, #edf5fc 100%)'
                        : '#ffffff',
            border: status === 'error' 
                ? '2px solid #ef4444' 
                : status === 'success' 
                    ? '2px solid #3b7fba' 
                    : isDragOver 
                        ? '2px dashed #3b7fba' 
                        : '2px dashed #dbe5ee',
            borderRadius: '22px',
            padding: '24px 22px',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            boxShadow: status === 'success' 
                ? '0 12px 30px -10px rgba(59, 127, 186, 0.18)' 
                : '0 4px 20px -2px rgba(0, 0, 0, 0.03)'
        }}>
            {/* Hidden native file input */}
            <input
                ref={inputRef}
                type="file"
                id={`file-input-${id}`}
                accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                onChange={handleFileChange}
                style={{ display: 'none' }}
            />

            {/* Header: Icon, Titles, Required Badge, Status Badge */}
            <div className="doc-upload-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: '1 1 200px', minWidth: 0 }}>
                    {/* Modern Website Blue Frosted Icon Badge */}
                    <div className="doc-upload-icon-box" style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '16px',
                        background: status === 'error'
                            ? 'linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, rgba(239, 68, 68, 0.05) 100%)'
                            : 'linear-gradient(135deg, rgba(59, 127, 186, 0.18) 0%, rgba(59, 127, 186, 0.06) 100%)',
                        border: status === 'error'
                            ? '1px solid rgba(239, 68, 68, 0.25)'
                            : '1px solid rgba(59, 127, 186, 0.25)',
                        backdropFilter: 'blur(10px)',
                        WebkitBackdropFilter: 'blur(10px)',
                        color: status === 'error' ? '#ef4444' : '#3b7fba',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.25rem',
                        flexShrink: 0,
                        boxShadow: status === 'error'
                            ? '0 8px 16px -4px rgba(239, 68, 68, 0.2)'
                            : '0 8px 20px -4px rgba(59, 127, 186, 0.22)'
                    }}>
                        <i className={icon}></i>
                    </div>

                    <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <h4 className="doc-upload-title" style={{ margin: 0, fontSize: '1.02rem', fontWeight: 800, color: '#111827', letterSpacing: '-0.01em' }}>
                                {label}
                            </h4>
                            {required ? (
                                <span style={{
                                    fontSize: '0.65rem',
                                    fontWeight: 800,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.6px',
                                    background: 'rgba(239, 68, 68, 0.08)',
                                    color: '#dc2626',
                                    padding: '2px 8px',
                                    borderRadius: '50px',
                                    border: '1px solid rgba(239, 68, 68, 0.2)'
                                }}>
                                    Required
                                </span>
                            ) : (
                                <span style={{
                                    fontSize: '0.65rem',
                                    fontWeight: 800,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.6px',
                                    background: 'rgba(100, 116, 139, 0.1)',
                                    color: '#475569',
                                    padding: '2px 8px',
                                    borderRadius: '50px',
                                    border: '1px solid rgba(100, 116, 139, 0.22)'
                                }}>
                                    Optional
                                </span>
                            )}
                        </div>
                        {subtitle && (
                            <p className="doc-upload-subtitle" style={{ margin: '4px 0 0 0', fontSize: '0.8rem', color: '#64748b', lineHeight: 1.4 }}>
                                {subtitle}
                            </p>
                        )}
                    </div>
                </div>

                {/* Status Badges with Frosted Blur Styling */}
                <div>
                    {status === 'success' && (
                        <span style={{
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            color: '#2d6ca4',
                            background: 'linear-gradient(135deg, rgba(59, 127, 186, 0.16) 0%, rgba(59, 127, 186, 0.08) 100%)',
                            border: '1px solid rgba(59, 127, 186, 0.25)',
                            backdropFilter: 'blur(8px)',
                            WebkitBackdropFilter: 'blur(8px)',
                            padding: '6px 14px',
                            borderRadius: '50px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            boxShadow: '0 4px 12px rgba(59, 127, 186, 0.12)'
                        }}>
                            <i className="fa-solid fa-circle-check" style={{ color: '#3b7fba' }}></i> Verified & Stored
                        </span>
                    )}
                    {status === 'uploading' && (
                        <span style={{
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            color: '#3b7fba',
                            background: 'linear-gradient(135deg, rgba(59, 127, 186, 0.15) 0%, rgba(59, 127, 186, 0.05) 100%)',
                            border: '1px solid rgba(59, 127, 186, 0.25)',
                            backdropFilter: 'blur(8px)',
                            WebkitBackdropFilter: 'blur(8px)',
                            padding: '6px 14px',
                            borderRadius: '50px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            boxShadow: '0 4px 12px rgba(59, 127, 186, 0.15)'
                        }}>
                            <i className="fa-solid fa-spinner fa-spin"></i> Validating...
                        </span>
                    )}
                    {status === 'error' && (
                        <span style={{
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            color: '#b91c1c',
                            background: 'rgba(239, 68, 68, 0.1)',
                            border: '1px solid rgba(239, 68, 68, 0.25)',
                            backdropFilter: 'blur(8px)',
                            WebkitBackdropFilter: 'blur(8px)',
                            padding: '6px 14px',
                            borderRadius: '50px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px'
                        }}>
                            <i className="fa-solid fa-triangle-exclamation"></i> Action Needed
                        </span>
                    )}
                    {status === 'idle' && (
                        <span style={{
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            color: '#64748b',
                            background: 'rgba(241, 245, 249, 0.8)',
                            border: '1px solid #e2e8f0',
                            backdropFilter: 'blur(6px)',
                            WebkitBackdropFilter: 'blur(6px)',
                            padding: '6px 12px',
                            borderRadius: '50px'
                        }}>
                            Ready to Upload
                        </span>
                    )}
                </div>
            </div>

            {/* Error Message Alert */}
            {status === 'error' && errorMessage && (
                <div style={{
                    background: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
                    border: '1px solid #f87171',
                    borderRadius: '14px',
                    padding: '12px 16px',
                    fontSize: '0.86rem',
                    color: '#991b1b',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                    lineHeight: 1.4,
                    boxShadow: '0 4px 12px rgba(239, 68, 68, 0.08)'
                }}>
                    <i className="fa-solid fa-circle-exclamation" style={{ marginTop: '2px', flexShrink: 0, color: '#ef4444' }}></i>
                    <div style={{ flex: 1 }}>
                        <strong>Validation Error:</strong> {errorMessage}
                    </div>
                </div>
            )}

            {/* Active File Card when uploaded or uploading */}
            {(status === 'success' || status === 'uploading') && (
                <div className="doc-upload-file-row" style={{
                    background: 'rgba(255, 255, 255, 0.95)',
                    border: '1px solid rgba(59, 127, 186, 0.2)',
                    borderRadius: '16px',
                    padding: '14px 18px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    flexWrap: 'wrap',
                    boxShadow: '0 4px 14px rgba(59, 127, 186, 0.06)'
                }}>
                    <div className="doc-upload-file-meta" style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: '220px', flex: 1 }}>
                        {previewUrl ? (
                            <img
                                src={previewUrl}
                                alt="preview"
                                style={{
                                    width: '48px',
                                    height: '48px',
                                    borderRadius: '12px',
                                    objectFit: 'cover',
                                    border: '1px solid rgba(59, 127, 186, 0.25)',
                                    boxShadow: '0 4px 10px rgba(0,0,0,0.06)'
                                }}
                            />
                        ) : (
                            <div style={{
                                width: '48px',
                                height: '48px',
                                borderRadius: '14px',
                                background: isPdf 
                                    ? 'linear-gradient(135deg, rgba(239, 68, 68, 0.14) 0%, rgba(239, 68, 68, 0.04) 100%)' 
                                    : 'linear-gradient(135deg, rgba(59, 127, 186, 0.16) 0%, rgba(59, 127, 186, 0.05) 100%)',
                                border: isPdf 
                                    ? '1px solid rgba(239, 68, 68, 0.25)' 
                                    : '1px solid rgba(59, 127, 186, 0.25)',
                                backdropFilter: 'blur(8px)',
                                WebkitBackdropFilter: 'blur(8px)',
                                color: isPdf ? '#dc2626' : '#3b7fba',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '1.4rem',
                                boxShadow: isPdf 
                                    ? '0 4px 12px rgba(239, 68, 68, 0.15)' 
                                    : '0 4px 12px rgba(59, 127, 186, 0.18)'
                            }}>
                                <i className={isPdf ? "fa-solid fa-file-pdf" : "fa-solid fa-file-image"}></i>
                            </div>
                        )}
                        <div style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            <div style={{
                                fontSize: '0.92rem',
                                fontWeight: 700,
                                color: '#111827',
                                wordBreak: 'break-all',
                                lineHeight: 1.3
                            }}>
                                {fileName}
                            </div>
                            <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '3px' }}>
                                {formatFileSize(fileSize)} {isPdf ? '• PDF Document' : '• Image File'}
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {status === 'success' && (
                            <>
                                <button
                                    type="button"
                                    onClick={() => inputRef.current?.click()}
                                    className="doc-action-btn"
                                    style={{
                                        background: 'linear-gradient(135deg, rgba(59, 127, 186, 0.1) 0%, rgba(59, 127, 186, 0.04) 100%)',
                                        border: '1px solid rgba(59, 127, 186, 0.25)',
                                        backdropFilter: 'blur(8px)',
                                        WebkitBackdropFilter: 'blur(8px)',
                                        borderRadius: '10px',
                                        padding: '8px 14px',
                                        fontSize: '0.8rem',
                                        fontWeight: 700,
                                        color: '#2d6ca4',
                                        cursor: 'pointer',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '6px'
                                    }}
                                >
                                    <i className="fa-solid fa-arrow-rotate-right" style={{ color: '#3b7fba' }}></i> Replace
                                </button>
                                <button
                                    type="button"
                                    onClick={() => onRemoveFile(id)}
                                    className="doc-action-btn"
                                    title="Remove document"
                                    style={{
                                        background: 'rgba(239, 68, 68, 0.08)',
                                        border: '1px solid rgba(239, 68, 68, 0.2)',
                                        backdropFilter: 'blur(8px)',
                                        WebkitBackdropFilter: 'blur(8px)',
                                        borderRadius: '10px',
                                        padding: '8px 12px',
                                        fontSize: '0.8rem',
                                        fontWeight: 700,
                                        color: '#dc2626',
                                        cursor: 'pointer',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '6px'
                                    }}
                                >
                                    <i className="fa-solid fa-trash-can"></i>
                                </button>
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* Dropzone & Picker (shown when idle or error) */}
            {status !== 'success' && status !== 'uploading' && (
                <div
                    className="doc-upload-dropzone"
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => inputRef.current?.click()}
                    style={{
                        background: isDragOver ? 'rgba(59, 127, 186, 0.06)' : 'rgba(255, 255, 255, 0.8)',
                        border: '1px solid rgba(59, 127, 186, 0.18)',
                        backdropFilter: 'blur(8px)',
                        WebkitBackdropFilter: 'blur(8px)',
                        borderRadius: '16px',
                        padding: '24px 18px',
                        textAlign: 'center',
                        cursor: 'pointer',
                        transition: 'all 0.25s ease',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '8px'
                    }}
                >
                    {/* Modern Website Blue Blur Icon Circle */}
                    <div className="doc-upload-dropzone-icon" style={{
                        width: '52px',
                        height: '52px',
                        borderRadius: '16px',
                        background: 'linear-gradient(135deg, rgba(59, 127, 186, 0.18) 0%, rgba(59, 127, 186, 0.06) 100%)',
                        border: '1px solid rgba(59, 127, 186, 0.25)',
                        backdropFilter: 'blur(10px)',
                        WebkitBackdropFilter: 'blur(10px)',
                        color: '#3b7fba',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.35rem',
                        marginBottom: '4px',
                        boxShadow: '0 8px 20px -4px rgba(59, 127, 186, 0.25)'
                    }}>
                        <i className="fa-solid fa-cloud-arrow-up"></i>
                    </div>

                    <div className="doc-upload-dropzone-title" style={{ fontSize: '0.94rem', fontWeight: 800, color: '#111827' }}>
                        Click to browse or drag & drop file
                    </div>

                    <div className="doc-upload-dropzone-sub" style={{ fontSize: '0.78rem', color: '#64748b' }}>
                        Supported formats: <strong>PDF, JPG, JPEG, PNG</strong> (Max file size: <strong>5MB</strong>)
                    </div>

                    {/* Modern Website Blue Action Button */}
                    <button
                        type="button"
                        className="doc-upload-select-btn"
                        onClick={(e) => {
                            e.stopPropagation();
                            inputRef.current?.click();
                        }}
                        style={{
                            marginTop: '8px',
                            background: 'linear-gradient(135deg, #3b7fba 0%, #2d6ca4 100%)',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '100px',
                            padding: '11px 24px',
                            fontSize: '0.84rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            boxShadow: '0 6px 18px rgba(59, 127, 186, 0.3)',
                            transition: 'all 0.2s ease'
                        }}
                    >
                        <i className="fa-solid fa-arrow-up-from-bracket"></i> Select Document
                    </button>
                </div>
            )}
        </div>
    );
};

export default DocumentUploadField;
