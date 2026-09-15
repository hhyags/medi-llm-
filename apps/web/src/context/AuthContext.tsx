'use client';

// MedFlow AI CRM — Enterprise Authentication Context
// Uses Firebase Authentication (Email/Password & Google Sign-In) + Cloud Firestore
// Falls back gracefully to offline demo session when Firebase is unconfigured.

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { UserProfile, UserRole, Hospital } from '../types/medflow';
import { storageService } from '../lib/services/storage';
import { isFirebaseConfigured } from '../lib/firebase/config';
import { getFirebaseAuth, getFirebaseDb } from '../lib/firebase/firebase';

// ─── Types ────────────────────────────────────────────────────────────────────

interface AuthContextType {
  user: { uid: string; email: string } | null;
  profile: UserProfile | null;
  role: UserRole | null;
  hospitalId: string;
  hospital: Hospital | null;
  loading: boolean;
  isAuthenticated: boolean;
  isFirebaseMode: boolean;
  login: (email: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  loginWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  signup: (email: string, password: string, name: string, role?: UserRole, hospitalId?: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  switchDemoAccount: (email: string) => Promise<void>;
}

// ─── Route Helper ─────────────────────────────────────────────────────────────

export function getRoleDashboardPath(role?: UserRole | null): string {
  switch (role) {
    case 'doctor':
      return '/dashboard/doctor';
    case 'nurse':
      return '/dashboard/nurse';
    case 'patient':
      return '/dashboard/patient';
    case 'admin':
    case 'receptionist':
    default:
      return '/dashboard/admin';
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [hospital, setHospital] = useState<Hospital | null>(null);
  const [loading, setLoading] = useState(true);

  // ── Sync user profile from Firestore or local storage ───────────────────────
  const fetchAndSetProfile = useCallback(async (uid: string, email?: string | null, displayName?: string | null): Promise<UserProfile | null> => {
    // 1. Try Firestore if configured
    const db = getFirebaseDb();
    if (db) {
      try {
        const { doc, getDoc, setDoc } = await import('firebase/firestore');
        const userDocRef = doc(db, 'users', uid);
        const snap = await getDoc(userDocRef);

        if (snap.exists()) {
          const data = snap.data() as UserProfile;
          storageService.upsertUser(data);
          setProfile(data);
          setHospital(storageService.getHospitalById(data.hospitalId) || null);
          return data;
        } else {
          // Document doesn't exist yet in Firestore — check local seed/cache by email or UID
          const localUser = storageService.getUserByUid(uid) || (email ? storageService.getUserByEmail(email) : undefined);
          const newProfile: UserProfile = localUser
            ? { ...localUser, uid }
            : {
                uid,
                name: displayName || email?.split('@')[0] || 'Hospital Staff',
                email: email || '',
                phone: '',
                role: 'admin', // Default to admin for initial project owners
                hospitalId: 'hospital_001',
                department: 'Administration',
                status: 'active',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              };

          await setDoc(userDocRef, newProfile, { merge: true });
          storageService.upsertUser(newProfile);
          setProfile(newProfile);
          setHospital(storageService.getHospitalById(newProfile.hospitalId) || null);
          return newProfile;
        }
      } catch (firestoreErr) {
        console.warn('[MedFlow] Firestore profile lookup warning, using local cache:', firestoreErr);
      }
    }

    // 2. Fallback to LocalStorage cache
    const found = storageService.getUserByUid(uid) || (email ? storageService.getUserByEmail(email) : undefined);
    if (found) {
      const synced = { ...found, uid };
      setProfile(synced);
      setHospital(storageService.getHospitalById(synced.hospitalId) || null);
      return synced;
    }

    if (email) {
      // Create ad-hoc profile in local cache
      const created: UserProfile = {
        uid,
        name: displayName || email.split('@')[0],
        email,
        phone: '',
        role: 'admin',
        hospitalId: 'hospital_001',
        department: 'Administration',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      storageService.upsertUser(created);
      setProfile(created);
      setHospital(storageService.getHospitalById('hospital_001') || null);
      return created;
    }

    setProfile(null);
    setHospital(null);
    return null;
  }, []);

  const clearProfile = useCallback(() => {
    setProfile(null);
    setHospital(null);
  }, []);

  // ── Auth State Initialization ─────────────────────────────────────────────────
  useEffect(() => {
    // Check for explicit demoRole or demoUser query param (helpful for deep-linking & previews)
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const demoParam = urlParams.get('demoRole') || urlParams.get('demoUser');
      if (demoParam) {
        const u = storageService.getUserByEmail(demoParam) ||
                  storageService.getAllUsers().find(x => x.role === demoParam);
        if (u) {
          storageService.setActiveSessionUid(u.uid);
          setProfile(u);
          setHospital(storageService.getHospitalById(u.hospitalId) || null);
          setLoading(false);
          return;
        }
      }
    }

    // Immediately hydrate local session on client mount (safe from SSR hydration mismatch)
    const activeUid = storageService.getActiveSessionUid();
    const isExplicitlyLoggedOut = activeUid === 'LOGGED_OUT';

    const localUser = !isExplicitlyLoggedOut
      ? (activeUid
          ? (storageService.getUserByUid(activeUid) || storageService.getUserByEmail(activeUid))
          : (storageService.getUserByEmail('admin@medflow.local') || storageService.getUserByEmail('admin1@medflow.com')))
      : undefined;

    if (localUser) {
      storageService.setActiveSessionUid(localUser.uid);
      setProfile(localUser);
      setHospital(storageService.getHospitalById(localUser.hospitalId) || null);
    } else if (isExplicitlyLoggedOut) {
      setProfile(null);
      setHospital(null);
    }
    setLoading(false);

    // Listen for local storage session changes (essential for local-first demo account switching)
    const unsubStorage = storageService.subscribe(() => {
      const uid = storageService.getActiveSessionUid();
      if (uid === 'LOGGED_OUT') {
        setProfile(null);
        setHospital(null);
        return;
      }
      const user = uid
        ? (storageService.getUserByUid(uid) || storageService.getUserByEmail(uid))
        : (storageService.getUserByEmail('admin@medflow.local') || storageService.getUserByEmail('admin1@medflow.com'));
      if (user) {
        setProfile(user);
        setHospital(storageService.getHospitalById(user.hospitalId) || null);
      }
    });

    const auth = getFirebaseAuth();

    if (auth) {
      let unsubscribeAuth: (() => void) | undefined;
      import('firebase/auth').then(({ onAuthStateChanged }) => {
        unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
          const currentUid = storageService.getActiveSessionUid();
          const isDemoOrExplicit = Boolean(
            currentUid && (
              currentUid.startsWith('UID_DEMO_') ||
              currentUid.includes('@medflow.local') ||
              currentUid === 'LOGGED_OUT'
            )
          );
          if (isDemoOrExplicit) {
            return;
          }
          if (firebaseUser) {
            await fetchAndSetProfile(firebaseUser.uid, firebaseUser.email, firebaseUser.displayName);
          }
        });
      });
      return () => {
        unsubscribeAuth?.();
        unsubStorage();
      };
    } else {
      return () => unsubStorage();
    }
  }, [fetchAndSetProfile, clearProfile]);

  // ── Login with Email / Password ───────────────────────────────────────────────
  const login = async (email: string, password?: string): Promise<{ success: boolean; error?: string }> => {
    setLoading(true);
    const cleanEmail = email.trim();

    const auth = getFirebaseAuth();

    if (auth) {
      if (!password) {
        setLoading(false);
        return { success: false, error: 'Password is required.' };
      }
      try {
        const { signInWithEmailAndPassword } = await import('firebase/auth');
        const credential = await signInWithEmailAndPassword(auth, cleanEmail, password);
        const userProfile = await fetchAndSetProfile(credential.user.uid, credential.user.email, credential.user.displayName);
        
        if (userProfile) {
          storageService.logAudit(
            userProfile.hospitalId, 'USER_LOGIN', 'user', userProfile.uid,
            `Firebase Auth: ${userProfile.name} (${userProfile.email}) logged in`, userProfile
          );
        }

        setLoading(false);
        const target = getRoleDashboardPath(userProfile?.role);
        router.push(target);
        return { success: true };
      } catch (err: unknown) {
        setLoading(false);
        const code = (err as { code?: string })?.code ?? '';
        if (code === 'auth/user-not-found' || code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
          // Check if user is trying a seeded demo account that hasn't been signed up in Firebase Auth yet
          const seedUser = storageService.getUserByEmail(cleanEmail);
          if (seedUser) {
            // Attempt seamless auto-provisioning in Firebase Auth for seamless developer experience
            try {
              const { createUserWithEmailAndPassword } = await import('firebase/auth');
              const newCred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
              await fetchAndSetProfile(newCred.user.uid, cleanEmail, seedUser.name);
              const target = getRoleDashboardPath(seedUser.role);
              router.push(target);
              return { success: true };
            } catch {
              return { success: false, error: 'Invalid email or password.' };
            }
          }
          return { success: false, error: 'Invalid email or password.' };
        }
        if (code === 'auth/too-many-requests') {
          return { success: false, error: 'Too many sign-in attempts. Please try again later.' };
        }
        if (code === 'auth/network-request-failed') {
          return { success: false, error: 'Network error. Please check your connection.' };
        }
        console.error('[MedFlow] Firebase sign-in error:', err);
        return { success: false, error: (err as { message?: string })?.message || 'Authentication failed.' };
      }
    } else {
      // ── DEMO/OFFLINE MODE ───────────────────────────────────────────────────
      const user = storageService.getUserByEmail(cleanEmail);
      if (!user) {
        setLoading(false);
        return { success: false, error: 'User account not found. Please select a valid demo account.' };
      }
      if (user.status !== 'active') {
        setLoading(false);
        return { success: false, error: 'This account is inactive. Contact your administrator.' };
      }
      storageService.setActiveSessionUid(user.uid);
      setProfile(user);
      setHospital(storageService.getHospitalById(user.hospitalId) || null);
      storageService.logAudit(user.hospitalId, 'USER_LOGIN', 'user', user.uid, `Demo: User ${user.name} logged in`, user);
      setLoading(false);
      const target = getRoleDashboardPath(user.role);
      router.push(target);
      return { success: true };
    }
  };

  // ── Login with Google ─────────────────────────────────────────────────────────
  const loginWithGoogle = async (): Promise<{ success: boolean; error?: string }> => {
    setLoading(true);
    const auth = getFirebaseAuth();

    if (auth) {
      try {
        const { signInWithPopup, GoogleAuthProvider } = await import('firebase/auth');
        const provider = new GoogleAuthProvider();
        provider.setCustomParameters({ prompt: 'select_account' });
        
        const result = await signInWithPopup(auth, provider);
        const firebaseUser = result.user;

        const userProfile = await fetchAndSetProfile(firebaseUser.uid, firebaseUser.email, firebaseUser.displayName);

        if (userProfile) {
          storageService.logAudit(
            userProfile.hospitalId, 'USER_LOGIN', 'user', userProfile.uid,
            `Google Sign-In: ${userProfile.name} (${userProfile.email}) logged in`, userProfile
          );
        }

        setLoading(false);
        const target = getRoleDashboardPath(userProfile?.role);
        router.push(target);
        return { success: true };
      } catch (err: unknown) {
        setLoading(false);
        const code = (err as { code?: string })?.code ?? '';
        if (code === 'auth/popup-closed-by-user') {
          return { success: false, error: 'Sign-in popup was closed before completing.' };
        }
        if (code === 'auth/unauthorized-domain') {
          return {
            success: false,
            error: 'Domain not authorized in Firebase Console. Add localhost to Authentication > Settings > Authorized domains.'
          };
        }
        console.error('[MedFlow] Google Sign-In error:', err);
        return { success: false, error: (err as { message?: string })?.message || 'Google Sign-In failed.' };
      }
    } else {
      // Demo fallback for Google Sign-In
      const defaultAdmin = storageService.getUserByEmail('admin1@medflow.com');
      if (defaultAdmin) {
        storageService.setActiveSessionUid(defaultAdmin.uid);
        setProfile(defaultAdmin);
        setHospital(storageService.getHospitalById(defaultAdmin.hospitalId) || null);
        setLoading(false);
        const target = getRoleDashboardPath(defaultAdmin.role);
        router.push(target);
        return { success: true };
      }
      setLoading(false);
      return { success: false, error: 'Firebase is not configured and demo user was not found.' };
    }
  };

  // ── Signup with Email / Password ──────────────────────────────────────────────
  const signup = async (
    email: string,
    password: string,
    name: string,
    role: UserRole = 'admin',
    hospitalId: string = 'hospital_001'
  ): Promise<{ success: boolean; error?: string }> => {
    setLoading(true);
    const cleanEmail = email.trim();
    const auth = getFirebaseAuth();

    if (auth) {
      try {
        const { createUserWithEmailAndPassword, updateProfile: updateFirebaseProfile } = await import('firebase/auth');
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        
        if (name) {
          await updateFirebaseProfile(cred.user, { displayName: name });
        }

        const newProfile: UserProfile = {
          uid: cred.user.uid,
          name,
          email: cleanEmail,
          phone: '',
          role,
          hospitalId,
          department: role === 'doctor' ? 'General Medicine' : role === 'admin' ? 'Administration' : 'Front Desk',
          status: 'active',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        const db = getFirebaseDb();
        if (db) {
          const { doc, setDoc } = await import('firebase/firestore');
          await setDoc(doc(db, 'users', cred.user.uid), newProfile);
        }

        storageService.upsertUser(newProfile);
        setProfile(newProfile);
        setHospital(storageService.getHospitalById(hospitalId) || null);

        storageService.logAudit(
          hospitalId, 'USER_REGISTERED', 'user', cred.user.uid,
          `Firebase Auth: New account registered for ${name} (${cleanEmail})`, newProfile
        );

        setLoading(false);
        const target = getRoleDashboardPath(newProfile.role);
        router.push(target);
        return { success: true };
      } catch (err: unknown) {
        setLoading(false);
        const code = (err as { code?: string })?.code ?? '';
        if (code === 'auth/email-already-in-use') {
          return { success: false, error: 'This email is already registered. Please sign in instead.' };
        }
        if (code === 'auth/weak-password') {
          return { success: false, error: 'Password should be at least 6 characters long.' };
        }
        if (code === 'auth/invalid-email') {
          return { success: false, error: 'Please enter a valid email address.' };
        }
        return { success: false, error: (err as { message?: string })?.message || 'Registration failed.' };
      }
    } else {
      // Demo mode signup
      const id = `USR-${Date.now()}`;
      const newProfile: UserProfile = {
        uid: id,
        name,
        email: cleanEmail,
        phone: '',
        role,
        hospitalId,
        department: 'General',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      storageService.upsertUser(newProfile);
      storageService.setActiveSessionUid(id);
      setProfile(newProfile);
      setHospital(storageService.getHospitalById(hospitalId) || null);
      setLoading(false);
      const target = getRoleDashboardPath(newProfile.role);
      router.push(target);
      return { success: true };
    }
  };

  // ── Logout ────────────────────────────────────────────────────────────────────
  const logout = async (): Promise<void> => {
    if (profile) {
      storageService.logAudit(
        profile.hospitalId, 'USER_LOGOUT', 'user', profile.uid,
        `User ${profile.name} logged out`, profile
      );
    }

    const auth = getFirebaseAuth();
    if (auth) {
      try {
        const { signOut } = await import('firebase/auth');
        await signOut(auth);
      } catch (err) {
        console.warn('[MedFlow] Firebase signOut error:', err);
      }
    }
    storageService.setActiveSessionUid('LOGGED_OUT');
    clearProfile();
    router.push('/login');
  };

  // ── Demo Account Switcher ─────────────────────────────────────────────────────
  const DEMO_PASSWORD = 'password123';

  const switchDemoAccount = async (email: string): Promise<void> => {
    const cleanEmail = email.trim().toLowerCase();
    const user = storageService.getUserByEmail(cleanEmail) || storageService.getUserByUid(cleanEmail);

    if (user) {
      storageService.setActiveSessionUid(user.uid);
      setProfile(user);
      setHospital(storageService.getHospitalById(user.hospitalId) || null);
      storageService.logAudit(
        user.hospitalId, 'DEMO_ACCOUNT_SWITCH', 'user', user.uid,
        `Demo: Switched session to ${user.name} (${user.role})`, user
      );
    }

    const auth = getFirebaseAuth();
    if (auth) {
      try {
        if (!cleanEmail.endsWith('.local')) {
          const { signInWithEmailAndPassword } = await import('firebase/auth');
          const credential = await signInWithEmailAndPassword(auth, cleanEmail, DEMO_PASSWORD);
          await fetchAndSetProfile(credential.user.uid, credential.user.email, credential.user.displayName);
        } else {
          const { signOut } = await import('firebase/auth');
          await signOut(auth);
        }
      } catch {
        // Local session is already set
      }
    }

    const target = getRoleDashboardPath(user?.role);
    router.push(target);
  };

  // ── Derived State ──────────────────────────────────────────────────────────────
  const isAuthenticated = Boolean(profile);
  const role = profile?.role ?? null;
  const hospitalId = profile?.hospitalId ?? '';
  const user = profile ? { uid: profile.uid, email: profile.email } : null;

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        role,
        hospitalId,
        hospital,
        loading,
        isAuthenticated,
        isFirebaseMode: isFirebaseConfigured,
        login,
        loginWithGoogle,
        signup,
        logout,
        switchDemoAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// ─── Hook ──────────────────────────────────────────────────────────────────────

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
