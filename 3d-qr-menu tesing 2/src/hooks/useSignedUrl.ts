import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { getFileFromIDB } from '../lib/db';

export function useSignedUrl(path: string | undefined | null) {
  const [url, setUrl] = useState<string | null>(() => {
    if (path?.startsWith('http') || path?.startsWith('data:') || path?.startsWith('blob:')) return path;
    return null;
  });

  useEffect(() => {
    if (!path) {
      setUrl(null);
      return;
    }

    // If it's already a full URL (e.g. placeholder or external link), just use it
    if (path.startsWith('http') || path.startsWith('data:') || path.startsWith('blob:')) {
      setUrl(path);
      return;
    }

    if (path.startsWith('demo-file:')) {
      getFileFromIDB(path).then(file => {
        if (file) {
          setUrl(URL.createObjectURL(file));
        } else {
          setUrl(null);
        }
      });
      return;
    }

    const fetchUrl = async () => {
      const { data, error } = await supabase.storage
        .from('app-files')
        .createSignedUrl(path, 60 * 60); // 1 hour expiry

      if (error) {
        console.error('Error fetching signed URL:', error);
        setUrl(null);
      } else {
        setUrl(data.signedUrl);
      }
    };

    fetchUrl();
  }, [path]);

  return url;
}
