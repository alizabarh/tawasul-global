import React from 'react';
import { TrendingUp, UserPlus } from 'lucide-react';
import './RightSidebar.css';

const RightSidebar = () => {
  const trends = [
    { tag: '#Web3Innovation', posts: '12.5K' },
    { tag: '#GlobalClimateSummit', posts: '8.2K' },
    { tag: '#TawasulConnect', posts: '5.1K' },
  ];

  const suggestions = [
    { name: 'Khalid Bin Walid', handle: '@khalid_v' },
    { name: 'Maria Garcia', handle: '@m_garcia' },
    { name: 'Yuki Tanaka', handle: '@y_tanaka' },
  ];

  return (
    <div className="right-sidebar">
      <div className="trends-card glass-panel">
        <div className="card-header">
          <TrendingUp size={20} />
          <h3>المواضيع المتداولة</h3>
        </div>
        <div className="card-content">
          {trends.map((trend, index) => (
            <div key={index} className="trend-item">
              <span className="tag">{trend.tag}</span>
              <span className="count">{trend.posts} منشور</span>
            </div>
          ))}
        </div>
      </div>

      <div className="suggestions-card glass-panel">
        <div className="card-header">
          <UserPlus size={20} />
          <h3>أصدقاء مقترحون</h3>
        </div>
        <div className="card-content">
          {suggestions.map((user, index) => (
            <div key={index} className="suggestion-item">
              <div className="user-info">
                <div className="mini-avatar">{user.name[0]}</div>
                <div className="user-details">
                  <span className="name">{user.name}</span>
                  <span className="handle">{user.handle}</span>
                </div>
              </div>
              <button className="follow-btn">متابعة</button>
            </div>
          ))}
        </div>
      </div>

      <footer className="footer-links">
        <a href="#">شروط الخدمة</a>
        <a href="#">سياسة الخصوصية</a>
        <span>© 2026 Tawasul Global</span>
      </footer>
    </div>
  );
};

export default RightSidebar;
