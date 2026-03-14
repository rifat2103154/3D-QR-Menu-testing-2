import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../components/ui/Card';
import { Lock } from 'lucide-react';
import { db } from '../lib/db';
import { supabase } from '../supabaseClient';

export default function AdminLogin() {
  const [adminId, setAdminId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { user, setUser, isLoading } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (user && (user.role === 'admin' || user.role === 'super_admin')) {
      navigate('/admin-dashboard');
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      const email = `${adminId}@admin.system`;
      
      // Bootstrap primary admin if it's the first time
      if (adminId === 'admin001' && password === 'adminrifat001') {
        try {
          // Try to sign up first in case the account doesn't exist
          const { error: signUpError } = await supabase.auth.signUp({ email, password });
          if (signUpError) {
            if (signUpError.message.toLowerCase().includes('signups not allowed') || signUpError.message.toLowerCase().includes('disabled')) {
              throw new Error('Email signups are disabled. Please enable them in your Supabase Dashboard: Authentication -> Providers -> Email -> Enable Email Signup.');
            }
            // Ignore other signup errors as the user might already exist
          }
          
          // Then sign in
          const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
            email,
            password,
          });

          if (signInError) throw signInError;
          
          if (signInData?.user) {
            // Ensure the user is created as an admin in the database
            let u = await db.getUser(signInData.user.id);
            if (!u) {
              u = {
                id: signInData.user.id,
                email: signInData.user.email || email,
                name: 'System Admin',
                role: 'super_admin',
                restaurantName: "System",
                ownerName: "Admin",
                ownerEmail: signInData.user.email || email,
                subscriptionPlan: 'Free',
                totalScans: 0,
                scansLeft: 0,
                createdAt: Date.now(),
                accountStatus: 'active'
              };
              try {
                await db.saveUser(u);
              } catch (e) {}
            } else if (u.role !== 'super_admin') {
              u.role = 'super_admin';
              try {
                await db.saveUser(u);
              } catch (e) {}
            }
            setUser(u);
          }
          
          navigate('/admin-dashboard');
          return;
        } catch (err: any) {
          setError('Failed to login as admin001: ' + err.message);
          return;
        }
      }

      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        if (signInError.message.toLowerCase().includes('rate limit')) {
          throw new Error('Email rate limit exceeded. Please try again later, or increase the rate limit in your Supabase Auth settings (Authentication -> Rate Limits).');
        }
        throw signInError;
      }

      if (signInData?.user) {
        let u = await db.getUser(signInData.user.id);
        if (u) {
          setUser(u);
        }
      }

      navigate('/admin-dashboard');
    } catch (err: any) {
      setError('Invalid Admin ID or Password');
    }
  };

  const handleDemoLogin = () => {
    const demoUser = {
      id: 'demo-admin-123',
      email: 'admin001@admin.system',
      name: 'System Admin',
      role: 'super_admin',
      restaurantName: "System",
      ownerName: "Admin",
      ownerEmail: 'admin001@admin.system',
      subscriptionPlan: 'Free',
      totalScans: 0,
      scansLeft: 0,
      createdAt: Date.now(),
      accountStatus: 'active'
    };
    localStorage.setItem('demo_user', JSON.stringify(demoUser));
    setUser(demoUser as any);
    navigate('/admin-dashboard');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 p-4">
      <Card className="w-full max-w-md bg-slate-800 border-slate-700 text-white">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <div className="h-12 w-12 rounded-full bg-indigo-500/20 flex items-center justify-center">
              <Lock className="h-6 w-6 text-indigo-400" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">Admin Portal</CardTitle>
          <CardDescription className="text-slate-400">
            Secure access for platform administrators
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {error && (
              <div className="p-3 text-sm text-red-400 bg-red-900/20 rounded-xl border border-red-800/50">
                {error}
              </div>
            )}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300" htmlFor="adminId">
                Admin ID
              </label>
              <Input
                id="adminId"
                type="text"
                placeholder="admin001"
                required
                value={adminId}
                onChange={(e) => setAdminId(e.target.value)}
                className="bg-slate-900 border-slate-700 text-white placeholder:text-slate-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300" htmlFor="password">
                Password
              </label>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-slate-900 border-slate-700 text-white placeholder:text-slate-500"
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white" type="submit" disabled={isLoading}>
              {isLoading ? 'Authenticating...' : 'Secure Login'}
            </Button>
            <Button className="w-full" type="button" variant="outline" onClick={handleDemoLogin}>
              Demo Login (Bypass Auth)
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
