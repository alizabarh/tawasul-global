import React, { useState, useEffect } from 'react';
import { insforge } from '../lib/insforge';
import Post from './Post';
import { Image, X } from 'lucide-react';
import './Feed.css';

const Feed = ({ user }) => {
  const [posts, setPosts] = useState([]);
  const [newPostContent, setNewPostContent] = useState('');
  const [pendingImage, setPendingImage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    const performFetch = async () => {
        return await insforge.database
            .from('posts')
            .select('*, author:users!user_id(display_name, profile_pic)')
            .order('created_at', { ascending: false });
    };

    try {
      let { data, error } = await performFetch();
      
      if (error && error.message.includes('JWT expired')) {
          console.log('JWT expired during fetch, refreshing...');
          await insforge.auth.getCurrentSession();
          const retry = await performFetch();
          data = retry.data;
          error = retry.error;
      }

      if (error) throw error;
      setPosts(data.map(p => ({
        ...p,
        author_name: p.author?.display_name || 'مستخدم',
        author_avatar: p.author?.profile_pic || ''
      })));
      setLoading(false);
    } catch (error) {
      console.error('Error fetching posts:', error);
      setLoading(false);
    }
  };

  const handleCreatePost = async () => {
    if (!newPostContent.trim() && !pendingImage) return;

    const performInsert = async () => {
        return await insforge.database
            .from('posts')
            .insert([{
              user_id: user.id,
              content: newPostContent,
              image_url: imageUrl,
            }]);
    };

    let imageUrl = '';
    try {
      if (pendingImage) {
        const { data: uploadData, error: uploadError } = await insforge.storage
            .from('uploads')
            .uploadAuto(pendingImage, { size: pendingImage.size });
        if (uploadError) throw uploadError;
        imageUrl = uploadData.url;
      }

      if (!user) {
          alert('يجب تسجيل الدخول أولاً');
          return;
      }

      let { data, error } = await performInsert();
      
      // If token expired, try to refresh session once and retry
      if (error && error.message.includes('JWT expired')) {
          console.log('JWT expired, attempting refresh...');
          await insforge.auth.getCurrentSession(); // This should internally refresh the client
          const retry = await performInsert();
          data = retry.data;
          error = retry.error;
      }
      
      if (error) {
          alert(`خطأ في النشر: ${error.message}`);
          throw error;
      }
      
      fetchPosts();
      setNewPostContent('');
      setPendingImage(null);
    } catch (error) {
      console.error('Error creating post:', error);
    }
  };

  return (
    <div className="feed">
      <div className="feed-header glass-panel">
        <h2 className="gradient-text">الرئيسية</h2>
        <div className="post-creation">
          <textarea 
            placeholder="ماذا يدور في ذهنك؟" 
            className="glass-panel" 
            value={newPostContent}
            onChange={(e) => setNewPostContent(e.target.value)}
          />
          
          {pendingImage && (
            <div className="image-preview">
                <img src={URL.createObjectURL(pendingImage)} alt="Preview" />
                <button className="remove-img" onClick={() => setPendingImage(null)}><X size={16} /></button>
            </div>
          )}

          <div className="post-creation-footer">
            <label className="image-upload-btn">
                <Image size={20} />
                <input type="file" hidden onChange={(e) => setPendingImage(e.target.files[0])} />
            </label>
            <button className="primary-btn" onClick={handleCreatePost}>نشر</button>
          </div>
        </div>
      </div>
      
      <div className="posts-container">
        {loading ? (
          <div className="loading">جاري التحميل...</div>
        ) : (
          posts.map(post => (
            <Post key={post.id} post={post} onLikeUpdate={fetchPosts} currentUser={user} />
          ))
        )}
      </div>
    </div>
  );
};

export default Feed;
