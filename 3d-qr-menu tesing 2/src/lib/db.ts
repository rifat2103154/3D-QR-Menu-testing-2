import { supabase } from '../supabaseClient';

export const getDB = () => {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('DemoFilesDB', 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore('files');
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

export const saveFileToIDB = async (id: string, file: File) => {
  const db = await getDB();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction('files', 'readwrite');
    tx.objectStore('files').put(file, id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
};

export const getFileFromIDB = async (id: string): Promise<File | null> => {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('files', 'readonly');
    const request = tx.objectStore('files').get(id);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(tx.error);
  });
};

export const deleteFileFromIDB = async (id: string): Promise<void> => {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('files', 'readwrite');
    tx.objectStore('files').delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
};

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export type Role = 'restaurant' | 'admin' | 'super_admin';
export type Plan = 'Free' | 'Basic' | 'Pro' | 'Enterprise';

export interface User {
  id: string;
  restaurantName: string;
  ownerName: string;
  ownerEmail: string;
  subscriptionPlan: Plan;
  totalScans: number;
  scansLeft: number;
  createdAt: number;
  email: string;
  name: string;
  role: Role;
  accountStatus?: 'active' | 'suspended';
  lastLogin?: number;
}

export interface AdminUser {
  id: string;
  adminId: string;
  email: string;
  role: 'super_admin' | 'admin';
  createdAt: number;
  status: 'active' | 'disabled';
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  itemName: string;
  description: string;
  price: number;
  ingredients: string[];
  nutrition: {
    calories: number;
    protein: number;
    fat: number;
    carbs: number;
  };
  modelUrl: string;
  scans: number;
  activeStatus: boolean;
  createdAt: number;
}

export interface ScanRecord {
  id: string;
  itemId: string;
  restaurantId: string;
  timestamp: number;
  deviceType?: string;
}

// Helper to convert DB snake_case to camelCase
const toCamelCase = (obj: any): any => {
  if (Array.isArray(obj)) {
    return obj.map(v => toCamelCase(v));
  } else if (obj !== null && obj.constructor === Object) {
    return Object.keys(obj).reduce((result, key) => {
      const camelKey = key.replace(/_([a-z])/g, (g) => g[1].toUpperCase());
      result[camelKey] = toCamelCase(obj[key]);
      return result;
    }, {} as any);
  }
  return obj;
};

// Helper to convert camelCase to DB snake_case
const toSnakeCase = (obj: any): any => {
  if (Array.isArray(obj)) {
    return obj.map(v => toSnakeCase(v));
  } else if (obj !== null && obj.constructor === Object) {
    return Object.keys(obj).reduce((result, key) => {
      const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
      result[snakeKey] = toSnakeCase(obj[key]);
      return result;
    }, {} as any);
  }
  return obj;
};

export const db = {
  init: async () => {
    // No longer needed for Supabase
  },

  subscribeToUsers: (callback: (users: User[]) => void, onError?: (error: Error) => void) => {
    const fetchUsers = async () => {
      const { data, error } = await supabase.from('users').select('*');
      if (error && onError) onError(new Error(error.message));
      else if (data) callback(toCamelCase(data));
    };
    fetchUsers();

    const subscription = supabase
      .channel('users_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'users' }, fetchUsers)
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  },

  subscribeToMenuItems: (callback: (items: MenuItem[]) => void, onError?: (error: Error) => void) => {
    if (localStorage.getItem('demo_user')) {
      const demoUser = JSON.parse(localStorage.getItem('demo_user') || '{}');
      const fetchDemoItems = () => {
        const items = JSON.parse(localStorage.getItem('demo_menu_items') || '[]').filter((i: MenuItem) => i.restaurantId === demoUser.id);
        callback(items);
      };
      fetchDemoItems();
      // Poll for changes since we don't have real-time subscriptions for localStorage
      const interval = setInterval(fetchDemoItems, 2000);
      return () => clearInterval(interval);
    }

    const fetchItems = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      
      const { data, error } = await supabase
        .from('menu_items')
        .select('*')
        .eq('restaurant_id', session.user.id);
        
      if (error && onError) onError(new Error(error.message));
      else if (data) callback(toCamelCase(data));
    };
    fetchItems();

    const subscription = supabase
      .channel('menu_items_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'menu_items' }, fetchItems)
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  },

  subscribeToScans: (callback: (scans: ScanRecord[]) => void, onError?: (error: Error) => void) => {
    if (localStorage.getItem('demo_user')) {
      const demoUser = JSON.parse(localStorage.getItem('demo_user') || '{}');
      const fetchDemoScans = () => {
        const scans = JSON.parse(localStorage.getItem('demo_scans') || '[]').filter((s: ScanRecord) => s.restaurantId === demoUser.id);
        callback(scans);
      };
      fetchDemoScans();
      const interval = setInterval(fetchDemoScans, 2000);
      return () => clearInterval(interval);
    }

    const fetchScans = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      
      const { data, error } = await supabase
        .from('scan_records')
        .select('*')
        .eq('restaurant_id', session.user.id);
        
      if (error && onError) onError(new Error(error.message));
      else if (data) callback(toCamelCase(data));
    };
    fetchScans();

    const subscription = supabase
      .channel('scan_records_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'scan_records' }, fetchScans)
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  },

  getUser: async (id: string): Promise<User | undefined> => {
    if (localStorage.getItem('demo_user')) {
      const demoUser = JSON.parse(localStorage.getItem('demo_user') || '{}');
      if (demoUser.id === id) return demoUser;
    }
    const { data, error } = await supabase.from('users').select('*').eq('id', id).single();
    if (error || !data) return undefined;
    return toCamelCase(data);
  },

  getUserByEmail: async (email: string): Promise<User | undefined> => {
    const { data, error } = await supabase.from('users').select('*').eq('email', email).single();
    if (error || !data) return undefined;
    return toCamelCase(data);
  },

  saveUser: async (user: User) => {
    if (localStorage.getItem('demo_user')) {
      localStorage.setItem('demo_user', JSON.stringify(user));
      return;
    }
    const dbUser = toSnakeCase(user);
    // Convert timestamps to ISO strings if needed, or let DB handle it if they are numbers
    if (typeof dbUser.created_at === 'number') {
      dbUser.created_at = new Date(dbUser.created_at).toISOString();
    }
    if (typeof dbUser.last_login === 'number') {
      dbUser.last_login = new Date(dbUser.last_login).toISOString();
    }
    
    const { error } = await supabase.from('users').upsert(dbUser);
    if (error) throw new Error(error.message);
  },

  deleteUser: async (id: string) => {
    const { error } = await supabase.from('users').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },

  getAdmin: async (id: string): Promise<AdminUser | undefined> => {
    const { data, error } = await supabase.from('admin_users').select('*').eq('id', id).single();
    if (error || !data) return undefined;
    return toCamelCase(data);
  },

  saveAdmin: async (admin: AdminUser) => {
    const dbAdmin = toSnakeCase(admin);
    if (typeof dbAdmin.created_at === 'number') {
      dbAdmin.created_at = new Date(dbAdmin.created_at).toISOString();
    }
    const { error } = await supabase.from('admin_users').upsert(dbAdmin);
    if (error) throw new Error(error.message);
  },

  deleteAdmin: async (id: string) => {
    const { error } = await supabase.from('admin_users').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },

  getAdmins: async (): Promise<AdminUser[]> => {
    const { data, error } = await supabase.from('admin_users').select('*');
    if (error) throw new Error(error.message);
    return toCamelCase(data || []);
  },

  getMenuItems: async (): Promise<MenuItem[]> => {
    const { data, error } = await supabase.from('menu_items').select('*');
    if (error) throw new Error(error.message);
    return toCamelCase(data || []);
  },

  getMenuItemsByRestaurant: async (restaurantId: string): Promise<MenuItem[]> => {
    if (localStorage.getItem('demo_user')) {
      return JSON.parse(localStorage.getItem('demo_menu_items') || '[]').filter((i: MenuItem) => i.restaurantId === restaurantId);
    }
    const { data, error } = await supabase.from('menu_items').select('*').eq('restaurant_id', restaurantId);
    if (error) throw new Error(error.message);
    return toCamelCase(data || []);
  },

  getMenuItem: async (id: string): Promise<MenuItem | undefined> => {
    if (localStorage.getItem('demo_user')) {
      return JSON.parse(localStorage.getItem('demo_menu_items') || '[]').find((i: MenuItem) => i.id === id);
    }
    const { data, error } = await supabase.from('menu_items').select('*').eq('id', id).single();
    if (error || !data) return undefined;
    return toCamelCase(data);
  },

  saveMenuItem: async (item: MenuItem) => {
    if (localStorage.getItem('demo_user')) {
      const demoItems = JSON.parse(localStorage.getItem('demo_menu_items') || '[]');
      const existingIndex = demoItems.findIndex((i: MenuItem) => i.id === item.id);
      if (existingIndex >= 0) {
        demoItems[existingIndex] = item;
      } else {
        demoItems.push(item);
      }
      localStorage.setItem('demo_menu_items', JSON.stringify(demoItems));
      return;
    }

    const dbItem = toSnakeCase(item);
    if (typeof dbItem.created_at === 'number') {
      dbItem.created_at = new Date(dbItem.created_at).toISOString();
    }
    
    // If it's a new item, we might not have an ID yet, or we generated a random one.
    // Supabase will use the provided UUID or generate one if omitted.
    const { error } = await supabase.from('menu_items').upsert(dbItem);
    if (error) throw new Error(error.message);
  },

  deleteMenuItem: async (id: string) => {
    if (localStorage.getItem('demo_user')) {
      const demoItems = JSON.parse(localStorage.getItem('demo_menu_items') || '[]');
      const itemToDelete = demoItems.find((i: MenuItem) => i.id === id);
      if (itemToDelete?.modelUrl?.startsWith('demo-file:')) {
        await deleteFileFromIDB(itemToDelete.modelUrl);
      }
      localStorage.setItem('demo_menu_items', JSON.stringify(demoItems.filter((i: MenuItem) => i.id !== id)));
      return;
    }
    const { data: item } = await supabase.from('menu_items').select('model_url').eq('id', id).single();
    if (item?.model_url && !item.model_url.startsWith('http')) {
      await supabase.storage.from('app-files').remove([item.model_url]);
    }
    const { error } = await supabase.from('menu_items').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },

  uploadFile: async (userId: string, featureName: string, itemId: string, file: File, oldPath?: string): Promise<string> => {
    if (localStorage.getItem('demo_user')) {
      if (oldPath?.startsWith('demo-file:')) {
        await deleteFileFromIDB(oldPath);
      }
      const fileId = `demo-file:${itemId}-${Date.now()}`;
      await saveFileToIDB(fileId, file);
      return fileId;
    }
    const fileExt = file.name.split('.').pop();
    const uuid = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
    const filePath = `${userId}/${featureName}/${itemId}/${uuid}.${fileExt}`;
    
    const { error } = await supabase.storage
      .from('app-files')
      .upload(filePath, file, { upsert: true });
      
    if (error) throw new Error(error.message);
    
    if (oldPath && !oldPath.startsWith('http') && !oldPath.startsWith('blob:')) {
      await supabase.storage.from('app-files').remove([oldPath]);
    }
      
    return filePath;
  },

  getAllScans: async (): Promise<ScanRecord[]> => {
    const { data, error } = await supabase.from('scan_records').select('*');
    if (error) throw new Error(error.message);
    return toCamelCase(data || []);
  },

  incrementScan: async (itemId: string, deviceType?: string) => {
    // 1. Get the menu item
    const { data: item, error: itemError } = await supabase
      .from('menu_items')
      .select('restaurant_id, scans')
      .eq('id', itemId)
      .single();
      
    if (itemError || !item) return false;

    // 2. Get the restaurant
    const { data: restaurant, error: restError } = await supabase
      .from('users')
      .select('total_scans, scans_left')
      .eq('id', item.restaurant_id)
      .single();
      
    if (restError || !restaurant) return false;

    // 3. Update menu item scans
    await supabase
      .from('menu_items')
      .update({ scans: item.scans + 1 })
      .eq('id', itemId);

    // 4. Update restaurant scans
    await supabase
      .from('users')
      .update({ 
        total_scans: restaurant.total_scans + 1,
        scans_left: restaurant.scans_left - 1
      })
      .eq('id', item.restaurant_id);

    // 5. Insert scan record
    await supabase
      .from('scan_records')
      .insert({
        item_id: itemId,
        restaurant_id: item.restaurant_id,
        device_type: deviceType || 'unknown'
      });

    return true;
  },
  
  getPlanLimit: (plan: Plan): number => {
    switch (plan) {
      case 'Free': return 50;
      case 'Basic': return 200;
      case 'Pro': return 5000;
      case 'Enterprise': return 999999999;
      default: return 50;
    }
  }
};
