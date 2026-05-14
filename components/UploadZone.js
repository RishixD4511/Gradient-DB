'use client';

import { useState, useRef } from 'react';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { uploadToCloudinary } from '@/lib/actions';
import { Upload, X, Check, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function UploadZone({ onUploadComplete }) {
  const [file, setFile] = useState(null);
  const [newName, setNewName] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      setNewName(selected.name.split('.').slice(0, -1).join('.').replace(/[^a-zA-Z0-9]/g, '_'));
    }
  };

  const handleUpload = async () => {
    if (!file || !newName) return;

    setUploading(true);
    try {
      // 1. Get signature for secure upload
      const timestamp = Math.round(new Date().getTime() / 1000);
      const paramsToSign = {
        timestamp,
        public_id: newName,
        folder: 'gradient-cdn',
      };

      const signResponse = await fetch('/api/upload/sign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paramsToSign }),
      });

      if (!signResponse.ok) throw new Error('Failed to get upload signature');
      const { signature, apiKey, cloudName } = await signResponse.json();

      // 2. Upload directly to Cloudinary
      const formData = new FormData();
      formData.append('file', file);
      formData.append('api_key', apiKey);
      formData.append('timestamp', timestamp);
      formData.append('signature', signature);
      formData.append('public_id', newName);
      formData.append('folder', 'gradient-cdn');

      const cloudinaryResponse = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`,
        {
          method: 'POST',
          body: formData,
        }
      );

      if (!cloudinaryResponse.ok) {
        const errorData = await cloudinaryResponse.json();
        throw new Error(errorData.error?.message || 'Cloudinary upload failed');
      }

      const result = await cloudinaryResponse.json();
      
      // 3. Save metadata to Firestore GradientDB
      await addDoc(collection(db, 'assets'), {
        name: `${newName}.${result.format}`,
        url: result.secure_url,
        createdAt: serverTimestamp(),
        originalName: file.name,
        type: file.type,
        provider: 'cloudinary',
        publicId: result.public_id
      });

      setFile(null);
      setNewName('');
      if (onUploadComplete) onUploadComplete();
    } catch (error) {
      console.error('Upload failed:', error);
      alert(`Upload failed: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="glass-card">
      <AnimatePresence mode="wait">
        {!file ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="upload-zone"
            onClick={() => fileInputRef.current.click()}
          >
            <input 
              type="file" 
              hidden 
              ref={fileInputRef} 
              onChange={handleFileSelect}
              accept="image/*"
            />
            <Upload size={48} style={{ marginBottom: '1rem', color: '#7c3aed' }} />
            <h3>Drop your asset here</h3>
            <p>Direct upload to Cloudinary Edge</p>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="rename-box"
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h3>Asset Configuration</h3>
              <button onClick={() => setFile(null)} className="copy-btn"><X /></button>
            </div>
            
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                CDN File Name
              </label>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <input 
                  type="text" 
                  value={newName} 
                  onChange={(e) => setNewName(e.target.value)}
                  style={{
                    flex: 1,
                    background: 'rgba(0,0,0,0.3)',
                    border: '1px solid var(--glass-border)',
                    padding: '0.75rem',
                    borderRadius: '10px',
                    color: '#fff',
                    outline: 'none',
                    fontSize: '1rem'
                  }}
                />
              </div>
            </div>

            <button 
              className="btn-primary" 
              style={{ width: '100%', justifyContent: 'center' }} 
              onClick={handleUpload}
              disabled={uploading}
            >
              {uploading ? (
                <><Loader2 className="animate-spin" size={18} /> Processing...</>
              ) : (
                <><Check size={18} /> Deploy to CDN</>
              )}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
