import React from 'react';
import { useNavigate } from 'react-router-dom';
import { insforge } from '../lib/insforge';
import { User, Palette, LogOut, ChevronLeft, Shield, Users } from 'lucide-react';
import './Settings.css';

const Settings = ({ user, theme, setTheme }) => {
  const navigate = useNavigate();

  const themes = [
    { id: 'light', name: 'فاتح', color: '#0065b2' },
    { id: 'dark', name: 'داكن', color: '#1a8fe3' },
    { id: 'royal', name: 'ملكي', color: '#d4af37' },
    { id: 'purple', name: 'بنفسجي', color: '#8b5cf6' }
  ];

  const handleLogout = async () => {
    if (window.confirm('هل أنت متأكد من تسجيل الخروج؟')) {
      await insforge.auth.signOut();
      navigate('/auth');
      window.location.reload();
    }
  };

  return (
    <div className="settings-page">
      <header className="settings-header">
        <button onClick={() => navigate(-1)} className="back-btn">
          <ChevronLeft size={24} />
        </button>
        <h2>الإعدادات</h2>
      </header>

      <div className="settings-content">
        <section className="settings-section">
          <h3>الحساب والخصوصية</h3>
          <div className="settings-list glass-panel">
            <div className="settings-item" onClick={() => navigate(`/profile/${user?.username}`)}>
              <div className="item-icon"><User size={20} /></div>
              <div className="item-info">
                <span>الملف الشخصي</span>
                <p>تعديل بياناتك الشخصية</p>
              </div>
            </div>
            <div className="settings-item" onClick={() => navigate('/followers')}>
              <div className="item-icon"><Users size={20} /></div>
              <div className="item-info">
                <span>المتابعات</span>
                <p>إدارة المتابعين والمتابَعين</p>
              </div>
            </div>
            <div className="settings-item" onClick={() => navigate('/security')}>
              <div className="item-icon"><Shield size={20} /></div>
              <div className="item-info">
                <span>الأمان والخصوصية</span>
                <p>تغيير كلمة المرور وإعدادات الحساب</p>
              </div>
            </div>
          </div>
        </section>

        <section className="settings-section">
          <h3>المظهر</h3>
          <div className="theme-grid glass-panel">
            {themes.map(t => (
              <button
                key={t.id}
                className={`theme-card ${theme === t.id ? 'active' : ''}`}
                onClick={() => setTheme(t.id)}
              >
                <div className="theme-preview" style={{background: t.color}}></div>
                <span>{t.name}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="settings-section">
          <h3>أخرى</h3>
          <div className="settings-list glass-panel">
            <div className="settings-item logout" onClick={handleLogout}>
              <div className="item-icon"><LogOut size={20} /></div>
              <div className="item-info">
                <span>تسجيل الخروج</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Settings;
