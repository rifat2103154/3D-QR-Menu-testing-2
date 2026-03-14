import React, { useEffect, useState } from 'react';
import { db, User, MenuItem, ScanRecord } from '../lib/db';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

export default function AdminAnalytics() {
  const [users, setUsers] = useState<User[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let usersLoaded = false;
    let itemsLoaded = false;
    let scansLoaded = false;

    const checkLoading = () => {
      if (usersLoaded && itemsLoaded && scansLoaded) setLoading(false);
    };

    const unsubUsers = db.subscribeToUsers((allUsers) => {
      setUsers(allUsers);
      usersLoaded = true;
      checkLoading();
    }, (err) => {
      setError("Failed to load users data. Please check your permissions.");
      setLoading(false);
    });
    
    const unsubItems = db.subscribeToMenuItems((allItems) => {
      setItems(allItems);
      itemsLoaded = true;
      checkLoading();
    }, (err) => {
      setError("Failed to load menu items data. Please check your permissions.");
      setLoading(false);
    });

    const unsubScans = db.subscribeToScans((allScans) => {
      setScans(allScans);
      scansLoaded = true;
      checkLoading();
    }, (err) => {
      setError("Failed to load scans data. Please check your permissions.");
      setLoading(false);
    });

    return () => {
      unsubUsers();
      unsubItems();
      unsubScans();
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-200">
        {error}
      </div>
    );
  }

  // Generate data for scans over time (last 7 days)
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toISOString().split('T')[0];
  }).reverse();

  const scanData = last7Days.map(date => {
    const dayScans = scans.filter(s => new Date(s.timestamp).toISOString().split('T')[0] === date);
    return {
      date: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
      scans: dayScans.length
    };
  });

  // Generate data for top restaurants by scans
  const topRestaurants = users
    .map(user => ({
      name: user.name,
      scans: user.totalScans
    }))
    .sort((a, b) => b.scans - a.scans)
    .slice(0, 5);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Platform Analytics</h2>
        <p className="text-slate-500 dark:text-slate-400">Detailed insights into platform usage and engagement.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Platform Scans (Last 7 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={scanData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Line type="monotone" dataKey="scans" stroke="#6366f1" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Restaurants by Scans</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topRestaurants} layout="vertical" margin={{ left: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                  <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="scans" fill="#8b5cf6" radius={[0, 4, 4, 0]} barSize={24} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
