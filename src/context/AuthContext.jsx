import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

const ADMIN_EMAILS = ['dhammikedissanayake@gmail.com'];

const AuthContext = createContext({
    session: null,
    user: null,
    profile: null,
    isAdmin: false,
    loading: true,
    signUp: async () => ({}),
    logIn: async () => ({}),
    logInWithProvider: async () => ({}),
    logOut: async () => ({}),
    resetPassword: async () => ({}),
    updatePassword: async () => ({}),
    isAuthModalOpen: false,
    setAuthModalOpen: () => {},
    authModalView: 'login',
    setAuthModalView: () => {},
});

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
    return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [session, setSession] = useState(null);
    const [profile, setProfile] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [loading, setLoading] = useState(true);
    const [isAuthModalOpen, setAuthModalOpen] = useState(true);
    const [authModalView, setAuthModalView] = useState('login'); // 'login' or 'signup'

    const fetchProfile = useCallback(async (userId, userEmail) => {
        if (!userId) {
            setProfile(null);
            setIsAdmin(false);
            return;
        }
        try {
            const { data } = await supabase.from('profiles').select('*').eq('id', userId).single();
            setProfile(data);
            const isEmailAdmin = userEmail && ADMIN_EMAILS.includes(userEmail.toLowerCase().trim());
            const profileEmailAdmin = data?.email && ADMIN_EMAILS.includes(data.email.toLowerCase().trim());
            setIsAdmin(data?.is_admin || isEmailAdmin || profileEmailAdmin || false);
        } catch (error) {
            console.error("Error fetching profile:", error);
            const isEmailAdmin = userEmail && ADMIN_EMAILS.includes(userEmail.toLowerCase().trim());
            if (isEmailAdmin) {
                setIsAdmin(true);
            }
        }
    }, []);

    useEffect(() => {
        let mounted = true;

        // Safety fallback so auth state never hangs indefinitely if network is slow
        const fallbackTimer = setTimeout(() => {
            if (mounted) setLoading(false);
        }, 4000);

        // Get initial session
        supabase.auth
            .getSession()
            .then(({ data: { session } }) => {
                if (!mounted) return;
                setSession(session);
                setUser(session?.user ?? null);
                return fetchProfile(session?.user?.id, session?.user?.email);
            })
            .catch((err) => {
                console.error('Error getting session:', err);
            })
            .finally(() => {
                clearTimeout(fallbackTimer);
                if (mounted) setLoading(false);
            });

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            if (!mounted) return;
            setSession(session);
            setUser(session?.user ?? null);
            fetchProfile(session?.user?.id, session?.user?.email)
                .catch(() => {})
                .finally(() => {
                    if (mounted) setLoading(false);
                });
        });

        return () => {
            mounted = false;
            clearTimeout(fallbackTimer);
            subscription.unsubscribe();
        };
    }, [fetchProfile]);

    // Signup function
    const signUp = async (email, password, fullName, nationality, phone) => {
        return supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName, 
                    nationality: nationality,
                    phone: phone,
                    country: nationality
                }
            }
        });
    };

    // Login function
    const logInWithProvider = async (provider) => {
        return supabase.auth.signInWithOAuth({
            provider,
            options: {
                redirectTo: `${window.location.origin}/admin`
            }
        });
    };

    // Login function
    const logIn = async (email, password) => {
        return supabase.auth.signInWithPassword({
            email,
            password,
        });
    };

    // Logout function
    const logOut = async () => {
        return supabase.auth.signOut();
    };

    // Password reset
    const resetPassword = async (email) => {
        return supabase.auth.resetPasswordForEmail(email, {
            redirectTo: `${window.location.origin}/reset-password`,
        });
    };

    // Update password
    const updatePassword = async (newPassword) => {
        return supabase.auth.updateUser({ password: newPassword });
    };

    const value = {
        session,
        user,
        profile,
        isAdmin,
        loading,
        signUp,
        logIn,
        logInWithProvider,
        logOut,
        resetPassword,
        updatePassword,
        isAuthModalOpen,
        setAuthModalOpen,
        authModalView,
        setAuthModalView,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
