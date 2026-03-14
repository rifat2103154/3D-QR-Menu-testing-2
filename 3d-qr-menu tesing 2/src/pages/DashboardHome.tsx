import React, { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { db, MenuItem } from '../lib/db';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { BarChart3, UtensilsCrossed, QrCode, TrendingUp } from 'lucide-react';

export default function DashboardHome() {
  const { user } = useAuth();
  const [items, setItems] = useState<MenuItem[]>([]);

  useEffect(() => {
    if (user) {
      db.getMenuItemsByRestaurant(user.id).then(setItems);
    }
  }, [user]);

  const totalScans = user?.totalScans || 0;
  const scansRemaining = user?.scansLeft || 0;
  const activeItems = items.length;
  const avgScans = activeItems > 0 ? Math.round(totalScans / activeItems) : 0;

  const stats = [
    { title: 'Total Scans', value: totalScans.toString(), icon: BarChart3, color: 'text-blue-500' },
    { title: 'Scans Remaining', value: scansRemaining.toString(), icon: QrCode, color: 'text-indigo-500' },
    { title: 'Active Menu Items', value: activeItems.toString(), icon: UtensilsCrossed, color: 'text-emerald-500' },
    { title: 'Avg Scans per Item', value: avgScans.toString(), icon: TrendingUp, color: 'text-purple-500' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Welcome back, {user?.restaurantName || user?.name}</h2>
        <p className="text-slate-500 dark:text-slate-400">Here's an overview of your menu performance.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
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
            <CardTitle>Recent Menu Items</CardTitle>
          </CardHeader>
          <CardContent>
            {items.length === 0 ? (
              <div className="text-center py-8 text-slate-500">No menu items added yet.</div>
            ) : (
              <div className="space-y-4">
                {items.slice(0, 5).map(item => (
                  <div key={item.id} className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4 last:border-0 last:pb-0">
                    <div className="flex items-center space-x-4">
                      <div className="h-10 w-10 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold">
                        {(item.itemName || '').charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium leading-none">{item.itemName}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">৳{item.price.toFixed(2)}</p>
                      </div>
                    </div>
                    <div className="text-sm font-medium">{item.scans || 0} scans</div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
        
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Plan Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Current Plan</p>
                <p className="text-2xl font-bold capitalize">{user?.subscriptionPlan || 'Free'} Plan</p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500 dark:text-slate-400">Scan Usage</span>
                  <span className="font-medium">{totalScans} / {totalScans + scansRemaining}</span>
                </div>
                <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-indigo-500 rounded-full" 
                    style={{ width: `${Math.min(100, (totalScans / (totalScans + scansRemaining || 1)) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
