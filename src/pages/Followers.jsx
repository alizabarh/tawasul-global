import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { insforge } from '../lib/insforge';
import { ChevronLeft, UserPlus, UserCheck, Users } from 'lucide-react';
import './Followers.css';

const Followers = ({ user }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('following');
  const [following, setFollowing] = useState([]);
  const [notFollowingBack, setNotFollowingBack] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFollowData = async () => {
      if (!user) return;
      setLoading(true);
      try {
        // 1. جلب الذين أتابعهم
        const { data: followingData } = await insforge.database
          .from('follows')
          .select('following_id, following:users!following_id(*)')
          .eq('follower_id', user.id);

        // 2. جلب المتابعين لي
        const { data: followersData } = await insforge.database
          .from('follows')
          .select('follower_id, follower:users!follower_id(*)')
          .eq('following_id', user.id);

        const followingIds = new Set(followingData?.map(f => f.following_id) || []);
        const followers = followersData?.map(f => f.follower) || [];

        // 3. المتابعون لي وأنا لا أتابعهم (Fans)
        const fans = followers.filter(f => f && !followingIds.has(f.id));

        setFollowing(followingData?.map(f => f.following).filter(u => u) || []);
        setNotFollowingBack(fans);
      } catch (err) {
        console.error('Error fetching follow data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFollowData();
  }, [user]);

  const UserList = ({ users, emptyMsg }) => (
    <div className="user-list">
      {users.length > 0 ? (
        users.map(u => (
          <div key={u.id} className="user-card glass-panel" onClick={() => navigate(`/profile/${u.username}`)}>
            <div className="user-avatar">
              {u.profile_pic ? <img src={u.profile_pic} alt={u.display_name} /> : u.display_name?.[0]}
            </div>
            <div className="user-info">
              <span className="name">{u.display_name}</span>
              <span className="username">@{u.username}</span>
            </div>
            <div className="action-icon">
              {activeTab === 'following' ? <UserCheck size={20} color="var(--primary)" /> : <UserPlus size={20} />}
            </div>
          </div>
        ))
      ) : (
        <div className="empty-state">{emptyMsg}</div>
      )}
    </div>
  );

  return (
    <div className="followers-page">
      <header className="page-header">
        <button onClick={() => navigate(-1)} className="back-btn"><ChevronLeft size={24} /></button>
        <h2>إدارة المتابعين</h2>
      </header>

      <div className="tabs-container glass-panel">
        <button
          className={activeTab === 'following' ? 'active' : ''}
          onClick={() => setActiveTab('following')}
        >
          أتابعهم ({following.length})
        </button>
        <button
          className={activeTab === 'fans' ? 'active' : ''}
          onClick={() => setActiveTab('fans')}
        >
          لا أتابعهم ({notFollowingBack.length})
        </button>
      </div>

      <div className="content">
        {loading ? (
          <div className="loading">جاري التحميل...</div>
        ) : (
          activeTab === 'following' ? (
            <UserList users={following} emptyMsg="أنت لا تتابع أحداً حالياً." />
          ) : (
            <UserList users={notFollowingBack} emptyMsg="لا يوجد متابعون لا تتابعهم حالياً." />
          )
        )}
      </div>
    </div>
  );
};

export default Followers;
