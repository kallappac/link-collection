"use client";
import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, addDoc, deleteDoc, doc, serverTimestamp, query, orderBy } from 'firebase/firestore';

const PALETTE = ['#5B5FEF', '#14B8A6', '#F59E0B', '#F0506E', '#3B82F6', '#8B5CF6', '#10B981', '#FB923C'];
const DEFAULT_CAT = 'General';

function hashColor(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) { h = (h * 31 + str.charCodeAt(i)) >>> 0; }
  return PALETTE[h % PALETTE.length];
}

function hexToRgba(hex, a) {
  const h = hex.replace('#', '');
  const r = parseInt(h.substring(0, 2), 16), g = parseInt(h.substring(2, 4), 16), b = parseInt(h.substring(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}

function initials(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function displayHost(url) {
  try { return new URL(url).host.replace(/^www\./, ''); } catch (e) { return url; }
}

export default function Dashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [items, setItems] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [toastMsg, setToastMsg] = useState('');
  
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [url, setUrl] = useState('');
  const [search, setSearch] = useState('');
  const [sortOrder, setSortOrder] = useState('new');
  const [showCatSuggestions, setShowCatSuggestions] = useState(false);

  useEffect(() => {
    // Commented out to bypass login for now
    // if (!loading && !user) {
    //   router.push('/login');
    // }
  }, [user, loading, router]);

  // Use a fallback user ID for demo purposes when not logged in
  const currentUserId = user?.uid || 'demo_user';

  useEffect(() => {
    const q = query(collection(db, `users/${currentUserId}/links`), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = [];
      snapshot.forEach(doc => {
        docs.push({ id: doc.id, ...doc.data() });
      });
      setItems(docs);
    }, (error) => {
      console.error("Firestore fetch error:", error);
    });
    return () => unsubscribe();
  }, [currentUserId]);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2200);
  };

  const handleAdd = async () => {
    const nName = name.trim();
    let nUrl = url.trim();
    const nCat = category.trim() || DEFAULT_CAT;
    
    if (!nName) { showToast('Give the project a name first'); return; }
    if (!nUrl) { showToast('Add a URL to save'); return; }
    if (!/^https?:\/\//i.test(nUrl)) nUrl = 'https://' + nUrl;

    try {
      await addDoc(collection(db, `users/${currentUserId}/links`), {
        name: nName,
        url: nUrl,
        category: nCat,
        createdAt: serverTimestamp()
      });
      setName('');
      setUrl('');
      setCategory('');
      showToast(`Added "${nName}"`);
    } catch (err) {
      console.error("Error adding document: ", err);
      showToast('Error saving link');
    }
  };

  const handleDelete = async (id, itemName) => {
    try {
      await deleteDoc(doc(db, `users/${currentUserId}/links`, id));
      showToast(`Removed "${itemName}"`);
    } catch (err) {
      console.error("Error deleting document: ", err);
      showToast('Error removing link');
    }
  };

  const copyUrl = (linkUrl) => {
    navigator.clipboard.writeText(linkUrl).then(() => {
      showToast('Copied to clipboard');
    }).catch(() => showToast('Could not copy — copy manually'));
  };

  const categories = useMemo(() => {
    const map = new Map();
    items.forEach(i => map.set(i.category, (map.get(i.category) || 0) + 1));
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = items.filter(i => 
      (activeCategory === 'all' || i.category === activeCategory) &&
      (!q || i.name.toLowerCase().includes(q) || i.url.toLowerCase().includes(q) || i.category.toLowerCase().includes(q))
    );
    list = [...list];
    if (sortOrder === 'new') list.sort((a, b) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0));
    if (sortOrder === 'old') list.sort((a, b) => (a.createdAt?.toMillis() || 0) - (b.createdAt?.toMillis() || 0));
    if (sortOrder === 'az') list.sort((a, b) => a.name.localeCompare(b.name));
    if (sortOrder === 'za') list.sort((a, b) => b.name.localeCompare(a.name));
    return list;
  }, [items, search, activeCategory, sortOrder]);

  if (loading) return null; // Only wait for initial load, allow rendering if no user

  return (
    <>
      <div className="aurora"></div>
      <div className="wrap">
        <div className="topbar">
          <div className="brand">
            <div className="brand-mark">
              <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round">
                <path d="M10 13a5 5 0 0 0 7.07 0l1.93-1.93a5 5 0 0 0-7.07-7.07L10.5 5.5"/>
                <path d="M14 11a5 5 0 0 0-7.07 0L4.99 12.93a5 5 0 0 0 7.07 7.07l1.5-1.5"/>
              </svg>
            </div>
            <span>LinkVault</span>
          </div>
          <div className="stat-pills">
            <div className="stat-pill"><b>{items.length}</b><span>links</span></div>
            <div className="stat-pill"><b>{categories.length}</b><span>categories</span></div>
          </div>
        </div>

        <h1 className="hero-title">Every project link,<br/>one clean directory.</h1>
        <p className="hero-sub">Save it once, label it by category, and find it again in seconds — no more scrolling through old tabs or chat history.</p>

        <div className="add-card">
          <div className="field">
            <label>Project name</label>
            <input type="text" placeholder="Client Portal — Staging" maxLength="60" value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>e.key==='Enter'&&handleAdd()} />
          </div>
          <div className="field">
            <label>Category</label>
            <input type="text" placeholder="Client work" maxLength="24" autoComplete="off" value={category} onChange={e=>setCategory(e.target.value)} onFocus={()=>setShowCatSuggestions(true)} onBlur={()=>setTimeout(()=>setShowCatSuggestions(false), 200)} onKeyDown={e=>e.key==='Enter'&&handleAdd()} />
            <div className="cat-swatch" style={{ background: hashColor(category.trim() || DEFAULT_CAT) }}></div>
            <div className={`cat-suggestions ${showCatSuggestions && categories.length > 0 ? 'show' : ''}`}>
              {categories.map(([cat]) => (
                <div key={cat} className="cat-chip-mini" onMouseDown={(e)=>{ e.preventDefault(); setCategory(cat); setShowCatSuggestions(false); }}>
                  <span className="sw" style={{ background: hashColor(cat) }}></span>{cat}
                </div>
              ))}
            </div>
          </div>
          <div className="field wide">
            <label>URL</label>
            <input type="text" placeholder="staging.clientportal.com" value={url} onChange={e=>setUrl(e.target.value)} onKeyDown={e=>e.key==='Enter'&&handleAdd()} />
          </div>
          <button className="btn-add" onClick={handleAdd}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Add link
          </button>
        </div>

        <div className="filters">
          <div className={`chip ${activeCategory==='all'?'active':''}`} style={activeCategory==='all'?{ '--cat-color':'#14161F' }: {}} onClick={()=>setActiveCategory('all')}>
            <span className="sw" style={{ background: 'currentColor' }}></span>All<span className="ct">{items.length}</span>
          </div>
          {categories.map(([cat, count]) => {
            const color = hashColor(cat);
            const isActive = activeCategory === cat;
            return (
              <div key={cat} className={`chip ${isActive?'active':''}`} style={{ '--cat-color': color }} onClick={()=>setActiveCategory(cat)}>
                <span className="sw" style={{ background: isActive ? '#fff' : color }}></span>{cat}<span className="ct">{count}</span>
              </div>
            );
          })}
        </div>

        <div className="toolbar">
          <div className="search">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input type="text" placeholder="Search projects, categories, or URLs…" value={search} onChange={e=>setSearch(e.target.value)} />
          </div>
          <select className="sortsel" value={sortOrder} onChange={e=>setSortOrder(e.target.value)}>
            <option value="new">Newest first</option>
            <option value="old">Oldest first</option>
            <option value="az">Name A–Z</option>
            <option value="za">Name Z–A</option>
          </select>
        </div>

        <div className="grid">
          {items.length === 0 ? (
            <div className="empty"><div className="glyph">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#5B5FEF" strokeWidth="1.8">
                <path d="M10 13a5 5 0 0 0 7.07 0l1.93-1.93a5 5 0 0 0-7.07-7.07L10.5 5.5"/>
                <path d="M14 11a5 5 0 0 0-7.07 0L4.99 12.93a5 5 0 0 0 7.07 7.07l1.5-1.5"/>
              </svg>
            </div><h4>No links yet</h4><p>Add your first project above and it'll show up here, organized by category.</p></div>
          ) : filteredItems.length === 0 ? (
            <div className="empty"><div className="glyph">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#5B5FEF" strokeWidth="1.8">
                <circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
            </div><h4>No matches</h4><p>Nothing matches this filter. Try a different search or category.</p></div>
          ) : (
            filteredItems.map((it, idx) => {
              const color = hashColor(it.category);
              const colorSoft = hexToRgba(color, 0.12);
              return (
                <a href={it.url.match(/^https?:\/\//i) ? it.url : `https://${it.url}`} target="_blank" rel="noopener noreferrer" key={it.id} className="card block" style={{ animationDelay: `${idx * 0.035}s`, '--cat-color': color, '--cat-color-soft': colorSoft }}>
                  <div className="card-actions">
                    <div className="icon-btn open-btn" title="Open" onClick={(e) => { e.preventDefault(); e.stopPropagation(); window.open(it.url.match(/^https?:\/\//i) ? it.url : `https://${it.url}`, '_blank', 'noopener noreferrer'); }}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                    </div>
                    <div className="icon-btn copy-btn" title="Copy" onClick={(e) => { e.preventDefault(); e.stopPropagation(); copyUrl(it.url); }}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                    </div>
                    <div className="icon-btn danger del-btn" title="Delete" onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleDelete(it.id, it.name); }}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
                    </div>
                  </div>
                  <div className="avatar" style={{ background: `linear-gradient(135deg, ${color}, color-mix(in srgb, ${color} 60%, #fff))` }}>{initials(it.name)}</div>
                  <div className="card-name" title={it.name}>{it.name}</div>
                  <div className="card-url" title={it.url}>{displayHost(it.url)}</div>
                  <div className="card-tag"><span className="sw" style={{ background: 'currentColor' }}></span>{it.category}</div>
                </a>
              );
            })
          )}
        </div>
      </div>
      <div className={`toast ${toastMsg ? 'show' : ''}`}>{toastMsg}</div>
    </>
  );
}
