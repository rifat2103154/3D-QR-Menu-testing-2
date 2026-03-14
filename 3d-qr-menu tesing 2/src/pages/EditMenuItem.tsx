import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { db, MenuItem } from '../lib/db';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { ArrowLeft, Upload } from 'lucide-react';

export default function EditMenuItem() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modelFile, setModelFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const [formData, setFormData] = useState({
    itemName: '',
    description: '',
    price: '',
    ingredients: '',
    nutrition: '',
    modelUrl: '',
  });

  useEffect(() => {
    const loadItem = async () => {
      if (!id) return;
      const item = await db.getMenuItem(id);
      if (item && item.restaurantId === user?.id) {
        setFormData({
          itemName: item.itemName || '',
          description: item.description || '',
          price: item.price?.toString() || '',
          ingredients: Array.isArray(item.ingredients) ? item.ingredients.join(', ') : (item.ingredients || ''),
          nutrition: typeof item.nutrition === 'object' ? JSON.stringify(item.nutrition) : (item.nutrition || ''),
          modelUrl: item.modelUrl || '',
        });
      } else {
        navigate('/dashboard/items');
      }
      setIsLoading(false);
    };
    loadItem();
  }, [id, user, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setModelFile(e.target.files[0]);
    }
  };

      const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !id) return;

    setIsSubmitting(true);

    try {
      let modelUrl = formData.modelUrl;
      if (modelFile) {
        try {
          modelUrl = await db.uploadFile(user.id, 'menu', id, modelFile, formData.modelUrl);
        } catch (uploadError) {
          console.error('Upload error:', uploadError);
          alert('Failed to upload 3D model. Please try again.');
          setIsSubmitting(false);
          return;
        }
      }

      const existingItem = await db.getMenuItem(id);
      if (!existingItem) throw new Error('Item not found');

      let parsedNutrition: any = {};
      try {
        parsedNutrition = JSON.parse(formData.nutrition);
      } catch (e) {
        parsedNutrition = { info: formData.nutrition };
      }

      const updatedItem: MenuItem = {
        ...existingItem,
        itemName: formData.itemName,
        description: formData.description,
        price: parseFloat(formData.price),
        ingredients: formData.ingredients.split(',').map(i => i.trim()).filter(Boolean),
        nutrition: parsedNutrition,
        modelUrl,
      };

      await db.saveMenuItem(updatedItem);
      navigate('/dashboard/items');
    } catch (error) {
      console.error('Failed to update menu item:', error);
      alert('Failed to update menu item. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="flex items-center space-x-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Edit Menu Item</h2>
          <p className="text-slate-500 dark:text-slate-400">Update your 3D food model entry.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Item Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="itemName">Food Name</label>
                <Input id="itemName" name="itemName" required value={formData.itemName} onChange={handleChange} placeholder="e.g. Classic Cheeseburger" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="price">Price (৳)</label>
                <Input id="price" name="price" type="number" step="0.01" required value={formData.price} onChange={handleChange} placeholder="1200" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="description">Description</label>
              <textarea 
                id="description" 
                name="description" 
                required 
                value={formData.description} 
                onChange={handleChange} 
                className="flex min-h-[80px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-800 dark:bg-slate-950 dark:placeholder:text-slate-400"
                placeholder="A delicious classic cheeseburger with..."
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="ingredients">Ingredients (comma separated)</label>
              <textarea 
                id="ingredients" 
                name="ingredients" 
                value={formData.ingredients} 
                onChange={handleChange} 
                className="flex min-h-[80px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-800 dark:bg-slate-950 dark:placeholder:text-slate-400"
                placeholder="Beef patty, cheddar cheese, lettuce, tomato, brioche bun..."
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="nutrition">Nutrition Information (JSON format)</label>
              <Input id="nutrition" name="nutrition" value={formData.nutrition} onChange={handleChange} placeholder='{"calories": 550, "protein": "30g"}' />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">3D Model (GLB/GLTF)</label>
              <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors cursor-pointer relative">
                <input 
                  type="file" 
                  accept=".glb,.gltf" 
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="flex flex-col items-center justify-center space-y-2">
                  <div className="h-12 w-12 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center">
                    <Upload className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <p className="text-sm font-medium">
                    {modelFile ? modelFile.name : (formData.modelUrl ? 'Click to replace existing model' : 'Click to upload or drag and drop')}
                  </p>
                  <p className="text-xs text-slate-500">GLB or GLTF files</p>
                </div>
              </div>
            </div>

            <div className="pt-4 flex justify-end space-x-4">
              <Button type="button" variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Saving...' : 'Update Menu Item'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
