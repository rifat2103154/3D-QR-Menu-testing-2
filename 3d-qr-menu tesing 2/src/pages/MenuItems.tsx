import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { db, MenuItem } from '../lib/db';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Plus, Trash2, Edit, Eye, UtensilsCrossed } from 'lucide-react';

export default function MenuItems() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      db.getMenuItemsByRestaurant(user.id).then(setItems);
    }
  }, [user]);

  const confirmDelete = async () => {
    if (itemToDelete) {
      await db.deleteMenuItem(itemToDelete);
      setItems(items.filter(i => i.id !== itemToDelete));
      setItemToDelete(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Menu Items</h2>
          <p className="text-slate-500 dark:text-slate-400">Manage your 3D food models and details.</p>
        </div>
        <Link to="/dashboard/items/add">
          <Button>
            <Plus className="mr-2 h-4 w-4" /> Add Item
          </Button>
        </Link>
      </div>

      {items.length === 0 ? (
        <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed">
          <div className="h-12 w-12 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center mb-4">
            <UtensilsCrossed className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
          </div>
          <CardTitle className="mb-2">No menu items yet</CardTitle>
          <CardDescription className="mb-6">
            Add your first 3D food model to generate a QR code.
          </CardDescription>
          <Link to="/dashboard/items/add">
            <Button>Add Menu Item</Button>
          </Link>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => (
            <Card 
              key={item.id} 
              className="flex flex-col overflow-hidden cursor-pointer hover:shadow-md transition-shadow group"
              onClick={() => window.open(`/view/${item.id}`, '_blank')}
            >
              <div className="aspect-video bg-slate-100 dark:bg-slate-800 flex items-center justify-center relative">
                {item.modelUrl ? (
                  <div className="absolute inset-0 flex items-center justify-center bg-slate-200 dark:bg-slate-700">
                    <span className="text-xs text-slate-500 font-medium">3D Model</span>
                  </div>
                ) : (
                  <span className="text-slate-400">No Model</span>
                )}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <Button size="icon" variant="outline" className="h-8 w-8 rounded-full border-white/20 bg-white/10 text-white hover:bg-white/20">
                    <Eye className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <CardHeader className="p-4 pb-2">
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg line-clamp-1 group-hover:text-indigo-600 transition-colors">{item.itemName}</CardTitle>
                  <span className="font-semibold text-indigo-600 dark:text-indigo-400">৳{item.price.toFixed(2)}</span>
                </div>
                <CardDescription className="line-clamp-2 text-xs">{item.description}</CardDescription>
              </CardHeader>
              <CardContent className="p-4 pt-2 flex-1">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-medium text-slate-700 dark:text-slate-300">Scans:</span> {item.scans}
                </div>
              </CardContent>
              <CardFooter 
                className="p-4 pt-0 flex justify-between border-t border-slate-100 dark:border-slate-800 mt-auto pt-4"
                onClick={(e) => e.stopPropagation()}
              >
                <Button variant="ghost" size="sm" className="text-slate-500 hover:text-indigo-600" onClick={() => navigate(`/dashboard/items/edit/${item.id}`)}>
                  <Edit className="mr-2 h-4 w-4" /> Edit
                </Button>
                <Button variant="ghost" size="sm" className="text-slate-500 hover:text-red-600" onClick={() => setItemToDelete(item.id)}>
                  <Trash2 className="mr-2 h-4 w-4" /> Delete
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {itemToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Delete Menu Item</CardTitle>
              <CardDescription>
                Are you sure you want to delete this menu item? This action cannot be undone.
              </CardDescription>
            </CardHeader>
            <CardFooter className="flex justify-end space-x-2 pt-4">
              <Button variant="outline" onClick={() => setItemToDelete(null)}>
                Cancel
              </Button>
              <Button variant="danger" className="bg-red-600 hover:bg-red-700 text-white" onClick={confirmDelete}>
                Delete
              </Button>
            </CardFooter>
          </Card>
        </div>
      )}
    </div>
  );
}
