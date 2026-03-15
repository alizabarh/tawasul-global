import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { insforge } from '../lib/insforge';
import {
  MoreHorizontal, MessageSquare, Heart, Repeat2, Quote, Eye, MapPin, X, Send, Trash2
} from 'lucide-react';
import CommentSection from './CommentSection';
import './Post.css';

const Post = ({ post, onLikeUpdate, currentUser }) => {
  const navigate = useNavigate();
  const [showComments, setShowComments] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(post.likes_count || 0);
  const [isReposted, setIsReposted] = useState(false);
  const [repostCount, setRepostCount] = useState(post.reposts_count || 0);
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [quoteText, setQuoteText] = useState('');
  const [quoteSending, setQuoteSending] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const viewCounted = useRef(false);
  const menuRef = useRef(null);

  // جلب حالة الإعجاب وإعادة النشر عند التحميل
  useEffect(() => {
    if (!currentUser?.id || !post.id) return;
    const checkStatus = async () => {
      const [{ data: likeData }, { data: repostData }] = await Promise.all([
        insforge.database.from('likes').select('id').eq('user_id', currentUser.id).eq('post_id', post.id).maybeSingle(),
        insforge.database.from('reposts').select('id').eq('user_id', currentUser.id).eq('post_id', post.id).maybeSingle(),
      ]);
      if (likeData) setIsLiked(true);
      if (repostData) setIsReposted(true);
    };
    checkStatus();
  }, [currentUser?.id, post.id]);

  // زيادة عدد المشاهدات مرة واحدة
  useEffect(() => {
    if (!viewCounted.current && post.id) {
      const increment = async () => {
        try {
          await insforge.database.from('posts').update({ views_count: (post.views_count || 0) + 1 }).eq('id', post.id);
          viewCounted.current = true;
        } catch (err) { console.error(err); }
      };
      increment();
    }
  }, [post.id]);

  // ===== إعجاب (toggle) =====
  const handleLike = async () => {
    if (!currentUser) return;
    const wasLiked = isLiked;
    const newCount = wasLiked ? likeCount - 1 : likeCount + 1;

    // تحديث فوري في الواجهة
    setIsLiked(!wasLiked);
    setLikeCount(newCount);

    try {
      if (wasLiked) {
        await insforge.database.from('likes').delete().eq('user_id', currentUser.id).eq('post_id', post.id);
        await insforge.database.from('posts').update({ likes_count: newCount }).eq('id', post.id);
      } else {
        await insforge.database.from('likes').insert([{ user_id: currentUser.id, post_id: post.id }]);
        await insforge.database.from('posts').update({ likes_count: newCount }).eq('id', post.id);

        // إشعار صاحب المنشور
        if (post.user_id && post.user_id !== currentUser.id) {
          await insforge.database.from('notifications').insert([{
            user_id: post.user_id,
            actor_id: currentUser.id,
            type: 'like',
            post_id: post.id,
            content: `${currentUser.display_name || 'مستخدم'} أعجب بمنشورك`,
          }]);
        }
      }
      if (onLikeUpdate) onLikeUpdate();
    } catch (err) {
      // التراجع في حالة الخطأ
      setIsLiked(wasLiked);
      setLikeCount(wasLiked ? likeCount : likeCount - 1);
      console.error(err);
    }
  };

  // ===== إعادة النشر (toggle) =====
  const handleRepost = async () => {
    if (!currentUser) return;
    const wasReposted = isReposted;
    const newCount = wasReposted ? repostCount - 1 : repostCount + 1;

    setIsReposted(!wasReposted);
    setRepostCount(newCount);

    try {
      if (wasReposted) {
        await insforge.database.from('reposts').delete().eq('user_id', currentUser.id).eq('post_id', post.id);
        await insforge.database.from('posts').update({ reposts_count: newCount }).eq('id', post.id);
      } else {
        await insforge.database.from('reposts').insert([{ user_id: currentUser.id, post_id: post.id }]);
        await insforge.database.from('posts').update({ reposts_count: newCount }).eq('id', post.id);

        if (post.user_id && post.user_id !== currentUser.id) {
          await insforge.database.from('notifications').insert([{
            user_id: post.user_id,
            actor_id: currentUser.id,
            type: 'repost',
            post_id: post.id,
            content: `${currentUser.display_name || 'مستخدم'} أعاد نشر منشورك`,
          }]);
        }
      }
      if (onLikeUpdate) onLikeUpdate();
    } catch (err) {
      setIsReposted(wasReposted);
      setRepostCount(wasReposted ? repostCount : repostCount - 1);
      console.error(err);
    }
  };

  // ===== اقتباس المنشور =====
  const handleQuote = async () => {
    if (!currentUser || !quoteText.trim()) return;
    setQuoteSending(true);
    try {
      await insforge.database.from('posts').insert([{
        user_id: currentUser.id,
        content: quoteText,
        quoted_post_id: post.id,
      }]);

      if (post.user_id && post.user_id !== currentUser.id) {
        await insforge.database.from('notifications').insert([{
          user_id: post.user_id,
          actor_id: currentUser.id,
          type: 'quote',
          post_id: post.id,
          content: `${currentUser.display_name || 'مستخدم'} اقتبس منشورك`,
        }]);
      }

      setShowQuoteModal(false);
      setQuoteText('');
      if (onLikeUpdate) onLikeUpdate();
    } catch (err) {
      console.error(err);
    } finally {
      setQuoteSending(false);
    }
  };

  // ===== حذف المنشور =====
  const handleDelete = async () => {
    if (!currentUser || currentUser.id !== post.user_id) return;
    if (!window.confirm('هل أنت متأكد من حذف هذا المنشور؟')) return;
    setDeleting(true);
    setShowMenu(false);
    try {
      await insforge.database.from('posts').delete().eq('id', post.id).eq('user_id', currentUser.id);
      if (onLikeUpdate) onLikeUpdate();
    } catch (err) {
      console.error('Delete error:', err);
      setDeleting(false);
    }
  };

  const isOwnPost = currentUser?.id === post.user_id;

  return (
    <div className="post glass-panel">
      <div className="post-header">
        <div
          className="user-info"
          style={{ cursor: 'pointer' }}
          onClick={() => post.author?.username && navigate(`/profile/${post.author.username}`)}
        >
          <div className="avatar">
            {post.author_avatar
              ? <img src={post.author_avatar} alt="Avatar" />
              : (post.author_name ? post.author_name[0] : 'U')}
          </div>
          <div className="details">
            <h4>{post.author_name || 'مستخدم'}</h4>
            <div className="meta">
              <span>{new Date(post.created_at).toLocaleDateString('ar-EG')}</span>
              {post.location && (
                <span className="location">
                  <MapPin size={12} /> {post.location}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="post-menu-wrap" ref={menuRef}>
          <button
            className="more-btn"
            onClick={() => setShowMenu(prev => !prev)}
          >
            <MoreHorizontal size={20} />
          </button>
          {showMenu && (
            <div className="post-dropdown glass-panel">
              {isOwnPost && (
                <button
                  className="dropdown-item danger"
                  onClick={handleDelete}
                  disabled={deleting}
                >
                  <Trash2 size={15} />
                  {deleting ? 'جاري الحذف...' : 'حذف المنشور'}
                </button>
              )}
              <button
                className="dropdown-item"
                onClick={() => { navigate(`/profile/${post.author?.username}`); setShowMenu(false); }}
              >
                عرض الملف الشخصي
              </button>
              <button className="dropdown-item" onClick={() => setShowMenu(false)}>
                نسخ الرابط
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="post-content">
        <p dir="auto">{post.content}</p>
        {/* منشور مقتبس */}
        {post.quoted_post_id && post.quoted_post && (
          <div className="quoted-post glass-panel">
            <div className="quoted-author">
              <div className="quoted-avatar">
                {post.quoted_post.author?.profile_pic
                  ? <img src={post.quoted_post.author.profile_pic} alt="" />
                  : post.quoted_post.author?.display_name?.[0] || 'U'}
              </div>
              <span>{post.quoted_post.author?.display_name || 'مستخدم'}</span>
            </div>
            <p dir="auto">{post.quoted_post.content}</p>
          </div>
        )}
        {post.image_url && <img src={post.image_url} alt="Post content" className="post-image" />}
      </div>

      {/* أزرار التفاعل */}
      <div className="post-actions">
        {/* إعجاب */}
        <button
          className={`action-btn like ${isLiked ? 'liked' : ''}`}
          onClick={handleLike}
          title="إعجاب"
        >
          <Heart size={20} fill={isLiked ? 'currentColor' : 'none'} />
          <span>{likeCount}</span>
        </button>

        {/* تعليق */}
        <button
          className={`action-btn ${showComments ? 'active' : ''}`}
          onClick={() => setShowComments(!showComments)}
          title="تعليق"
        >
          <MessageSquare size={20} />
          <span>{post.comments_count || 0}</span>
        </button>

        {/* مشاهدات */}
        <button className="action-btn no-click" title="مشاهدات">
          <Eye size={20} />
          <span>{post.views_count || 0}</span>
        </button>

        {/* إعادة نشر */}
        <button
          className={`action-btn repost ${isReposted ? 'reposted' : ''}`}
          onClick={handleRepost}
          title={isReposted ? 'إلغاء إعادة النشر' : 'إعادة النشر'}
        >
          <Repeat2 size={20} />
          <span>{repostCount}</span>
        </button>

        {/* اقتباس */}
        <button
          className="action-btn quote"
          onClick={() => setShowQuoteModal(true)}
          title="اقتباس"
        >
          <Quote size={18} />
        </button>
      </div>

      {showComments && (
        <CommentSection
          postId={post.id}
          user={currentUser}
          onCommentAdded={() => onLikeUpdate && onLikeUpdate()}
        />
      )}

      {/* مودال الاقتباس */}
      {showQuoteModal && (
        <div className="quote-modal-overlay" onClick={() => setShowQuoteModal(false)}>
          <div className="quote-modal glass-panel" onClick={(e) => e.stopPropagation()}>
            <div className="quote-modal-header">
              <h3>اقتباس المنشور</h3>
              <button className="close-btn" onClick={() => setShowQuoteModal(false)}>
                <X size={20} />
              </button>
            </div>

            {/* المنشور الأصلي */}
            <div className="original-post-preview glass-panel">
              <div className="quoted-author">
                <div className="quoted-avatar">
                  {post.author_avatar
                    ? <img src={post.author_avatar} alt="" />
                    : post.author_name?.[0] || 'U'}
                </div>
                <span>{post.author_name || 'مستخدم'}</span>
              </div>
              <p dir="auto">{post.content?.slice(0, 120)}{post.content?.length > 120 ? '...' : ''}</p>
            </div>

            <textarea
              className="quote-textarea"
              placeholder="أضف تعليقك على الاقتباس..."
              value={quoteText}
              onChange={(e) => setQuoteText(e.target.value)}
              rows={4}
              autoFocus
            />

            <div className="quote-modal-footer">
              <button className="cancel-quote" onClick={() => setShowQuoteModal(false)}>إلغاء</button>
              <button
                className="submit-quote"
                onClick={handleQuote}
                disabled={!quoteText.trim() || quoteSending}
              >
                <Send size={16} />
                {quoteSending ? 'جاري النشر...' : 'نشر الاقتباس'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Post;
