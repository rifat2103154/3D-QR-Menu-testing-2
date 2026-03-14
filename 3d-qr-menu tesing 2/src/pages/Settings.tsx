import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { db } from '../lib/db';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { useTheme } from '../hooks/useTheme';

export default function Settings() {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();
  const [restaurantName, setRestaurantName] = useState(user?.restaurantName || user?.name || '');
  const [ownerName, setOwnerName] = useState(user?.ownerName || user?.name || '');
  const [ownerEmail, setOwnerEmail] = useState(user?.ownerEmail || user?.email || '');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSaving(true);
    
    const updatedUser = { ...user, restaurantName, ownerName, ownerEmail };
    await db.saveUser(updatedUser);
    
    setTimeout(() => {
      setIsSaving(false);
      alert('Settings saved successfully');
    }, 500);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Settings</h2>
        <p className="text-slate-500 dark:text-slate-400">Manage your account settings and preferences.</p>
      </div>

      <form onSubmit={handleSave}>
        <Card>
          <CardHeader>
            <CardTitle>Profile Information</CardTitle>
            <CardDescription>Update your restaurant's profile details.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="restaurantName">Restaurant Name</label>
              <Input id="restaurantName" value={restaurantName} onChange={(e) => setRestaurantName(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="ownerName">Owner Name</label>
              <Input id="ownerName" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="ownerEmail">Owner Email</label>
              <Input id="ownerEmail" type="email" value={ownerEmail} onChange={(e) => setOwnerEmail(e.target.value)} required />
            </div>
            <div className="pt-4 flex justify-end">
              <Button type="submit" disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Customize the look and feel of your dashboard.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Theme Preference</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">Select your preferred theme.</p>
            </div>
            <div className="flex items-center space-x-2">
              <Button 
                variant={theme === 'light' ? 'default' : 'outline'} 
                size="sm" 
                onClick={() => setTheme('light')}
              >
                Light
              </Button>
              <Button 
                variant={theme === 'dark' ? 'default' : 'outline'} 
                size="sm" 
                onClick={() => setTheme('dark')}
              >
                Dark
              </Button>
              <Button 
                variant={theme === 'system' ? 'default' : 'outline'} 
                size="sm" 
                onClick={() => setTheme('system')}
              >
                System
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Subscription Plan</CardTitle>
          <CardDescription>Manage your current subscription and limits.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900/50">
            <div>
              <p className="font-medium capitalize">{user?.subscriptionPlan || 'Free'} Plan</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {user?.totalScans || 0} scans used / {user?.scansLeft || 0} scans remaining
              </p>
            </div>
            <Button variant="outline" onClick={() => window.location.href = '/#pricing'}>Upgrade Plan</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
