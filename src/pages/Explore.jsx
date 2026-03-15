import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { insforge } from '../lib/insforge';
import { Search, UserPlus, UserCheck, MessageCircle, Users } from 'lucide-react';
import './Explore.css';

const Explore = ({ user }) => {
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [followedIds, setFollowedIds] = useState(new Set());
    const [loadingFollow, setLoadingFollow] = useState({});
    const [loading, setLoading] = useState(true);

    // جلب جميع المستخدمين
    useEffect(() => {
        const fetchUsers = async () => {
            setLoading(true);
            try {
                const { data, error } = await insforge.database
                    .from('users')
                    .select('id, display_name, username, profile_pic, bio')
                    .neq('id', user?.id || '')
                    .order('created_at', { ascending: false });

                if (error) throw error;
                setUsers(data || []);
                setFilteredUsers(data || []);
            } catch (err) {
                console.error('Error fetching users:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchUsers();
    }, [user]);

    // جلب قائمة المتابَعين الحاليين
    useEffect(() => {
        const fetchFollowing = async () => {
            if (!user?.id) return;
            try {
                const { data } = await insforge.database
                    .from('follows')
                    .select('following_id')
                    .eq('follower_id', user.id);

                if (data) {
                    setFollowedIds(new Set(data.map(f => f.following_id)));
                }
            } catch (err) {
                console.error('Error fetching follows:', err);
            }
        };

        fetchFollowing();
    }, [user]);

    // فلترة البحث
    useEffect(() => {
        if (!searchQuery.trim()) {
            setFilteredUsers(users);
        } else {
            const q = searchQuery.toLowerCase();
            setFilteredUsers(users.filter(u =>
                u.display_name?.toLowerCase().includes(q) ||
                u.username?.toLowerCase().includes(q) ||
                u.bio?.toLowerCase().includes(q)
            ));
        }
    }, [searchQuery, users]);

    const handleFollow = async (targetId) => {
        if (!user?.id || loadingFollow[targetId]) return;
        setLoadingFollow(prev => ({ ...prev, [targetId]: true }));

        const isFollowing = followedIds.has(targetId);

        try {
            if (isFollowing) {
                // إلغاء المتابعة
                await insforge.database
                    .from('follows')
                    .delete()
                    .eq('follower_id', user.id)
                    .eq('following_id', targetId);

                setFollowedIds(prev => {
                    const next = new Set(prev);
                    next.delete(targetId);
                    return next;
                });
            } else {
                // متابعة
                await insforge.database
                    .from('follows')
                    .insert([{ follower_id: user.id, following_id: targetId }]);

                setFollowedIds(prev => new Set([...prev, targetId]));
            }
        } catch (err) {
            console.error('Follow error:', err);
        } finally {
            setLoadingFollow(prev => ({ ...prev, [targetId]: false }));
        }
    };

    const handleMessage = (targetUsername) => {
        navigate(`/messages?user=${targetUsername}`);
    };

    if (loading) {
        return (
            <div className="explore-page">
                <div className="explore-loading">
                    <div className="spinner" />
                    <p>جاري تحميل المستخدمين...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="explore-page">
            {/* رأس الصفحة */}
            <div className="explore-header glass-panel">
                <div className="explore-title">
                    <Users size={26} />
                    <div>
                        <h1>استكشف المجتمع</h1>
                        <p>{users.length} مستخدم مسجّل في تواصل جلوبال</p>
                    </div>
                </div>
                <div className="explore-search glass-panel">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="ابحث عن مستخدم بالاسم أو المعرّف..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        autoFocus
                    />
                </div>
            </div>

            {/* شبكة المستخدمين */}
            {filteredUsers.length === 0 ? (
                <div className="explore-empty glass-panel">
                    <Users size={48} strokeWidth={1} />
                    <h3>لا توجد نتائج</h3>
                    <p>جرّب البحث بكلمة مختلفة</p>
                </div>
            ) : (
                <div className="users-grid">
                    {filteredUsers.map(u => {
                        const isFollowing = followedIds.has(u.id);
                        const isLoading = loadingFollow[u.id];
                        return (
                            <div key={u.id} className="user-card glass-panel">
                                {/* صورة المستخدم */}
                                <div
                                    className="user-card-avatar"
                                    onClick={() => navigate(`/profile/${u.username}`)}
                                >
                                    {u.profile_pic ? (
                                        <img src={u.profile_pic} alt={u.display_name} />
                                    ) : (
                                        <span>{u.display_name?.[0] || '?'}</span>
                                    )}
                                    <div className="online-indicator" />
                                </div>

                                {/* معلومات المستخدم */}
                                <div
                                    className="user-card-info"
                                    onClick={() => navigate(`/profile/${u.username}`)}
                                >
                                    <h3 className="user-card-name">{u.display_name}</h3>
                                    <span className="user-card-handle">@{u.username}</span>
                                    {u.bio && (
                                        <p className="user-card-bio">{u.bio}</p>
                                    )}
                                </div>

                                {/* أزرار التفاعل */}
                                <div className="user-card-actions">
                                    <button
                                        className={`follow-btn ${isFollowing ? 'following' : ''}`}
                                        onClick={() => handleFollow(u.id)}
                                        disabled={isLoading}
                                        title={isFollowing ? 'إلغاء المتابعة' : 'متابعة'}
                                    >
                                        {isLoading ? (
                                            <span className="btn-spinner" />
                                        ) : isFollowing ? (
                                            <><UserCheck size={16} /> متابَق</>
                                        ) : (
                                            <><UserPlus size={16} /> متابعة</>
                                        )}
                                    </button>
                                    <button
                                        className="message-btn"
                                        onClick={() => handleMessage(u.username)}
                                        title="إرسال رسالة"
                                    >
                                        <MessageCircle size={16} />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default Explore;
