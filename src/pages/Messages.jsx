import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { insforge } from '../lib/insforge';
import { Send, Search, ArrowRight, MessageCircle } from 'lucide-react';
import '../styles/Messages.css';

const Messages = ({ user }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const messagesEndRef = useRef(null);

    const [contacts, setContacts] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [loadingContacts, setLoadingContacts] = useState(true);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [sending, setSending] = useState(false);

    // جلب قائمة الأشخاص الذين تواصل معهم المستخدم (أو الذين يتابعهم)
    useEffect(() => {
        const fetchContacts = async () => {
            if (!user?.id) return;
            setLoadingContacts(true);
            try {
                // جلب المستخدمين الذين تبادل معهم الرسائل
                const { data: msgData } = await insforge.database
                    .from('messages')
                    .select('sender_id, receiver_id')
                    .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`);

                const contactIds = new Set();
                (msgData || []).forEach(m => {
                    if (m.sender_id !== user.id) contactIds.add(m.sender_id);
                    if (m.receiver_id !== user.id) contactIds.add(m.receiver_id);
                });

                // جلب المتابَعين أيضاً
                const { data: followsData } = await insforge.database
                    .from('follows')
                    .select('following_id')
                    .eq('follower_id', user.id);

                (followsData || []).forEach(f => contactIds.add(f.following_id));

                if (contactIds.size > 0) {
                    const { data: usersData } = await insforge.database
                        .from('users')
                        .select('id, display_name, username, profile_pic')
                        .in('id', Array.from(contactIds));

                    setContacts(usersData || []);
                }
            } catch (err) {
                console.error('Error fetching contacts:', err);
            } finally {
                setLoadingContacts(false);
            }
        };

        fetchContacts();
    }, [user]);

    // التحقق إذا جاء المستخدم من صفحة الاستكشاف مع ?user=username
    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const targetUsername = params.get('user');
        if (targetUsername && contacts.length >= 0) {
            // البحث في جهات الاتصال أولاً
            const found = contacts.find(c => c.username === targetUsername);
            if (found) {
                setSelectedUser(found);
            } else {
                // جلب بيانات المستخدم من قاعدة البيانات
                const fetchTarget = async () => {
                    const { data } = await insforge.database
                        .from('users')
                        .select('id, display_name, username, profile_pic')
                        .eq('username', targetUsername)
                        .single();
                    if (data) {
                        setSelectedUser(data);
                        setContacts(prev => {
                            const exists = prev.find(c => c.id === data.id);
                            return exists ? prev : [data, ...prev];
                        });
                    }
                };
                fetchTarget();
            }
            // مسح الـ query param من الـ URL
            navigate('/messages', { replace: true });
        }
    }, [location.search, contacts]);

    // جلب الرسائل مع المستخدم المحدد
    useEffect(() => {
        if (!selectedUser || !user?.id) return;

        const fetchMessages = async () => {
            setLoadingMessages(true);
            try {
                const { data } = await insforge.database
                    .from('messages')
                    .select('*')
                    .or(
                        `and(sender_id.eq.${user.id},receiver_id.eq.${selectedUser.id}),and(sender_id.eq.${selectedUser.id},receiver_id.eq.${user.id})`
                    )
                    .order('created_at', { ascending: true });

                setMessages(data || []);
            } catch (err) {
                console.error('Error fetching messages:', err);
            } finally {
                setLoadingMessages(false);
            }
        };

        fetchMessages();

        // تحديث تلقائي كل 5 ثواني
        const interval = setInterval(fetchMessages, 5000);
        return () => clearInterval(interval);
    }, [selectedUser, user]);

    // الانتقال لأسفل عند وصول رسائل جديدة
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = async () => {
        if (!newMessage.trim() || !selectedUser || !user || sending) return;
        setSending(true);

        const optimisticMsg = {
            id: `temp-${Date.now()}`,
            sender_id: user.id,
            receiver_id: selectedUser.id,
            content: newMessage,
            created_at: new Date().toISOString(),
        };

        setMessages(prev => [...prev, optimisticMsg]);
        setNewMessage('');

        try {
            const { error } = await insforge.database
                .from('messages')
                .insert([{
                    sender_id: user.id,
                    receiver_id: selectedUser.id,
                    content: newMessage.trim()
                }]);

            if (error) {
                console.error('Send error:', error);
                setMessages(prev => prev.filter(m => m.id !== optimisticMsg.id));
            }
        } catch (err) {
            console.error(err);
        } finally {
            setSending(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const filteredContacts = contacts.filter(c =>
        c.display_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.username?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const formatTime = (iso) => {
        const d = new Date(iso);
        return d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className="messages-page glass-panel">
            {/* قائمة جهات الاتصال */}
            <div className="contacts-list">
                <div className="contacts-header">
                    <h3>الرسائل</h3>
                </div>
                <div className="search-box glass-panel">
                    <Search size={16} />
                    <input
                        type="text"
                        placeholder="بحث..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <div className="contacts-scroll">
                    {loadingContacts ? (
                        <div className="contacts-loading">جاري التحميل...</div>
                    ) : filteredContacts.length === 0 ? (
                        <div className="contacts-empty">
                            <MessageCircle size={36} strokeWidth={1} />
                            <p>لا توجد محادثات بعد</p>
                            <button
                                className="explore-link"
                                onClick={() => navigate('/explore')}
                            >
                                استكشف المستخدمين
                            </button>
                        </div>
                    ) : (
                        filteredContacts.map(contact => (
                            <div
                                key={contact.id}
                                className={`contact-item ${selectedUser?.id === contact.id ? 'active' : ''}`}
                                onClick={() => setSelectedUser(contact)}
                            >
                                <div className="contact-avatar">
                                    {contact.profile_pic ? (
                                        <img src={contact.profile_pic} alt={contact.display_name} />
                                    ) : (
                                        contact.display_name?.[0] || '?'
                                    )}
                                </div>
                                <div className="contact-info">
                                    <h4>{contact.display_name}</h4>
                                    <span>@{contact.username}</span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* نافذة المحادثة */}
            <div className="chat-window">
                {!selectedUser ? (
                    <div className="chat-empty">
                        <MessageCircle size={56} strokeWidth={1} />
                        <h3>اختر محادثة</h3>
                        <p>اختر شخصاً من القائمة أو تصفّح المستخدمين</p>
                        <button
                            className="explore-link-btn"
                            onClick={() => navigate('/explore')}
                        >
                            <ArrowRight size={16} />
                            استكشف المستخدمين
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="chat-header">
                            <div
                                className="chat-header-user"
                                onClick={() => navigate(`/profile/${selectedUser.username}`)}
                            >
                                <div className="chat-avatar">
                                    {selectedUser.profile_pic ? (
                                        <img src={selectedUser.profile_pic} alt={selectedUser.display_name} />
                                    ) : (
                                        selectedUser.display_name?.[0]
                                    )}
                                </div>
                                <div>
                                    <h4>{selectedUser.display_name}</h4>
                                    <span>@{selectedUser.username}</span>
                                </div>
                            </div>
                        </div>

                        <div className="chat-messages">
                            {loadingMessages ? (
                                <div className="messages-loading">جاري التحميل...</div>
                            ) : messages.length === 0 ? (
                                <div className="no-messages">
                                    ابدأ محادثة مع {selectedUser.display_name} 👋
                                </div>
                            ) : (
                                messages.map((msg) => (
                                    <div
                                        key={msg.id}
                                        className={`message-bubble ${msg.sender_id === user?.id ? 'sent' : 'received'}`}
                                    >
                                        <span className="msg-text">{msg.content}</span>
                                        <span className="msg-time">{formatTime(msg.created_at)}</span>
                                    </div>
                                ))
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        <div className="chat-input-area">
                            <input
                                type="text"
                                placeholder={`رسالة إلى ${selectedUser.display_name}...`}
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                onKeyDown={handleKeyDown}
                                disabled={sending}
                            />
                            <button
                                className={`send-btn ${sending ? 'sending' : ''}`}
                                onClick={handleSend}
                                disabled={!newMessage.trim() || sending}
                            >
                                <Send size={18} />
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default Messages;
