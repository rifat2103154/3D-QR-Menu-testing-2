import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../components/ui/Card';
import { db } from '../lib/db';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { user, setUser } = useAuth();

  // Wait for the auth context to fully load the user profile before redirecting
  useEffect(() => {
    if (user) {
      if (user.role === 'admin' || user.role === 'super_admin') {
        navigate('/admin-dashboard');
      } else {
        navigate('/dashboard');
      }
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      
      if (error) {
        if (error.message.includes('Email not confirmed')) {
          setError('Please verify your email before logging in. (If you are the developer, you can disable "Confirm email" in your Supabase Auth settings)');
        } else if (error.message.toLowerCase().includes('rate limit')) {
          setError('Email rate limit exceeded. Please try again later, or increase the rate limit in your Supabase Auth settings (Authentication -> Rate Limits).');
        } else {
          setError(error.message);
        }
      } else if (!data.session) {
        setError('Please verify your email before logging in. (If you are the developer, you can disable "Confirm email" in your Supabase Auth settings)');
      } else {
        // Manually fetch user and navigate to avoid relying solely on onAuthStateChange
        let u = await db.getUser(data.session.user.id);
        if (!u) {
          u = {
            id: data.session.user.id,
            email: data.session.user.email || '',
            name: data.session.user.email?.split('@')[0] || 'User',
            role: 'restaurant',
            restaurantName: "My Restaurant",
            ownerName: "Owner",
            ownerEmail: data.session.user.email || '',
            subscriptionPlan: 'Free',
            totalScans: 0,
            scansLeft: 100,
            createdAt: Date.now(),
            accountStatus: 'active'
          };
          try {
            await db.saveUser(u);
          } catch (e) {}
        }
        setUser(u);
        navigate(u.role === 'admin' || u.role === 'super_admin' ? '/admin-dashboard' : '/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to login');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = () => {
    const demoUser = {
      id: 'demo-user-123',
      email: 'demo@example.com',
      name: 'Demo User',
      role: 'restaurant',
      restaurantName: "Demo Restaurant",
      ownerName: "Demo Owner",
      ownerEmail: 'demo@example.com',
      subscriptionPlan: 'Pro',
      totalScans: 0,
      scansLeft: 1000,
      createdAt: Date.now(),
      accountStatus: 'active'
    };
    localStorage.setItem('demo_user', JSON.stringify(demoUser));
    setUser(demoUser as any);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl font-bold">Welcome back</CardTitle>
          <CardDescription>
            Enter your email and password to access your account
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {error && (
              <div className="p-3 text-sm text-red-500 bg-red-50 dark:bg-red-900/10 rounded-xl border border-red-200 dark:border-red-800">
                {error}
              </div>
            )}
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70" htmlFor="email">
                Email
              </label>
              <Input
                id="email"
                type="text"
                placeholder="m@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70" htmlFor="password">
                  Password
                </label>
                <Link to="#" className="text-sm text-indigo-600 hover:text-indigo-500 dark:text-indigo-400">
                  Forgot password?
                </Link>
              </div>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <Button className="w-full" type="submit" disabled={isLoading}>
              {isLoading ? 'Signing in...' : 'Sign in'}
            </Button>
            <Button className="w-full" type="button" variant="outline" onClick={handleDemoLogin}>
              Demo Login (Bypass Auth)
            </Button>
            <div className="text-center text-sm text-slate-500 dark:text-slate-400">
              Don't have an account?{' '}
              <Link to="/signup" className="font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400">
                Sign up
              </Link>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
