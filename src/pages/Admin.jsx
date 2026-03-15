import React, { useState, useEffect } from 'react';
import { insforge } from '../lib/insforge';
import { Users, FileText, MessageSquare, ShieldCheck, Activity } from 'lucide-react';
import '../styles/Admin.css';

const ADMIN_PASSWORD = 'uyu33@y2i3uiiopp';

const Admin = ({ user, isAdmin }) => {
    const [stats, setStats] = useState({ users: 0, posts: 0, messages: 0 });
    const [recentUsers, setRecentUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [passwordInput, setPasswordInput] = useState('');
    const [passError, setPassError] = useState('');

    useEffect(() => {
        if (isAdmin && isAuthenticated) {
            fetchStats();
        } else if (!isAdmin) {
            setLoading(false);
        }
    }, [isAdmin, isAuthenticated]);

    const fetchStats = async () => {
        try {
            const { count: usersCount } = await insforge.database.from('users').select('*', { count: 'exact', head: true });
            const { count: postsCount } = await insforge.database.from('posts').select('*', { count: 'exact', head: true });
            const { count: msgsCount } = await insforge.database.from('messages').select('*', { count: 'exact', head: true });
            
            const { data: users } = await insforge.database.from('users').select('*').limit(5).order('created_at', { ascending: false });

            setStats({ users: usersCount || 0, posts: postsCount || 0, messages: msgsCount || 0 });
            setRecentUsers(users || []);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const handlePasswordSubmit = (e) => {
        e.preventDefault();
        if (passwordInput === ADMIN_PASSWORD) {
            setIsAuthenticated(true);
            setPassError('');
        } else {
            setPassError('كلمة السر غير صحيحة.');
        }
    };

    if (!isAdmin) {
        return (
            <div className="admin-denied glass-panel">
                <ShieldCheck size={64} color="var(--primary)" />
                <h1>غير مصرح لك بالدخول</h1>
                <p>هذه الصفحة مخصصة لمدير الموقع فقط.</p>
            </div>
        );
    }

    if (!isAuthenticated) {
        return (
            <div className="admin-auth glass-panel">
                <ShieldCheck size={48} color="var(--primary)" />
                <h2>الدخول لوضع المشرف</h2>
                <form onSubmit={handlePasswordSubmit}>
                    <input 
                        type="password" 
                        placeholder="كلمة السر" 
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        className="glass-panel"
                    />
                    {passError && <div className="error">{passError}</div>}
                    <button type="submit" className="primary-btn">دخول</button>
                </form>
            </div>
        );
    }

    if (loading) return <div className="loading">جاري تحميل لوحة الإدارة...</div>;

    return (
        <div className="admin-page">
            <header className="admin-header glass-panel">
                <div className="title">
                    <ShieldCheck size={32} color="var(--primary)" />
                    <h1>لوحة الإدارة - Tawasul Global</h1>
                </div>
                <div className="status">
                    <Activity size={18} /> متصل بالسحابة (InsForge)
                </div>
            </header>

            <div className="stats-grid">
                <div className="stat-card glass-panel">
                    <Users size={24} />
                    <div className="val">{stats.users}</div>
                    <div className="lbl">إجمالي المستخدمين</div>
                </div>
                <div className="stat-card glass-panel">
                    <FileText size={24} />
                    <div className="val">{stats.posts}</div>
                    <div className="lbl">عدد المنشورات</div>
                </div>
                <div className="stat-card glass-panel">
                    <MessageSquare size={24} />
                    <div className="val">{stats.messages}</div>
                    <div className="lbl">الرسائل المتبادلة</div>
                </div>
            </div>

            <div className="admin-sections">
                <section className="recent-users glass-panel">
                    <h3>المستخدمون الجدد</h3>
                    <div className="user-list">
                        {recentUsers.map(user => (
                            <div key={user.id} className="user-row">
                                <div className="user-avatar">{user.display_name[0]}</div>
                                <div className="user-info">
                                    <strong>{user.display_name}</strong>
                                    <span>@{user.username}</span>
                                </div>
                                <div className="date">{new Date(user.created_at).toLocaleDateString('ar-EG')}</div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
};

export default Admin;
