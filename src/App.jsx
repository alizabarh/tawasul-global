import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, Navigate } from 'react-router-dom';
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

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  // جلب عدد التنبيهات غير المقروءة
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
            const { data: { session: currentSession } } = await insforge.auth.getCurrentSession();
            if (currentSession) {
                setSession(currentSession);
                setIsAdmin(currentSession.user.email === ADMIN_EMAIL);
                const user = await syncUserRecord(currentSession.user);
                setDbUser(user);
                fetchNotifCount(currentSession.user.id);
            }
        } catch (err) {
            console.error('Session init error:', err);
        } finally {
            setLoading(false);
        }
    };

    initSession();

    // Background refresh every 10 minutes to prevent JWT expiration
    const refreshInterval = setInterval(async () => {
        const { data: { session: currentSession } } = await insforge.auth.getCurrentSession();
        if (currentSession) {
            setSession(currentSession);
        } else if (session) {
            setSession(null);
            setDbUser(null);
        }
    }, 10 * 60 * 1000);

    return () => clearInterval(refreshInterval);
  }, [session?.user?.id]);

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

      // Use upsert to create or update. 
      // On conflict with 'id', it will update the record.
      const { data, error } = await insforge.database
        .from('users')
        .upsert(userData, { onConflict: 'id' })
        .select()
        .single();
      
      if (error) {
          console.error('Sync Upsert error:', error);
          // If upsert fails (maybe username conflict?), try to at least fetch the existing record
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
      // Construct a minimal user object to keep the app working offline-ish
      return {
        id: authUser.id,
        email: authUser.email,
        display_name: authUser.user_metadata?.display_name || 'مستخدم',
        username: authUser.user_metadata?.username || `user_${authUser.id.substring(0, 5)}`
      };
    }
  };

  const refreshUser = async () => {
      if (session?.user) {
          const user = await syncUserRecord(session.user);
          setDbUser(user);
      }
  };

  if (loading) return <div className="loading-screen">جاري التحميل...</div>;

  const currentUser = session ? {
    id: session.user.id,
    email: session.user.email,
    display_name: dbUser?.display_name || session.user.user_metadata?.display_name || 'مستخدم',
    username: dbUser?.username || session.user.user_metadata?.username || `user_${session.user.id.substring(0, 5)}`,
    profile_pic: dbUser?.profile_pic,
    bio: dbUser?.bio
  } : null;

  return (
    <div className="app-container">
      {session && <Sidebar user={currentUser} isAdmin={isAdmin} theme={theme} toggleTheme={toggleTheme} notifCount={notifCount} />}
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
