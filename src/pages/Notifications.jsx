import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { insforge } from '../lib/insforge';
import { Bell, Heart, Repeat2, Quote, MessageSquare, UserPlus, Check, Trash2 } from 'lucide-react';
import './Notifications.css';

const ICONS = {
  like: <Heart size={18} className="notif-icon like" />,
  repost: <Repeat2 size={18} className="notif-icon repost" />,
  quote: <Quote size={18} className="notif-icon quote" />,
  comment: <MessageSquare size={18} className="notif-icon comment" />,
  follow: <UserPlus size={18} className="notif-icon follow" />,
};

const Notifications = ({ user }) => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    fetchNotifications();
    // تحديث كل 30 ثانية
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [user]);

  const fetchNotifications = async () => {
    if (!user?.id) return;
    try {
      // جلب التنبيهات أولاً
      const { data: notifData, error } = await insforge.database
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;

      if (!notifData || notifData.length === 0) {
        setNotifications([]);
        setUnreadCount(0);
        setLoading(false);
        return;
      }

      // جلب بيانات الـ actors (المرسلين)
      const actorIds = [...new Set(notifData.filter(n => n.actor_id).map(n => n.actor_id))];
      let actorsMap = {};

      if (actorIds.length > 0) {
        const { data: actorsData } = await insforge.database
          .from('users')
          .select('id, display_name, username, profile_pic')
          .in('id', actorIds);

        (actorsData || []).forEach(a => { actorsMap[a.id] = a; });
      }

      const enriched = notifData.map(n => ({
        ...n,
        actor: n.actor_id ? actorsMap[n.actor_id] || null : null,
      }));

      setNotifications(enriched);
      setUnreadCount(enriched.filter(n => !n.is_read).length);
    } catch (err) {
      console.error('Notifications error:', err);
    } finally {
      setLoading(false);
    }
  };


  const markAllRead = async () => {
    if (!user?.id) return;
    try {
      await insforge.database
        .from('notifications')
        .update({ is_read: true })
        .eq('user_id', user.id)
        .eq('is_read', false);
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error(err);
    }
  };

  const markRead = async (id) => {
    try {
      await insforge.database.from('notifications').update({ is_read: true }).eq('id', id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error(err);
    }
  };

  const deleteNotification = async (id) => {
    try {
      await insforge.database.from('notifications').delete().eq('id', id);
      const removed = notifications.find(n => n.id === id);
      setNotifications(prev => prev.filter(n => n.id !== id));
      if (removed && !removed.is_read) setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error(err);
    }
  };

  const handleNotifClick = (notif) => {
    if (!notif.is_read) markRead(notif.id);
    if (notif.post_id) navigate(`/?post=${notif.post_id}`);
    else if (notif.actor?.username) navigate(`/profile/${notif.actor.username}`);
  };

  const formatTime = (iso) => {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'الآن';
    if (mins < 60) return `منذ ${mins} دقيقة`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `منذ ${hrs} ساعة`;
    const days = Math.floor(hrs / 24);
    return `منذ ${days} يوم`;
  };

  return (
    <div className="notifications-page">
      <div className="notif-header glass-panel">
        <div className="notif-title">
          <Bell size={24} />
          <div>
            <h1>التنبيهات</h1>
            {unreadCount > 0 && <span className="unread-badge">{unreadCount} غير مقروء</span>}
          </div>
        </div>
        {unreadCount > 0 && (
          <button className="mark-all-btn" onClick={markAllRead}>
            <Check size={16} />
            تحديد الكل كمقروء
          </button>
        )}
      </div>

      <div className="notif-list">
        {loading ? (
          <div className="notif-loading glass-panel">
            <div className="spinner" />
            <p>جاري التحميل...</p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="notif-empty glass-panel">
            <Bell size={52} strokeWidth={1} />
            <h3>لا توجد تنبيهات</h3>
            <p>ستظهر هنا التنبيهات عندما يتفاعل الآخرون مع منشوراتك</p>
          </div>
        ) : (
          notifications.map(notif => (
            <div
              key={notif.id}
              className={`notif-item glass-panel ${!notif.is_read ? 'unread' : ''}`}
              onClick={() => handleNotifClick(notif)}
            >
              <div className="notif-left">
                <div className="notif-avatar">
                  {notif.actor?.profile_pic
                    ? <img src={notif.actor.profile_pic} alt={notif.actor.display_name} />
                    : notif.actor?.display_name?.[0] || '?'}
                </div>
                <div className="notif-icon-badge">
                  {ICONS[notif.type] || <Bell size={16} />}
                </div>
              </div>

              <div className="notif-body">
                <p className="notif-content">{notif.content}</p>
                <span className="notif-time">{formatTime(notif.created_at)}</span>
              </div>

              <div className="notif-actions">
                {!notif.is_read && (
                  <button
                    className="read-btn"
                    onClick={(e) => { e.stopPropagation(); markRead(notif.id); }}
                    title="تحديد كمقروء"
                  >
                    <Check size={14} />
                  </button>
                )}
                <button
                  className="delete-notif-btn"
                  onClick={(e) => { e.stopPropagation(); deleteNotification(notif.id); }}
                  title="حذف"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Notifications;
