'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { Copy, ExternalLink, Trash2, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ImageList() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    const q = query(collection(db, 'assets'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setImages(docs);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const getOptimizedUrl = (url) => {
    if (!url.includes('cloudinary')) return url;
    // Insert q_auto,f_auto transformation into Cloudinary URL
    return url.replace('/upload/', '/upload/q_auto,f_auto/');
  };

  const copyToClipboard = (url, id) => {
    const optimizedUrl = getOptimizedUrl(url);
    navigator.clipboard.writeText(optimizedUrl);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem' }}>
        <p>Loading assets...</p>
      </div>
    );
  }

  return (
    <div className="image-grid">
      {images.map((img) => (
        <motion.div 
          layout
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          key={img.id} 
          className="glass-card image-card"
          style={{ padding: '1rem' }}
        >
          <img src={getOptimizedUrl(img.url)} alt={img.name} className="image-preview" />
          <h4 style={{ fontSize: '0.9rem', marginBottom: '0.5rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {img.name}
          </h4>
          <div className="link-box">
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{getOptimizedUrl(img.url)}</span>
            <button 
              className="copy-btn" 
              onClick={() => copyToClipboard(img.url, img.id)}
              style={{ color: copiedId === img.id ? '#10b981' : '#fff' }}
            >
              {copiedId === img.id ? <CheckCircle2 size={16} /> : <Copy size={16} />}
            </button>
          </div>
          <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.5rem' }}>
            <a 
              href={getOptimizedUrl(img.url)} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="btn-primary" 
              style={{ padding: '4px 8px', fontSize: '0.8rem', background: 'rgba(255,255,255,0.1)' }}
            >
              <ExternalLink size={14} /> View
            </a>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
