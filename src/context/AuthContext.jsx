import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

const ADMIN_EMAILS = ['dhammikedissanayake@gmail.com'];

const AuthContext =
    globalThis.__gbjAuthContext ||
    (globalThis.__gbjAuthContext = createContext({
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
    }));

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
        const hasOAuthCallback =
            typeof window !== 'undefined' &&
            (window.location.search.includes('code=') ||
                window.location.hash.includes('access_token='));

        // Safety fallback so auth state never hangs indefinitely if network is slow
        const fallbackTimer = setTimeout(() => {
            if (mounted) setLoading(false);
        }, 6000);

        const syncPendingSignupMetadata = async (signedInUser) => {
            if (!signedInUser) return;
            try {
                const raw = sessionStorage.getItem('pending_signup_profile');
                if (!raw) return;
                sessionStorage.removeItem('pending_signup_profile');
                const pending = JSON.parse(raw);
                const updates = {};
                if (pending.country) {
                    updates.country = pending.country;
                    updates.nationality = pending.country;
                }
                if (pending.age) updates.age = String(pending.age);
                if (pending.gender) updates.gender = pending.gender;
                if (pending.phone) updates.phone = pending.phone;
                if (Object.keys(updates).length > 0) {
                    await supabase.auth.updateUser({ data: updates });
                    await supabase
                        .from('profiles')
                        .update({
                            ...(pending.country ? { country: pending.country, nationality: pending.country } : {}),
                            ...(pending.phone ? { phone: pending.phone } : {}),
                        })
                        .eq('id', signedInUser.id);
                }
            } catch (syncErr) {
                console.warn('Could not sync pending signup profile:', syncErr);
            }
        };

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
                // If an OAuth callback is still exchanging tokens, wait for SIGNED_IN event or fallbackTimer
                if (!hasOAuthCallback) {
                    clearTimeout(fallbackTimer);
                    if (mounted) setLoading(false);
                }
            });

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            if (!mounted) return;
            if (event === 'INITIAL_SESSION' && !session && hasOAuthCallback) {
                return;
            }
            setSession(session);
            setUser(session?.user ?? null);
            const afterSignIn = event === 'SIGNED_IN'
                ? syncPendingSignupMetadata(session?.user).then(() => fetchProfile(session?.user?.id, session?.user?.email))
                : fetchProfile(session?.user?.id, session?.user?.email);

            afterSignIn
                .catch(() => {})
                .finally(() => {
                    clearTimeout(fallbackTimer);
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
    const signUp = async (email, password, fullName, nationality, phone, extraData = {}) => {
        return supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName,
                    nationality: nationality,
                    phone: phone,
                    country: nationality,
                    ...(extraData.age ? { age: String(extraData.age) } : {}),
                    ...(extraData.gender ? { gender: extraData.gender } : {})
                }
            }
        });
    };

    // OAuth Login / Signup function (Google, etc.)
    const logInWithProvider = async (provider) => {
        try {
            const { data, error } = await supabase.auth.signInWithOAuth({
                provider,
                options: {
                    redirectTo: `${window.location.origin}/account`,
                    queryParams: {
                        access_type: 'offline',
                        prompt: 'select_account',
                    },
                },
            });

            if (error) {
                console.error(`OAuth (${provider}) error:`, error);
                return { data, error };
            }

            if (data?.url) {
                window.location.assign(data.url);
            }

            return { data, error: null };
        } catch (err) {
            console.error(`OAuth (${provider}) unexpected error:`, err);
            return { data: null, error: err };
        }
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
