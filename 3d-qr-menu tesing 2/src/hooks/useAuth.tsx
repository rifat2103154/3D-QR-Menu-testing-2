import React, { useState, useEffect, createContext, useContext } from 'react';
import { User, db } from '../lib/db';
import { supabase } from '../supabaseClient';

interface AuthContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const initAuth = async () => {
      try {
        await db.init();
        
        // Check for demo user first
        const demoUser = localStorage.getItem('demo_user');
        if (demoUser) {
          if (mounted) {
            setUser(JSON.parse(demoUser));
            setIsLoading(false);
          }
          return;
        }

        const { data: { session } } = await supabase.auth.getSession();
        if (mounted) {
          if (session?.user) {
            let u = await db.getUser(session.user.id);
            if (!u) {
              u = {
                id: session.user.id,
                email: session.user.email || '',
                name: session.user.email?.split('@')[0] || 'User',
                role: 'restaurant',
                restaurantName: "My Restaurant",
                ownerName: "Owner",
                ownerEmail: session.user.email || '',
                subscriptionPlan: 'Free',
                totalScans: 0,
                scansLeft: 100,
                createdAt: Date.now(),
                accountStatus: 'active'
              };
              try { await db.saveUser(u); } catch (e) {}
            }
            setUser(u);
          } else {
            setUser(null);
          }
        }
      } catch (e) {
        console.error("Failed to init auth:", e);
      } finally {
        if (mounted) setIsLoading(false);
      }
    };

    initAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!mounted) return;
      if (localStorage.getItem('demo_user')) return;
      
      try {
        if (session?.user) {
          let u = await db.getUser(session.user.id);
          if (!u) {
            u = {
              id: session.user.id,
              email: session.user.email || '',
              name: session.user.email?.split('@')[0] || 'User',
              role: 'restaurant',
              restaurantName: "My Restaurant",
              ownerName: "Owner",
              ownerEmail: session.user.email || '',
              subscriptionPlan: 'Free',
              totalScans: 0,
              scansLeft: 100,
              createdAt: Date.now(),
              accountStatus: 'active'
            };
            try { await db.saveUser(u); } catch (e) {}
          }
          setUser(u);
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("Error in auth state change:", error);
      } finally {
        setIsLoading(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const logout = async () => {
    localStorage.removeItem('demo_user');
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
