import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { insforge } from '../lib/insforge';
import { Home, Compass, Mail, Bell, PlusSquare, Image, X } from 'lucide-react';
import './Sidebar.css';

const Sidebar = ({ user, isAdmin, theme, toggleTheme, notifCount = 0 }) => {
  const navigate = useNavigate();
  const [showPostModal, setShowPostModal] = useState(false);
  const [newPostContent, setNewPostContent] = useState('');
  const [pendingImage, setPendingImage] = useState(null);

  const menuItems = [
    { icon: <Home size={24} />, label: 'الرئيسية', path: '/' },
    { icon: <Compass size={24} />, label: 'استكشف', path: '/explore' },
    { icon: <PlusSquare size={28} className="post-trigger-icon" />, label: 'نشر', isAction: true, onClick: () => setShowPostModal(true) },
    { icon: <Bell size={24} />, label: 'التنبيهات', path: '/notifications', badge: notifCount },
    { icon: <Mail size={24} />, label: 'الرسائل', path: '/messages' },
  ];

  const handleCreatePost = async () => {
    if (!newPostContent.trim() && !pendingImage) return;

    let imageUrl = '';
    try {
      if (pendingImage) {
        const { data: uploadData, error: uploadError } = await insforge.storage
            .from('uploads')
            .uploadAuto(pendingImage, { size: pendingImage.size });
        if (uploadError) throw uploadError;
        imageUrl = uploadData.url;
      }

      const { error } = await insforge.database
            .from('posts')
            .insert([{
              user_id: user.id,
              content: newPostContent,
              image_url: imageUrl,
            }]);

      if (error) throw error;

      setNewPostContent('');
      setPendingImage(null);
      setShowPostModal(false);
      window.location.reload();
    } catch (error) {
      console.error('Error creating post:', error);
      alert('خطأ في النشر');
    }
  };

  return (
    <>
      <div className="sidebar glass-panel">
        <nav className="nav-menu">
          {menuItems.map((item, index) => (
            item.isAction ? (
              <button key={index} className="nav-item action-btn" onClick={item.onClick}>
                <span className="icon">{item.icon}</span>
                <span className="label">{item.label}</span>
              </button>
            ) : (
              <NavLink
                key={index}
                to={item.path}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              >
                <span className="icon">{item.icon}</span>
                <span className="label">{item.label}</span>
                {item.badge > 0 && <span className="notif-badge">{item.badge > 99 ? '99+' : item.badge}</span>}
              </NavLink>
            )
          ))}
        </nav>
      </div>

      {showPostModal && (
        <div className="post-modal-overlay" onClick={() => setShowPostModal(false)}>
          <div className="post-modal glass-panel" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>إنشاء منشور جديد</h3>
              <button onClick={() => setShowPostModal(false)}><X size={20} /></button>
            </div>
            <textarea
              placeholder="ماذا يدور في ذهنك؟"
              value={newPostContent}
              onChange={(e) => setNewPostContent(e.target.value)}
            />
            {pendingImage && (
              <div className="modal-image-preview">
                <img src={URL.createObjectURL(pendingImage)} alt="Preview" />
                <button className="remove-img" onClick={() => setPendingImage(null)}><X size={16} /></button>
              </div>
            )}
            <div className="modal-footer">
              <label className="image-upload-btn">
                <Image size={24} />
                <input type="file" hidden onChange={(e) => setPendingImage(e.target.files[0])} />
              </label>
              <button className="primary-btn" onClick={handleCreatePost}>نشر</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
