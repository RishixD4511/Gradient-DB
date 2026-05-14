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
      const formData = new FormData();
      formData.append('file', file);
      formData.append('name', newName);

      // Upload to Cloudinary via Server Action
      const result = await uploadToCloudinary(formData);
      
      // Save metadata to Firestore GradientDB
      await addDoc(collection(db, 'assets'), {
        name: `${newName}.${result.format}`,
        url: result.url,
        createdAt: serverTimestamp(),
        originalName: file.name,
        type: file.type,
        provider: 'cloudinary',
        publicId: result.publicId
      });

      setFile(null);
      setNewName('');
      if (onUploadComplete) onUploadComplete();
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Upload failed. Check console for details.');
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
