import React, { useEffect, useRef, useState } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion, useAnimationControls } from 'framer-motion';

const RADIUS = 36;
const SPIN_PATH_LENGTH = 0.58; // Sleek ~209° spinning arc
const G_PATH_LENGTH = 315 / 360; // Exact 315° open C-shape for capital G (0.875)

const ProfileLoader = ({
    isLoaded = false,
    onComplete,
    label = 'Loading profile details',
    completeLabel = 'Profile ready',
    fullScreen = false,
    showBrand = false,
    minHeight = '58vh',
    spinDuration = 0.8,
    morphDuration = 0.68,
    crossbarDuration = 0.34,
    holdDuration = 420,
}) => {
    const ringRotateControls = useAnimationControls();
    const ringStrokeControls = useAnimationControls();
    const orbitControls = useAnimationControls();
    const crossbarControls = useAnimationControls();
    const glowControls = useAnimationControls();
    const trackControls = useAnimationControls();

    const [stage, setStage] = useState('spinning'); // 'spinning' | 'forming' | 'complete'
    const isLoadedRef = useRef(isLoaded);
    const onCompleteRef = useRef(onComplete);

    useEffect(() => {
        isLoadedRef.current = isLoaded;
    }, [isLoaded]);

    useEffect(() => {
        onCompleteRef.current = onComplete;
    }, [onComplete]);

    useEffect(() => {
        let cancelled = false;

        const runAnimation = async () => {
            let currentAngle = 0;
            let spinCount = 0;

            // Initialize stroke, crossbar, and glow states cleanly
            ringRotateControls.set({ rotate: 0 });
            ringStrokeControls.set({ pathLength: SPIN_PATH_LENGTH });
            crossbarControls.set({ pathLength: 0, opacity: 0 });
            glowControls.set({ scale: 0.85, opacity: 0 });
            trackControls.set({ opacity: 1 });

            // Continuous counter-rotating outer website-green/blue accent orbit
            orbitControls.set({ rotate: 0, scale: 1, opacity: 0.9 });
            orbitControls.start({
                rotate: -360,
                transition: {
                    duration: Math.max(1.1, spinDuration * 1.85),
                    ease: 'linear',
                    repeat: Infinity,
                },
            });

            // Phase 1: Smooth full-turn spinning while loading (at least 1 full crisp rotation)
            while (!cancelled && (!isLoadedRef.current || spinCount < 1)) {
                currentAngle += 360;
                spinCount += 1;
                await ringRotateControls.start({
                    rotate: currentAngle,
                    transition: {
                        duration: spinDuration,
                        ease: 'linear',
                    },
                });
            }

            if (cancelled) return;

            // Phase 2: Decelerate cleanly to exact 0° alignment & open into the 315° G arc
            setStage('forming');
            const finalAngle = currentAngle + 360;

            // Gently dissolve the outer orbit ring & track so the bold blue G takes focus
            orbitControls.start({
                scale: 1.12,
                opacity: 0,
                transition: { duration: morphDuration * 0.75, ease: 'easeOut' },
            });

            trackControls.start({
                opacity: 0,
                transition: { duration: morphDuration * 0.65, ease: 'easeOut' },
            });

            await Promise.all([
                ringRotateControls.start({
                    rotate: finalAngle,
                    transition: {
                        duration: morphDuration,
                        ease: [0.22, 1, 0.36, 1],
                    },
                }),
                ringStrokeControls.start({
                    pathLength: G_PATH_LENGTH,
                    transition: {
                        duration: morphDuration * 0.92,
                        ease: [0.22, 1, 0.36, 1],
                    },
                }),
            ]);

            if (cancelled) return;

            // Phase 3: Extend the horizontal G crossbar inward from (96, 60) -> (61, 60)
            await Promise.all([
                crossbarControls.start({
                    opacity: 1,
                    pathLength: 1,
                    transition: {
                        opacity: { duration: 0.08 },
                        pathLength: { duration: crossbarDuration, ease: [0.16, 1, 0.3, 1] },
                    },
                }),
                glowControls.start({
                    scale: [0.9, 1.08, 1],
                    opacity: [0, 0.9, 0.45],
                    transition: { duration: 0.45, ease: 'easeOut' },
                }),
            ]);

            if (cancelled) return;
            setStage('complete');

            // Hold the finished "G" briefly before revealing page content
            await new Promise((resolve) => setTimeout(resolve, holdDuration));

            if (!cancelled && onCompleteRef.current) {
                onCompleteRef.current();
            }
        };

        runAnimation();

        return () => {
            cancelled = true;
            ringRotateControls.stop();
            ringStrokeControls.stop();
            orbitControls.stop();
            crossbarControls.stop();
            glowControls.stop();
            trackControls.stop();
        };
    }, [
        ringRotateControls,
        ringStrokeControls,
        orbitControls,
        crossbarControls,
        glowControls,
        trackControls,
        spinDuration,
        morphDuration,
        crossbarDuration,
        holdDuration,
    ]);

    const containerStyle = fullScreen
        ? {
              position: 'fixed',
              inset: 0,
              width: '100vw',
              height: '100vh',
              backgroundColor: '#ffffff',
              zIndex: 99999,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '24px',
              userSelect: 'none',
          }
        : {
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight,
              padding: '40px 20px',
              userSelect: 'none',
          };

    return (
        <motion.div
            initial={fullScreen ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: fullScreen ? 1.02 : 0.96 }}
            transition={{ duration: 0.32, ease: 'easeOut' }}
            style={containerStyle}
            role="status"
            aria-live="polite"
            aria-label={label}
        >
            <div
                style={{
                    position: 'relative',
                    width: '124px',
                    height: '124px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                {/* Soft Website-Blue Ambient Aura when G completes */}
                <motion.div
                    animate={glowControls}
                    style={{
                        position: 'absolute',
                        inset: '10px',
                        borderRadius: '50%',
                        background:
                            'radial-gradient(circle, rgba(59, 127, 186, 0.24) 0%, rgba(27, 163, 82, 0.08) 55%, transparent 75%)',
                        filter: 'blur(8px)',
                        pointerEvents: 'none',
                    }}
                />

                <svg
                    width="120"
                    height="120"
                    viewBox="0 0 120 120"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    style={{ overflow: 'visible', position: 'relative', zIndex: 1 }}
                >
                    <defs>
                        {/* Main Website Blue Gradient (dominant) */}
                        <linearGradient
                            id="gbLoaderBlueMain"
                            x1="22"
                            y1="22"
                            x2="98"
                            y2="98"
                            gradientUnits="userSpaceOnUse"
                        >
                            <stop offset="0%" stopColor="#5aa0dc" />
                            <stop offset="52%" stopColor="#3b7fba" />
                            <stop offset="100%" stopColor="#1e558a" />
                        </linearGradient>

                        {/* Crossbar Gradient: Color-matched at (96, 60) with subtle website-green tip */}
                        <linearGradient
                            id="gbLoaderCrossbar"
                            x1="96"
                            y1="60"
                            x2="60"
                            y2="60"
                            gradientUnits="userSpaceOnUse"
                        >
                            <stop offset="0%" stopColor="#2e6ca4" />
                            <stop offset="72%" stopColor="#3b7fba" />
                            <stop offset="100%" stopColor="#1ba352" />
                        </linearGradient>

                        {/* Secondary Outer Orbit Accent (Website Green + Blue) */}
                        <linearGradient
                            id="gbLoaderOrbitAccent"
                            x1="14"
                            y1="14"
                            x2="106"
                            y2="106"
                            gradientUnits="userSpaceOnUse"
                        >
                            <stop offset="0%" stopColor="#1ba352" stopOpacity="0.95" />
                            <stop offset="65%" stopColor="#3b7fba" stopOpacity="0.4" />
                            <stop offset="100%" stopColor="#3b7fba" stopOpacity="0" />
                        </linearGradient>
                    </defs>

                    {/* Subtle Circular Track Ring */}
                    <motion.circle
                        cx="60"
                        cy="60"
                        r={RADIUS}
                        stroke="rgba(59, 127, 186, 0.14)"
                        strokeWidth="10.5"
                        animate={trackControls}
                    />

                    {/* Counter-Rotating Slim Website-Green/Blue Accent Orbit */}
                    <motion.g
                        animate={orbitControls}
                        style={{ originX: 0.5, originY: 0.5 }}
                    >
                        <rect x="0" y="0" width="120" height="120" fill="none" />
                        <circle
                            cx="60"
                            cy="60"
                            r="47"
                            stroke="url(#gbLoaderOrbitAccent)"
                            strokeWidth="2.75"
                            strokeLinecap="round"
                            strokeDasharray="74 225"
                        />
                    </motion.g>

                    {/* Main Spinning Blue Circle -> Settles into Open Capital "G" Arc */}
                    <motion.g
                        animate={ringRotateControls}
                        style={{ originX: 0.5, originY: 0.5 }}
                    >
                        <rect x="0" y="0" width="120" height="120" fill="none" />
                        <motion.circle
                            cx="60"
                            cy="60"
                            r={RADIUS}
                            stroke="url(#gbLoaderBlueMain)"
                            strokeWidth="10.5"
                            strokeLinecap="round"
                            animate={ringStrokeControls}
                        />
                    </motion.g>

                    {/* Horizontal Crossbar that Extends Inward to Complete the "G" */}
                    <motion.path
                        d="M 96 60 L 61 60"
                        stroke="url(#gbLoaderCrossbar)"
                        strokeWidth="10.5"
                        strokeLinecap="round"
                        animate={crossbarControls}
                    />

                    {/* Subtle Website-Green Accent Dot on Completion */}
                    {stage === 'complete' && (
                        <motion.circle
                            cx="61"
                            cy="60"
                            r="3.2"
                            fill="#1ba352"
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: [0, 1.35, 1], opacity: 1 }}
                            transition={{ duration: 0.28, ease: 'easeOut' }}
                        />
                    )}
                </svg>
            </div>

            {showBrand && (
                <h2
                    style={{
                        margin: '18px 0 0 0',
                        color: '#1a2332',
                        fontWeight: 700,
                        fontSize: '1.45rem',
                        letterSpacing: '-0.02em',
                    }}
                >
                    Giveback Journey
                    <span style={{ color: 'var(--primary-green, #1ba352)' }}>.</span>
                </h2>
            )}

            {/* Subtle Status Text */}
            <motion.p
                key={stage}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22 }}
                style={{
                    marginTop: showBrand ? '8px' : '18px',
                    marginBottom: 0,
                    fontSize: '0.9rem',
                    fontWeight: 600,
                    letterSpacing: '0.02em',
                    color: stage === 'complete' ? '#3b7fba' : '#64748b',
                }}
            >
                {stage === 'complete' ? completeLabel : label}
            </motion.p>
        </motion.div>
    );
};

export default ProfileLoader;
