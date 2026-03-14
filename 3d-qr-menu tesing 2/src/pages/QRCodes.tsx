import React, { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { db, MenuItem } from '../lib/db';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Download, Share2, QrCode as QrCodeIcon } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

export default function QRCodes() {
  const { user } = useAuth();
  const [items, setItems] = useState<MenuItem[]>([]);

  useEffect(() => {
    if (user) {
      db.getMenuItemsByRestaurant(user.id).then(setItems);
    }
  }, [user]);

  const handleDownload = (id: string, name: string) => {
    const svg = document.getElementById(`qr-${id}`);
    if (!svg) return;
    
    // Simple download logic for SVG
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx?.drawImage(img, 0, 0);
      const pngFile = canvas.toDataURL("image/png");
      const downloadLink = document.createElement("a");
      downloadLink.download = `qr-${name.replace(/\s+/g, '-').toLowerCase()}.png`;
      downloadLink.href = `${pngFile}`;
      downloadLink.click();
    };
    img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">QR Codes</h2>
        <p className="text-slate-500 dark:text-slate-400">Download and share QR codes for your menu items.</p>
      </div>

      {items.length === 0 ? (
        <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed">
          <div className="h-12 w-12 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center mb-4">
            <QrCodeIcon className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
          </div>
          <CardTitle className="mb-2">No QR codes available</CardTitle>
          <CardDescription className="mb-6">
            Add a menu item first to generate its QR code.
          </CardDescription>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => {
            const viewUrl = `${window.location.origin}/view/${item.id}`;
            return (
              <Card key={item.id} className="flex flex-col items-center text-center p-6">
                <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800 mb-4">
                  <QRCodeSVG 
                    id={`qr-${item.id}`}
                    value={viewUrl} 
                    size={160}
                    level="H"
                    includeMargin={true}
                  />
                </div>
                <CardTitle className="text-lg mb-1">{item.itemName}</CardTitle>
                <CardDescription className="mb-6">৳{item.price.toFixed(2)}</CardDescription>
                
                <div className="flex w-full gap-2 mt-auto">
                  <Button variant="outline" className="flex-1" onClick={() => handleDownload(item.id, item.itemName)}>
                    <Download className="mr-2 h-4 w-4" /> Download
                  </Button>
                  <Button variant="outline" size="icon" onClick={() => navigator.clipboard.writeText(viewUrl)}>
                    <Share2 className="h-4 w-4" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
