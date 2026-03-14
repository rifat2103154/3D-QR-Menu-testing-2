import React, { useEffect, useState } from 'react';
import { db, User, MenuItem } from '../lib/db';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Users, QrCode, TrendingUp, DollarSign } from 'lucide-react';

export default function AdminHome() {
  const [users, setUsers] = useState<User[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let usersLoaded = false;
    let itemsLoaded = false;

    const checkLoading = () => {
      if (usersLoaded && itemsLoaded) setLoading(false);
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

    return () => {
      unsubUsers();
      unsubItems();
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

  const totalRestaurants = users.length;
  const activeRestaurants = users.filter(u => u.accountStatus !== 'suspended').length;
  const totalQRCodes = items.length;
  const totalScans = users.reduce((acc, user) => acc + (user.totalScans || 0), 0);
  
  // Calculate mock monthly revenue based on plans
  const monthlyRevenue = users.reduce((acc, user) => {
    if (user.subscriptionPlan === 'Basic') return acc + 29;
    if (user.subscriptionPlan === 'Pro') return acc + 99;
    if (user.subscriptionPlan === 'Enterprise') return acc + 299;
    return acc;
  }, 0);

  const stats = [
    { title: 'Total Restaurants Signed Up', value: totalRestaurants.toString(), icon: Users, color: 'text-blue-500' },
    { title: 'Active Restaurants', value: activeRestaurants.toString(), icon: Users, color: 'text-emerald-500' },
    { title: 'Total QR Codes Generated', value: totalQRCodes.toString(), icon: QrCode, color: 'text-indigo-500' },
    { title: 'Total QR Scans', value: totalScans.toString(), icon: TrendingUp, color: 'text-purple-500' },
    { title: 'Monthly Revenue', value: `$${monthlyRevenue}`, icon: DollarSign, color: 'text-green-500' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Platform Overview</h2>
        <p className="text-slate-500 dark:text-slate-400">Monitor overall platform performance and usage.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
        {stats.map((stat, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Recent Restaurants</CardTitle>
          </CardHeader>
          <CardContent>
            {users.length === 0 ? (
              <div className="text-center py-8 text-slate-500">No restaurants registered yet.</div>
            ) : (
              <div className="space-y-4">
                {users.slice(0, 5).map(user => (
                  <div key={user.id} className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4 last:border-0 last:pb-0">
                    <div className="flex items-center space-x-4">
                      <div className="h-10 w-10 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold">
                        {(user.restaurantName || user.name).charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium leading-none">{user.restaurantName || user.name}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{user.ownerEmail || user.email}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium capitalize">{user.subscriptionPlan || 'Free'} Plan</div>
                      <div className="text-xs text-slate-500">{user.totalScans || 0} scans</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
        
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Plan Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {['Free', 'Basic', 'Pro', 'Enterprise'].map(plan => {
                const count = users.filter(u => (u.subscriptionPlan || 'Free') === plan).length;
                const percentage = totalRestaurants > 0 ? (count / totalRestaurants) * 100 : 0;
                return (
                  <div key={plan} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium capitalize">{plan}</span>
                      <span className="text-slate-500 dark:text-slate-400">{count} users ({percentage.toFixed(0)}%)</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${plan === 'Free' ? 'bg-slate-400' : plan === 'Basic' ? 'bg-blue-500' : plan === 'Pro' ? 'bg-indigo-500' : 'bg-purple-500'}`} 
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
