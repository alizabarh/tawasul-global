import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { insforge } from '../lib/insforge';
import { Home, Compass, Mail, Bell, User, LayoutGrid, LogOut, Sun, Moon } from 'lucide-react';
import './Sidebar.css';

const Sidebar = ({ user, isAdmin, theme, toggleTheme, notifCount = 0 }) => {
  const navigate = useNavigate();
  // Accessing fields directly from the unified user object passed from App.jsx
  const username = user?.username || 'user';
  const displayName = user?.display_name || 'مستخدم';

  const menuItems = [
    { icon: <Home size={22} />, label: 'الرئيسية', path: '/' },
    { icon: <Compass size={22} />, label: 'استكشف', path: '/explore' },
    { icon: <Mail size={22} />, label: 'الرسائل', path: '/messages' },
    { icon: <Bell size={22} />, label: 'التنبيهات', path: '/notifications', badge: notifCount },
    { icon: <User size={22} />, label: 'الملف الشخصي', path: `/profile/${username}` },
    ...(isAdmin ? [{ icon: <LayoutGrid size={22} />, label: 'الإدارة', path: '/admin' }] : []),
  ];

  const handleLogout = async () => {
    await insforge.auth.signOut();
    navigate('/auth');
    window.location.reload();
  };

  return (
    <div className="sidebar glass-panel">
      <div className="logo-container">
        <NavLink to="/"><h1 className="gradient-text">Tawasul Global</h1></NavLink>
      </div>
      
      <nav className="nav-menu">
        {menuItems.map((item, index) => (
          <NavLink 
            key={index} 
            to={item.path} 
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="icon">{item.icon}</span>
            <span className="label">{item.label}</span>
            {item.badge > 0 && <span className="notif-badge">{item.badge > 99 ? '99+' : item.badge}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user-brief">
            <div className="mini-avatar">{displayName[0]}</div>
            <div className="user-text">
                <span className="name">{displayName}</span>
                <span className="handle">@{username}</span>
            </div>
        </div>
        <button className="nav-item logout" onClick={handleLogout}>
          <span className="icon"><LogOut size={22} /></span>
          <span className="label">تسجيل الخروج</span>
        </button>
        <button className="theme-toggle" onClick={toggleTheme} title={theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}>
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          <span className="label">{theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
