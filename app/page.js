'use client';

import { useState, useEffect } from 'react';
import { auth } from '@/lib/firebase';
import { signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged } from 'firebase/auth';
import UploadZone from '@/components/UploadZone';
import ImageList from '@/components/ImageList';
import { LogOut, Lock, Globe, Zap, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Home() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        if (user.email === 'contact@rishi.is-a.dev') {
          setUser(user);
          setError(null);
        } else {
          signOut(auth);
          setError('Access Denied: Unauthorized email address.');
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (err) {
      console.error(err);
      setError('Login failed. Please try again.');
    }
  };

  const handleLogout = () => signOut(auth);

  if (loading) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#050505' }}>
        <div className="animate-pulse" style={{ color: '#7c3aed', fontWeight: '700' }}>INITIALIZING SECURE SESSION...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <main style={{ height: '100vh', justifyContent: 'center', alignItems: 'center', textAlign: 'center', display: 'flex' }}>
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card" 
          style={{ maxWidth: '500px', width: '100%' }}
        >
          <div style={{ marginBottom: '2rem' }}>
            <div style={{ 
              width: '80px', 
              height: '80px', 
              background: 'linear-gradient(45deg, #7c3aed, #4f46e5)', 
              borderRadius: '24px', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              margin: '0 auto 1.5rem auto',
              boxShadow: '0 0 40px rgba(124, 58, 237, 0.4)'
            }}>
              <Lock size={40} color="white" />
            </div>
            <h1 style={{ fontSize: '2.5rem' }}>Secure <span style={{ color: '#7c3aed' }}>CDN</span></h1>
            <p>Authentication required for asset management.</p>
          </div>

          {error && (
            <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '1rem', borderRadius: '12px', color: '#ef4444', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
              <AlertCircle size={18} /> {error}
            </div>
          )}
          
          <button className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '1.25rem', fontSize: '1rem' }} onClick={handleLogin}>
            Authorize with Google
          </button>
          
          <p style={{ marginTop: '1.5rem', fontSize: '0.8rem', color: '#64748b' }}>
            Restricted to: <span style={{ color: '#a78bfa' }}>contact@rishi.is-a.dev</span>
          </p>
        </motion.div>
      </main>
    );
  }

  return (
    <main className="animate-fade">
      <nav className="nav">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ 
            width: '40px', 
            height: '40px', 
            background: 'linear-gradient(45deg, #7c3aed, #4f46e5)', 
            borderRadius: '12px', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center'
          }}>
            <Globe size={24} color="white" />
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', letterSpacing: '-0.02em' }}>
            Gradient<span style={{ color: '#7c3aed' }}>CDN</span>
          </h2>
        </div>

        <div className="user-badge">
          <img src={user.photoURL} alt={user.displayName} className="user-avatar" />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: '600' }}>{user.displayName}</span>
            <span style={{ fontSize: '0.6rem', color: '#94a3b8' }}>Administrator</span>
          </div>
          <button onClick={handleLogout} className="copy-btn" style={{ marginLeft: '0.5rem' }}>
            <LogOut size={16} color="#ef4444" />
          </button>
        </div>
      </nav>

      <section style={{ marginTop: '3rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '3rem' }}>
          <div>
            <h1>Asset Intelligence</h1>
            <p>Manage, rename and distribute high-performance image assets.</p>
          </div>
          <div className="glass-card" style={{ padding: '0.75rem 1.5rem', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '1rem' }}>
             <div style={{ textAlign: 'right' }}>
                <p style={{ fontSize: '0.6rem', textTransform: 'uppercase', color: '#64748b' }}>Network Status</p>
                <p style={{ fontSize: '0.9rem', fontWeight: '700', color: '#10b981' }}>Active</p>
             </div>
             <div style={{ width: '12px', height: '12px', background: '#10b981', borderRadius: '50%', boxShadow: '0 0 10px #10b981' }}></div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '3rem', alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <UploadZone />
            <div className="glass-card" style={{ background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.1), rgba(79, 70, 229, 0.1))' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <Zap size={20} color="#7c3aed" />
                <h3 style={{ fontSize: '1.1rem', fontWeight: '700' }}>Deployment Hub</h3>
              </div>
              <ul style={{ color: '#94a3b8', fontSize: '0.85rem', paddingLeft: '0', listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <li style={{ display: 'flex', gap: '0.75rem' }}>
                  <span style={{ color: '#7c3aed' }}>•</span>
                  <span>Assets are served via global edge network.</span>
                </li>
                <li style={{ display: 'flex', gap: '0.75rem' }}>
                  <span style={{ color: '#7c3aed' }}>•</span>
                  <span>Rename assets to optimize for search engine indexing.</span>
                </li>
                <li style={{ display: 'flex', gap: '0.75rem' }}>
                  <span style={{ color: '#7c3aed' }}>•</span>
                  <span>Permanent links are cached and immutable.</span>
                </li>
              </ul>
            </div>
          </div>
          
          <div className="glass-card" style={{ minHeight: '600px' }}>
            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '700' }}>Live Asset Library</h3>
              <p style={{ fontSize: '0.85rem' }}>All assets stored in GradientDB instance.</p>
            </div>
            <ImageList />
          </div>
        </div>
      </section>

      <footer style={{ marginTop: '6rem', paddingBottom: '3rem', textAlign: 'center', color: '#475569', fontSize: '0.75rem' }}>
        <p>&copy; {new Date().getFullYear()} Gradient Ecosystem &bull; High-Performance Asset Delivery &bull; v1.0.0</p>
      </footer>
    </main>
  );
}
