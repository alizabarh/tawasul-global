import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, Navigate, Link } from 'react-router-dom';
import { insforge } from './lib/insforge';
import Sidebar from './components/Sidebar';
import Feed from './components/Feed';
import RightSidebar from './components/RightSidebar';
import Profile from './pages/Profile';
import Messages from './pages/Messages';
import Admin from './pages/Admin';
import Auth from './pages/Auth';
import Explore from './pages/Explore';
import Notifications from './pages/Notifications';
import Settings from './pages/Settings';
import Followers from './pages/Followers';
import Security from './pages/Security';
import { Settings as SettingsIcon } from 'lucide-react';
import './App.css';

const ADMIN_EMAIL = 'alialializabarh@gmail.com';

function App() {
  const [session, setSession] = useState(null);
  const [dbUser, setDbUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const [notifCount, setNotifCount] = useState(0);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const fetchNotifCount = async (userId) => {
    if (!userId) return;
    try {
      const { data } = await insforge.database
        .from('notifications')
        .select('id')
        .eq('user_id', userId)
        .eq('is_read', false);
      setNotifCount((data || []).length);
    } catch (e) { console.error(e); }
  };

  useEffect(() => {
    const initSession = async () => {
        try {
            // SDK returns user directly, not wrapped in { data }
            const currentUser = await insforge.auth.getCurrentUser();
            if (currentUser) {
                setSession(currentUser);
                setIsAdmin(currentUser.email === ADMIN_EMAIL);
                const user = await syncUserRecord(currentUser);
                setDbUser(user);
                fetchNotifCount(currentUser.id);
            }
        } catch (err) {
            console.error('Session init error:', err);
        } finally {
            setLoading(false);
        }
    };

    initSession();

    const refreshInterval = setInterval(async () => {
        try {
            const currentUser = await insforge.auth.getCurrentUser();
            if (currentUser) {
                setSession(currentUser);
            } else if (session) {
                setSession(null);
                setDbUser(null);
            }
        } catch (err) {
            console.error('Refresh error:', err);
        }
    }, 10 * 60 * 1000);

    return () => clearInterval(refreshInterval);
  }, [session?.id]);

  const syncUserRecord = async (authUser) => {
    try {
      const metadata = authUser.user_metadata || {};
      const userData = {
        id: authUser.id,
        email: authUser.email,
        display_name: metadata.display_name || metadata.name || 'مستخدم جديد',
        username: metadata.username || `user_${authUser.id.substring(0, 5)}`,
        phone: metadata.phone || ''
      };

      const { data, error } = await insforge.database
        .from('users')
        .upsert(userData, { onConflict: 'id' })
        .select()
        .single();
      
      if (error) {
          console.error('Sync Upsert error:', error);
          const { data: existing } = await insforge.database
            .from('users')
            .select('*')
            .eq('id', authUser.id)
            .single();
          
          return existing || userData;
      }
      return data;
    } catch (err) {
      console.error('User sync exception:', err);
      return {
        id: authUser.id,
        email: authUser.email,
        display_name: authUser.user_metadata?.display_name || 'مستخدم',
        username: authUser.user_metadata?.username || `user_${authUser.id.substring(0, 5)}`
      };
    }
  };

  const refreshUser = async () => {
      if (session) {
          const user = await syncUserRecord(session);
          setDbUser(user);
      }
  };

  if (loading) return <div className="loading-screen">جاري التحميل...</div>;

  const currentUser = session ? {
    id: session.id,
    email: session.email,
    display_name: dbUser?.display_name || session.user_metadata?.display_name || 'مستخدم',
    username: dbUser?.username || session.user_metadata?.username || `user_${session.id.substring(0, 5)}`,
    profile_pic: dbUser?.profile_pic,
    bio: dbUser?.bio
  } : null;

  return (
    <div className="app-container">
      {session && (
        <header className="mobile-header glass-panel">
          <div className="header-content">
            <h1 className="gradient-text">Tawasul</h1>
            <Link to="/settings" className="settings-btn">
              <SettingsIcon size={24} />
            </Link>
          </div>
        </header>
      )}

      {session && <Sidebar user={currentUser} isAdmin={isAdmin} theme={theme} notifCount={notifCount} />}

      <main className="main-content">
        <Routes>
          <Route 
            path="/auth" 
            element={session ? <Navigate to="/" /> : <Auth />} 
          />
          <Route 
            path="/" 
            element={session ? (
              <div className="home-layout">
                <Feed user={currentUser} />
                <RightSidebar />
              </div>
            ) : <Navigate to="/auth" />} 
          />
          <Route 
            path="/profile/:username" 
            element={session ? <Profile user={currentUser} onUpdate={refreshUser} /> : <Navigate to="/auth" />}
          />
          <Route
            path="/settings"
            element={session ? <Settings user={currentUser} theme={theme} setTheme={setTheme} /> : <Navigate to="/auth" />}
          />
          <Route
            path="/security"
            element={session ? <Security user={currentUser} /> : <Navigate to="/auth" />}
          />
          <Route
            path="/followers"
            element={session ? <Followers user={currentUser} /> : <Navigate to="/auth" />}
          />

          <Route 
            path="/messages" 
            element={session ? <Messages user={currentUser} /> : <Navigate to="/auth" />} 
          />
          <Route 
            path="/notifications" 
            element={session ? <Notifications user={currentUser} /> : <Navigate to="/auth" />} 
          />
          <Route 
            path="/explore" 
            element={session ? <Explore user={currentUser} /> : <Navigate to="/auth" />} 
          />
          <Route 
            path="/admin" 
            element={session ? <Admin user={currentUser} isAdmin={isAdmin} /> : <Navigate to="/auth" />} 
          />
        </Routes>
      </main>
    </div>
  );
}

export default App;
