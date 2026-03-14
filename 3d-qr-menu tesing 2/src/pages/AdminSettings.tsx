import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuth } from '../hooks/useAuth';
import { db, AdminUser } from '../lib/db';

export default function AdminSettings() {
  const { user } = useAuth();
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [newPassword, setNewPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');
  
  // New Admin state
  const [newAdminId, setNewAdminId] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [adminMsg, setAdminMsg] = useState('');
  const [deleteAdmin, setDeleteAdmin] = useState<AdminUser | null>(null);

  useEffect(() => {
    if (user?.role === 'super_admin') {
      loadAdmins();
    }
  }, [user]);

  const loadAdmins = async () => {
    try {
      const list = await db.getAdmins();
      setAdmins(list);
    } catch (error) {
      console.error("Failed to load admins:", error);
      setAdminMsg("Failed to load admins. Please check your permissions.");
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg('');
    if (!user) return;
    try {
      // Mock password update
      setPasswordMsg('Password updated successfully.');
      setNewPassword('');
    } catch (error: any) {
      setPasswordMsg(error.message || 'Failed to update password.');
    }
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminMsg('');
    try {
      const email = `${newAdminId}@admin.system`;
      
      await db.saveAdmin({
        id: Math.random().toString(36).substring(2, 15),
        adminId: newAdminId,
        email: email,
        role: 'admin', // new admins are regular admins, not super_admin
        createdAt: Date.now(),
        status: 'active'
      });

      setAdminMsg('Admin created successfully.');
      setNewAdminId('');
      setNewAdminPassword('');
      loadAdmins();
    } catch (error: any) {
      setAdminMsg(error.message || 'Failed to create admin.');
    }
  };

  const handleToggleStatus = async (admin: AdminUser) => {
    if (admin.id === user?.id) return; // Cannot disable self
    const updated = { ...admin, status: admin.status === 'active' ? 'disabled' : 'active' } as AdminUser;
    await db.saveAdmin(updated);
    loadAdmins();
  };

  const handleDeleteAdmin = async () => {
    if (!deleteAdmin) return;
    if (deleteAdmin.id === user?.id) return; // Cannot delete self
    try {
      await db.deleteAdmin(deleteAdmin.id);
      loadAdmins();
      setAdminMsg(`Admin ${deleteAdmin.adminId} deleted successfully.`);
      setDeleteAdmin(null);
    } catch (error: any) {
      setAdminMsg(error.message || 'Failed to delete admin.');
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <h1 className="text-3xl font-bold text-slate-900">Admin Settings</h1>

      <Card>
        <CardHeader>
          <CardTitle>Change Password</CardTitle>
          <CardDescription>Update your admin account password.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleChangePassword} className="space-y-4 max-w-sm">
            {passwordMsg && <div className="text-sm text-indigo-600">{passwordMsg}</div>}
            <div className="space-y-2">
              <label className="text-sm font-medium">New Password</label>
              <Input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            <Button type="submit">Update Password</Button>
          </form>
        </CardContent>
      </Card>

      {user?.role === 'super_admin' && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Create New Admin</CardTitle>
              <CardDescription>Add a new administrator to the platform.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateAdmin} className="space-y-4 max-w-sm">
                {adminMsg && <div className="text-sm text-indigo-600">{adminMsg}</div>}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Admin ID</label>
                  <Input
                    type="text"
                    required
                    value={newAdminId}
                    onChange={(e) => setNewAdminId(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Password</label>
                  <Input
                    type="password"
                    required
                    value={newAdminPassword}
                    onChange={(e) => setNewAdminPassword(e.target.value)}
                  />
                </div>
                <Button type="submit">Create Admin</Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Manage Admins</CardTitle>
              <CardDescription>View and manage all administrator accounts.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {admins.map(admin => (
                  <div key={admin.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <div className="font-medium">{admin.adminId}</div>
                      <div className="text-sm text-slate-500">Role: {admin.role} | Status: {admin.status}</div>
                    </div>
                    {admin.id !== user?.id && (
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          onClick={() => handleToggleStatus(admin)}
                        >
                          {admin.status === 'active' ? 'Disable' : 'Enable'}
                        </Button>
                        <Button 
                          variant="danger" 
                          onClick={() => setDeleteAdmin(admin)}
                        >
                          Delete
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
      {/* Delete Admin Modal */}
      {deleteAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl w-full max-w-md p-6 relative">
            <h3 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">Delete Admin</h3>
            <p className="text-slate-600 dark:text-slate-300 mb-6">
              Are you sure you want to delete admin <strong>{deleteAdmin.adminId}</strong>? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <Button variant="outline" onClick={() => setDeleteAdmin(null)}>Cancel</Button>
              <Button variant="danger" onClick={handleDeleteAdmin}>Delete Admin</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
