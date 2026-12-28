import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import ProfileLoader from './ProfileLoader';

const getMainPageMeta = (pathname) => {
    if (pathname === '/') {
        return { label: 'Welcome to Sri Lanka', completeLabel: 'Ready to explore' };
    }
    if (pathname === '/packages' || pathname === '/tours' || pathname === '/tour') {
        return { label: 'Loading tours & packages', completeLabel: 'Tours ready' };
    }
    if (pathname.startsWith('/package/')) {
        return { label: 'Loading tour itinerary', completeLabel: 'Journey ready' };
    }
    if (pathname === '/volunteer') {
        return { label: 'Loading volunteer programs', completeLabel: 'Programs ready' };
    }
    if (pathname.startsWith('/volunteer-program/')) {
        return { label: 'Loading program details', completeLabel: 'Program ready' };
    }
    if (pathname === '/exclusive-journeys' || pathname === '/about-us') {
        return { label: 'Loading our story', completeLabel: 'Ready' };
    }
    if (pathname === '/contact') {
        return { label: 'Opening contact page', completeLabel: 'Ready' };
    }
    if (pathname === '/compare') {
        return { label: 'Loading tour comparison', completeLabel: 'Comparison ready' };
    }
    if (pathname === '/booking') {
        return { label: 'Preparing your booking', completeLabel: 'Ready' };
    }
    return null;
};

const PageTransitionLoader = () => {
    const location = useLocation();
    const [routeState, setRouteState] = useState({
        pathname: location.pathname,
        dismissed: false,
        isFirst: true,
    });

    if (routeState.pathname !== location.pathname) {
        setRouteState({
            pathname: location.pathname,
            dismissed: false,
            isFirst: false,
        });
    }

    const pageMeta = getMainPageMeta(routeState.pathname);
    const isVisible = Boolean(pageMeta) && !routeState.dismissed;

    return (
        <AnimatePresence mode="wait">
            {isVisible && (
                <ProfileLoader
                    key={routeState.pathname}
                    fullScreen
                    showBrand
                    isLoaded
                    label={pageMeta.label}
                    completeLabel={pageMeta.completeLabel}
                    spinDuration={routeState.isFirst ? 0.68 : 0.52}
                    morphDuration={routeState.isFirst ? 0.58 : 0.46}
                    crossbarDuration={routeState.isFirst ? 0.3 : 0.25}
                    holdDuration={routeState.isFirst ? 340 : 260}
                    onComplete={() =>
                        setRouteState((prev) => ({ ...prev, dismissed: true }))
                    }
                />
            )}
        </AnimatePresence>
    );
};

export default PageTransitionLoader;
