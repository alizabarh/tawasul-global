import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { insforge } from '../lib/insforge';
import Post from '../components/Post';
import { Camera, MapPin, Calendar, Edit3, Check, X, User as UserIcon, AtSign, Info, Image as ImageIcon, Heart, LogOut, Palette } from 'lucide-react';
import '../styles/Profile.css';

const Profile = ({ user, onUpdate, theme, setTheme }) => {
    const { username: urlUsername } = useParams();
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [posts, setPosts] = useState([]);
    const [likedPosts, setLikedPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState('posts');


    // Edit state
    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState({ display_name: '', username: '', bio: '' });
    const [editLoading, setEditLoading] = useState(false);
    const [editError, setEditError] = useState('');





    useEffect(() => {
        const fetchProfile = async () => {
            setLoading(true);
            setError(null);
            try {
                const searchName = urlUsername || user?.username;
                if (!searchName) {
                    setLoading(false);
                    return;
                }

                const { data: userData, error: userError } = await insforge.database
                    .from('users')
                    .select('*')
                    .eq('username', searchName)
                    .single();
                
                if (userError) {
                    if (user?.username === searchName) {
                        setProfile(user);
                        setPosts([]);
                        setLoading(false);
                        return;
                    }
                    throw userError;
                }

                // Fetch Posts
                const { data: userPosts, error: postsError } = await insforge.database
                    .from('posts')
                    .select('*, author:users!user_id(display_name, profile_pic, username)')
                    .eq('user_id', userData.id)
                    .order('created_at', { ascending: false });
                
                if (postsError) console.error('Error fetching posts:', postsError);

                // Fetch Liked Posts
                const { data: likesData, error: likesError } = await insforge.database
                    .from('likes')
                    .select('post_id, posts(*, author:users!user_id(display_name, profile_pic, username))')
                    .eq('user_id', userData.id)
                    .order('created_at', { ascending: false });

                if (likesError) console.error('Error fetching liked posts:', likesError);

                setProfile(userData);
                setEditData({
                    display_name: userData.display_name || '',
                    username: userData.username || '',
                    bio: userData.bio || ''
                });
                setPosts(userPosts || []);
                setLikedPosts(likesData?.map(l => l.posts).filter(p => p) || []);
                setLoading(false);
            } catch (err) {
                console.error('Profile fetch error:', err);
                if (user?.username === urlUsername) {
                    setProfile(user);
                    setEditData({
                        display_name: user.display_name || '',
                        username: user.username || '',
                        bio: user.bio || ''
                    });
                    setPosts([]);
                    setLikedPosts([]);
                } else {
                    setError('المستخدم غير موجود أو حدث خطأ في النظام.');
                }
                setLoading(false);
            }
        };
        fetchProfile();
    }, [urlUsername, user]);

    const handleUpload = async (e, type) => {
        const file = e.target.files[0];
        if (!file || !profile) return;

        try {
            const { data: uploadData, error: uploadError } = await insforge.storage
                .from('uploads')
                .uploadAuto(file, { size: file.size });
            if (uploadError) throw uploadError;
            
            const imageUrl = uploadData.url;
            
            const { data: updatedUser, error: updateError } = await insforge.database
                .from('users')
                .update({ [type]: imageUrl })
                .eq('id', profile.id)
                .select()
                .single();
            
            if (updateError) {
                alert(`خطأ في تحديث الصورة: ${updateError.message}`);
                throw updateError;
            }
            setProfile(updatedUser);
        } catch (err) {
            console.error(err);
        }
    };

    const handleUpdateProfile = async () => {
        if (!editData.username.trim() || !editData.display_name.trim()) {
            setEditError('الاسم واسم المستخدم مطلوبان.');
            return;
        }

        setEditLoading(true);
        setEditError('');

        const performUpdate = async () => {
            return await insforge.database
                .from('users')
                .upsert({
                    id: user.id,
                    display_name: editData.display_name,
                    username: editData.username.toLowerCase().replace(/[^a-z0-9_]/g, ''),
                    bio: editData.bio
                })
                .select()
                .single();
        };

        try {
            let { data: updatedUser, error: updateError } = await performUpdate();
            
            if (updateError && updateError.message.includes('JWT expired')) {
                await insforge.auth.getCurrentSession();
                const retry = await performUpdate();
                updatedUser = retry.data;
                updateError = retry.error;
            }

            if (updateError) {
                alert(`خطأ في تحديث البيانات: ${updateError.message}`);
                throw updateError;
            }

            setProfile(updatedUser);
            setIsEditing(false);
            if (onUpdate) onUpdate();
            
            if (updatedUser.username !== urlUsername) {
                navigate(`/profile/${updatedUser.username}`);
            }
        } catch (err) {
            setEditError(err.message || 'فشل تحديث البيانات.');
        } finally {
            setEditLoading(false);
        }
    };

    const handleLogout = async () => {
        if (window.confirm('هل أنت متأكد من تسجيل الخروج؟')) {
            await insforge.auth.signOut();
            navigate('/auth');
            window.location.reload();
        }
    };

    if (loading) return <div className="loading-screen">جاري التحميل...</div>;
    
    if (error && !profile) {
        return (
            <div className="profile-error glass-panel">
                <h2>عذراً!</h2>
                <p>{error}</p>
            </div>
        );
    }

    if (!profile) return <div className="loading-screen">لم يتم العثور على الملف الشخصي.</div>;

    const isOwnProfile = user?.id === profile.id;

    // Filter posts for Media tab
    const mediaPosts = posts.filter(post => post.image_url);

    const renderTabContent = () => {
        let contentPosts = [];
        let emptyMessage = '';

        if (activeTab === 'posts') {
            contentPosts = posts;
            emptyMessage = isOwnProfile ? 'لم تنشر أي شيء بعد. ابدأ بمشاركة أفكارك!' : 'لا توجد منشورات حتى الآن.';
        } else if (activeTab === 'media') {
            contentPosts = mediaPosts;
            emptyMessage = isOwnProfile ? 'لم تقم برفع أي وسائط بعد.' : 'لا توجد وسائط حتى الآن.';
        } else if (activeTab === 'likes') {
            contentPosts = likedPosts;
            emptyMessage = isOwnProfile ? 'لم تعجب بأي منشورات بعد.' : 'لا توجد إعجابات لعرضها.';
        }

        if (contentPosts.length === 0) {
            return <div className="no-posts">{emptyMessage}</div>;
        }

        return contentPosts.map(post => (
            <Post
                key={post.id}
                post={post}
                currentUser={user}
                onLikeUpdate={() => {}}
            />
        ));
    };

    return (
        <div className="profile-page">
            <div className="profile-header glass-panel">
                <div className="cover-photo">
                    {profile.cover_pic ? <img src={profile.cover_pic} alt="Cover" /> : <div className="placeholder-cover" />}
                    {isOwnProfile && (
                        <label className="edit-cover glass-panel">
                            <Camera size={20} />
                            <input type="file" hidden onChange={(e) => handleUpload(e, 'cover_pic')} />
                        </label>
                    )}
                </div>
                <div className="profile-info-section">
                    <div className="profile-main">
                        <div className="avatar-container">
                            <div className="profile-avatar glass-panel">
                                {profile.profile_pic ? <img src={profile.profile_pic} alt="Avatar" /> : (profile.display_name ? profile.display_name[0] : 'U')}
                            </div>
                            {isOwnProfile && (
                                <label className="edit-avatar glass-panel">
                                    <Camera size={16} />
                                    <input type="file" hidden onChange={(e) => handleUpload(e, 'profile_pic')} />
                                </label>
                            )}
                        </div>
                        
                        <div className="profile-actions-bar">
                            {isOwnProfile && !isEditing && (
                                <div className="profile-buttons-gap">
                                    <button className="edit-profile-btn glass-panel" onClick={() => setIsEditing(true)}>
                                        <Edit3 size={18} />
                                        تعديل
                                    </button>
                                    <button className="logout-btn glass-panel" onClick={handleLogout}>
                                        <LogOut size={18} />
                                    </button>
                                </div>
                            )}

                        </div>




                        {isEditing ? (
                            <div className="edit-form glass-panel">
                                <div className="edit-input-group">
                                    <UserIcon size={18} />
                                    <input 
                                        type="text" 
                                        value={editData.display_name} 
                                        onChange={(e) => setEditData({...editData, display_name: e.target.value})}
                                        placeholder="الاسم المعروض"
                                    />
                                </div>
                                <div className="edit-input-group">
                                    <AtSign size={18} />
                                    <input 
                                        type="text" 
                                        value={editData.username} 
                                        onChange={(e) => setEditData({...editData, username: e.target.value})}
                                        placeholder="اسم المستخدم"
                                    />
                                </div>
                                <div className="edit-input-group">
                                    <Info size={18} />
                                    <textarea 
                                        value={editData.bio} 
                                        onChange={(e) => setEditData({...editData, bio: e.target.value})}
                                        placeholder="النبذة الشخصية"
                                    />
                                </div>
                                {editError && <div className="edit-error">{editError}</div>}
                                <div className="edit-actions">
                                    <button className="save-btn" onClick={handleUpdateProfile} disabled={editLoading}>
                                        {editLoading ? 'جاري الحفظ...' : <><Check size={18}/> حفظ</>}
                                    </button>
                                    <button className="cancel-btn" onClick={() => setIsEditing(false)}>
                                        <X size={18}/> إلغاء
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="profile-details">
                                <h2>{profile.display_name}</h2>
                                <span className="username">@{profile.username}</span>
                                <p className="bio">{profile.bio || (isOwnProfile ? 'أضف نبذة شخصية لتعريف الناس بك!' : 'لا يوجد نبذة شخصية حتى الآن.')}</p>
                                <div className="stats-meta">
                                    <span><MapPin size={16} /> مسقط، عمان</span>
                                    <span><Calendar size={16} /> انضم في {profile.created_at ? new Date(profile.created_at).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long' }) : 'مارس 2026'}</span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="profile-content">
                <div className="tabs">
                    <button
                        className={activeTab === 'posts' ? 'active' : ''}
                        onClick={() => setActiveTab('posts')}
                    >
                        المنشورات
                    </button>
                    <button
                        className={activeTab === 'media' ? 'active' : ''}
                        onClick={() => setActiveTab('media')}
                    >
                        <ImageIcon size={16} style={{marginLeft: '4px'}} /> الوسائط
                    </button>
                    <button
                        className={activeTab === 'likes' ? 'active' : ''}
                        onClick={() => setActiveTab('likes')}
                    >
                        <Heart size={16} style={{marginLeft: '4px'}} /> الإعجابات
                    </button>
                </div>
                <div className="posts-list">
                    {renderTabContent()}
                </div>
            </div>
        </div>
    );
};

export default Profile;
