import React, { useState, useEffect } from 'react';
import { insforge } from '../lib/insforge';
import { Send } from 'lucide-react';
import './CommentSection.css';

const CommentSection = ({ postId, onCommentAdded, user }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchComments();
  }, [postId]);

  const fetchComments = async () => {
    try {
      const { data, error } = await insforge.database
        .from('comments')
        .select('*, user:users(display_name, profile_pic)')
        .eq('post_id', postId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setComments(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching comments:', error);
      setLoading(false);
    }
  };

  const handleAddComment = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!newComment.trim() || !user) return;

    try {
      const { error } = await insforge.database
        .from('comments')
        .insert([{
          post_id: postId,
          user_id: user.id,
          content: newComment
        }]);

      if (error) throw error;

      // Increment locally
      await insforge.database.from('posts').update({ comments_count: (comments.length + 1) }).eq('id', postId);

      setNewComment('');
      fetchComments();
      if (onCommentAdded) onCommentAdded();
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  return (
    <div className="comment-section">
      <div className="comments-list">
        {loading ? (
          <div className="comment-loading">جاري التحميل...</div>
        ) : comments.length === 0 ? (
          <div className="no-comments">لا توجد تعليقات بعد. كن أول من يعلق!</div>
        ) : (
          comments.map(comment => (
            <div key={comment.id} className="comment-item">
              <div className="comment-avatar">
                {comment.user?.profile_pic ? (
                  <img src={comment.user.profile_pic} alt="Avatar" />
                ) : (
                  comment.user?.display_name ? comment.user.display_name[0] : 'U'
                )}
              </div>
              <div className="comment-content">
                <div className="comment-info">
                  <span className="comment-author">{comment.user?.display_name || 'مستخدم'}</span>
                  <span className="comment-date">
                    {new Date(comment.created_at).toLocaleDateString('ar-EG')}
                  </span>
                </div>
                <p>{comment.content}</p>
              </div>
            </div>
          ))
        )}
      </div>

      <form className="comment-input-area" onSubmit={handleAddComment}>
        <input
          type="text"
          placeholder="أكتب تعليقاً..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          className="glass-panel"
        />
        <button type="submit" className="send-btn">
          <Send size={18} />
        </button>
      </form>
    </div>
  );
};

export default CommentSection;
