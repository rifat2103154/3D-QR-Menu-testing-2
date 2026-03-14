import React, { useEffect, useState } from 'react';
import { db, User, Plan, MenuItem } from '../lib/db';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Trash2, Edit, Search, Eye, Ban, CheckCircle, X } from 'lucide-react';
import { Input } from '../components/ui/Input';

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  
  const [viewUser, setViewUser] = useState<User | null>(null);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [deleteUser, setDeleteUser] = useState<User | null>(null);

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
      setMenuItems(allItems);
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

  const handleDelete = async () => {
    if (deleteUser) {
      await db.deleteUser(deleteUser.id);
      setDeleteUser(null);
    }
  };

  const handleToggleStatus = async (id: string, currentStatus?: 'active' | 'suspended') => {
    const user = await db.getUser(id);
    if (user) {
      user.accountStatus = currentStatus === 'suspended' ? 'active' : 'suspended';
      await db.saveUser(user);
    }
  };

  const handlePlanChange = async (id: string, plan: Plan) => {
    const user = await db.getUser(id);
    if (user) {
      user.subscriptionPlan = plan;
      // You might want to update scansLeft here based on the new plan
      await db.saveUser(user);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editUser) {
      await db.saveUser(editUser);
      setEditUser(null);
    }
  };

  const filteredUsers = users.filter(u => 
    u.restaurantName?.toLowerCase().includes(search.toLowerCase()) || 
    u.ownerEmail?.toLowerCase().includes(search.toLowerCase()) ||
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const formatDate = (timestamp?: number) => {
    if (!timestamp) return 'N/A';
    return new Date(timestamp).toLocaleDateString();
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Restaurants</h2>
          <p className="text-slate-500 dark:text-slate-400">Manage registered restaurant accounts.</p>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center space-x-2">
            <Search className="h-5 w-5 text-slate-400" />
            <Input 
              placeholder="Search by name or email..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-sm"
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
            <table className="w-full text-sm text-left min-w-[1000px]">
              <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 font-medium border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-4">Restaurant</th>
                  <th className="px-4 py-4">Owner</th>
                  <th className="px-4 py-4">Plan</th>
                  <th className="px-4 py-4">Scans</th>
                  <th className="px-4 py-4">Menu Items</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-4 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                      No restaurants found.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => {
                    const userItems = menuItems.filter(item => item.restaurantId === user.id);
                    const activeItemsCount = userItems.filter(item => item.activeStatus).length;

                    return (
                      <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                        <td className="px-4 py-4">
                          <div className="font-medium text-slate-900 dark:text-white">{user.restaurantName || user.name}</div>
                          <div className="text-xs text-slate-500">ID: {user.id.substring(0, 8)}...</div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="text-slate-900 dark:text-white">{user.ownerName || user.name}</div>
                          <div className="text-slate-500 dark:text-slate-400">{user.ownerEmail || user.email}</div>
                        </td>
                        <td className="px-4 py-4">
                          <select 
                            className="bg-transparent border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-sm capitalize focus:ring-2 focus:ring-indigo-500 outline-none"
                            value={user.subscriptionPlan || 'Free'}
                            onChange={(e) => handlePlanChange(user.id, e.target.value as Plan)}
                          >
                            <option value="Free">Free</option>
                            <option value="Basic">Basic</option>
                            <option value="Pro">Pro</option>
                            <option value="Enterprise">Enterprise</option>
                          </select>
                        </td>
                        <td className="px-4 py-4">
                          <div className="text-xs">Total: <span className="font-medium">{user.totalScans || 0}</span></div>
                          <div className="text-xs">Left: <span className="font-medium">{user.scansLeft || 0}</span></div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="text-xs">Total: <span className="font-medium">{userItems.length}</span></div>
                          <div className="text-xs">Active: <span className="font-medium">{activeItemsCount}</span></div>
                        </td>
                        <td className="px-4 py-4">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            user.accountStatus === 'suspended' 
                              ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' 
                              : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                          }`}>
                            {user.accountStatus === 'suspended' ? 'Suspended' : 'Active'}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-right">
                          <div className="flex items-center justify-end space-x-2">
                            <Button variant="ghost" size="sm" className="text-slate-500 hover:text-indigo-600" title="View Details" onClick={() => setViewUser(user)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" className="text-slate-500 hover:text-indigo-600" title="Edit Details" onClick={() => setEditUser(user)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className={`text-slate-500 ${user.accountStatus === 'suspended' ? 'hover:text-emerald-600' : 'hover:text-amber-600'}`}
                              title={user.accountStatus === 'suspended' ? 'Activate Account' : 'Suspend Account'}
                              onClick={() => handleToggleStatus(user.id, user.accountStatus)}
                            >
                              {user.accountStatus === 'suspended' ? <CheckCircle className="h-4 w-4" /> : <Ban className="h-4 w-4" />}
                            </Button>
                            <Button variant="ghost" size="sm" className="text-slate-500 hover:text-red-600" title="Delete Account" onClick={() => setDeleteUser(user)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* View User Modal */}
      {viewUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl w-full max-w-md p-6 relative">
            <button 
              onClick={() => setViewUser(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">Restaurant Details</h3>
            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-3 gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                <span className="text-slate-500 font-medium">Restaurant:</span>
                <span className="col-span-2 font-medium text-slate-900 dark:text-white">{viewUser.restaurantName || viewUser.name}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                <span className="text-slate-500 font-medium">Owner Name:</span>
                <span className="col-span-2">{viewUser.ownerName || viewUser.name}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                <span className="text-slate-500 font-medium">Owner Email:</span>
                <span className="col-span-2">{viewUser.ownerEmail || viewUser.email}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                <span className="text-slate-500 font-medium">Plan:</span>
                <span className="col-span-2 capitalize">{viewUser.subscriptionPlan || 'Free'}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                <span className="text-slate-500 font-medium">Status:</span>
                <span className="col-span-2 capitalize">{viewUser.accountStatus || 'active'}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                <span className="text-slate-500 font-medium">Total Scans:</span>
                <span className="col-span-2">{viewUser.totalScans || 0}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                <span className="text-slate-500 font-medium">Scans Left:</span>
                <span className="col-span-2">{viewUser.scansLeft || 0}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                <span className="text-slate-500 font-medium">Registered:</span>
                <span className="col-span-2">{formatDate(viewUser.createdAt)}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <span className="text-slate-500 font-medium">Last Login:</span>
                <span className="col-span-2">{formatDate(viewUser.lastLogin)}</span>
              </div>
            </div>
            <div className="mt-6 flex justify-end">
              <Button onClick={() => setViewUser(null)}>Close</Button>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl w-full max-w-md p-6 relative">
            <button 
              onClick={() => setEditUser(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">Edit Restaurant</h3>
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Restaurant Name</label>
                <Input 
                  value={editUser.restaurantName || editUser.name} 
                  onChange={(e) => setEditUser({...editUser, restaurantName: e.target.value})}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Owner Name</label>
                <Input 
                  value={editUser.ownerName || editUser.name} 
                  onChange={(e) => setEditUser({...editUser, ownerName: e.target.value})}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Owner Email</label>
                <Input 
                  value={editUser.ownerEmail || editUser.email} 
                  onChange={(e) => setEditUser({...editUser, ownerEmail: e.target.value})}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Plan</label>
                <select 
                  className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={editUser.subscriptionPlan || 'Free'}
                  onChange={(e) => setEditUser({...editUser, subscriptionPlan: e.target.value as Plan})}
                >
                  <option value="Free">Free</option>
                  <option value="Basic">Basic</option>
                  <option value="Pro">Pro</option>
                  <option value="Enterprise">Enterprise</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Scans Left</label>
                <Input 
                  type="number"
                  value={editUser.scansLeft || 0} 
                  onChange={(e) => setEditUser({...editUser, scansLeft: parseInt(e.target.value) || 0})}
                  required
                />
              </div>
              <div className="pt-4 flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setEditUser(null)}>Cancel</Button>
                <Button type="submit">Save Changes</Button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Delete User Modal */}
      {deleteUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl w-full max-w-md p-6 relative">
            <button 
              onClick={() => setDeleteUser(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">Delete Restaurant</h3>
            <p className="text-slate-600 dark:text-slate-300 mb-6">
              Are you sure you want to delete <strong>{deleteUser.restaurantName || deleteUser.name}</strong>? This will permanently delete their account, all menu items, and QR codes. This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <Button variant="outline" onClick={() => setDeleteUser(null)}>Cancel</Button>
              <Button variant="danger" onClick={handleDelete}>Delete Restaurant</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
