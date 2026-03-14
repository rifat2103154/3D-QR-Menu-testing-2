import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { db, MenuItem } from '../lib/db';
import { useAuth } from '../hooks/useAuth';
import { useSignedUrl } from '../hooks/useSignedUrl';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Info, Leaf, AlertCircle } from 'lucide-react';

// Import model-viewer for side-effects
import '@google/model-viewer';

export default function CustomerView() {
  const { id } = useParams<{ id: string }>();
  const { isLoading } = useAuth();
  const [item, setItem] = useState<MenuItem | null>(null);
  const [error, setError] = useState('');
  const [limitReached, setLimitReached] = useState(false);
  const signedModelUrl = useSignedUrl(item?.modelUrl);

  const hasIncremented = React.useRef(false);

  useEffect(() => {
    if (!id || isLoading) return;

    const loadData = async () => {
      if (id === 'demo') {
        setItem({
          id: 'demo',
          restaurantId: 'demo-rest',
          itemName: 'Classic Cheeseburger',
          description: 'Juicy beef patty with melted cheddar, fresh lettuce, tomato, and our signature sauce on a toasted brioche bun.',
          price: 12.99,
          ingredients: ['Beef', 'Cheddar Cheese', 'Lettuce', 'Tomato', 'Brioche Bun', 'Secret Sauce'],
          nutrition: { calories: 650, protein: 35, carbs: 45, fat: 38 },
          modelUrl: 'https://modelviewer.dev/shared-assets/models/Astronaut.glb', // Placeholder 3D model
          scans: 100,
          createdAt: Date.now(),
          activeStatus: true
        });
        return;
      }

      try {
        const menuItem = await db.getMenuItem(id);
        if (!menuItem) {
          setError('Menu item not found.');
          return;
        }

        const restaurant = await db.getUser(menuItem.restaurantId);
        if (!restaurant) {
          setError('Restaurant not found.');
          return;
        }

        if (restaurant.scansLeft <= 0) {
          setLimitReached(true);
          return;
        }

        // Increment scan count only once
        if (!hasIncremented.current) {
          await db.incrementScan(id);
          hasIncremented.current = true;
        }
        
        setItem(menuItem);
      } catch (err) {
        console.error("Failed to load menu item:", err);
        setError('Failed to load menu item. Please try again later.');
      }
    };

    loadData();
  }, [id, isLoading]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <AlertCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
            <CardTitle>Error</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (limitReached) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <AlertCircle className="mx-auto h-12 w-12 text-amber-500 mb-4" />
            <CardTitle>Scan limit reached</CardTitle>
            <CardDescription>
              This restaurant has reached its scan limit. Please ask them to renew their subscription.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-50 pb-24">
      {/* App Bar */}
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 h-14 flex items-center justify-center shadow-sm">
        <span className="font-bold text-lg bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 to-purple-600">
          3D QR Menu
        </span>
      </header>

      <main className="max-w-md mx-auto">
        {/* 3D Viewer Container */}
        <div className="w-full aspect-square bg-slate-200 dark:bg-slate-800 relative">
          {signedModelUrl ? (
            // @ts-ignore
            <model-viewer
              src={signedModelUrl}
              alt={item.itemName}
              auto-rotate
              camera-controls
              ar
              shadow-intensity="1"
              touch-action="pan-y"
              style={{ width: '100%', height: '100%' }}
              className="bg-slate-100 dark:bg-slate-900"
            >
              <div slot="poster" className="absolute inset-0 flex items-center justify-center bg-slate-100 dark:bg-slate-900">
                <div className="animate-pulse flex flex-col items-center">
                  <div className="h-12 w-12 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center mb-2">
                    <span className="text-indigo-600 dark:text-indigo-400 font-bold">3D</span>
                  </div>
                  <span className="text-sm text-slate-500">Loading model...</span>
                </div>
              </div>
            {/* @ts-ignore */}
            </model-viewer>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-slate-400">
              No 3D model available
            </div>
          )}
          
          <div className="absolute bottom-4 right-4 bg-white/90 dark:bg-black/90 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-lg border border-slate-200 dark:border-slate-800 flex items-center text-xs font-medium">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 mr-2 animate-pulse"></span>
            Interactive 3D
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-bold tracking-tight mb-1">{item.itemName}</h1>
              <p className="text-slate-500 dark:text-slate-400 text-sm">{item.description}</p>
            </div>
            <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
              ৳{item.price.toFixed(2)}
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-start space-x-3">
              <div className="mt-0.5 bg-amber-100 dark:bg-amber-900/30 p-2 rounded-lg text-amber-600 dark:text-amber-400">
                <Info className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-sm mb-1">Ingredients</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {Array.isArray(item.ingredients) ? item.ingredients.join(', ') : (item.ingredients || 'Not specified')}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="mt-0.5 bg-emerald-100 dark:bg-emerald-900/30 p-2 rounded-lg text-emerald-600 dark:text-emerald-400">
                <Leaf className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-sm mb-1">Nutrition Information</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {typeof item.nutrition === 'object' ? Object.entries(item.nutrition).map(([k, v]) => `${k}: ${v}`).join(', ') : (item.nutrition || 'Not specified')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Navigation (Native App Style) */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 pb-safe">
        <div className="flex justify-around items-center h-16 max-w-md mx-auto px-4">
          <button className="flex flex-col items-center justify-center w-full text-indigo-600 dark:text-indigo-400">
            <Info className="h-6 w-6 mb-1" />
            <span className="text-[10px] font-medium">Details</span>
          </button>
          <button className="flex flex-col items-center justify-center w-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors">
            <div className="h-6 w-6 mb-1 rounded-full border-2 border-current flex items-center justify-center">
              <span className="text-[10px] font-bold">AR</span>
            </div>
            <span className="text-[10px] font-medium">View in Space</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
