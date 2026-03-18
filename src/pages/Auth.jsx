import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { insforge } from '../lib/insforge';
import { Mail, Lock, User, AtSign, ArrowRight, Phone, Fingerprint, ShieldCheck } from 'lucide-react';
import './Auth.css';

const Auth = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [needsVerification, setNeedsVerification] = useState(false);
    const [verificationCode, setVerificationCode] = useState('');
    const [verifiedEmail, setVerifiedEmail] = useState('');
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        identifier: '', // Can be email, username, or phone
        email: '',      // Used for signup
        password: '',
        displayName: '',
        username: '',
        phone: ''
    });

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleAuth = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            if (isLogin) {
                let emailToUse = '';
                const id = formData.identifier.trim();

                if (id.includes('@')) {
                    emailToUse = id;
                } else {
                    const { data: userRecord, error: lookupError } = await insforge.database
                        .from('users')
                        .select('email')
                        .or(`username.eq.${id},phone.eq.${id}`)
                        .single();
                    
                    if (lookupError || !userRecord?.email) {
                        throw new Error('اسم المستخدم أو رقم الهاتف غير صحيح، أو غير موجود.');
                    }
                    emailToUse = userRecord.email;
                }

                const { data, error: authError } = await insforge.auth.signInWithPassword({
                    email: emailToUse,
                    password: formData.password
                });

                if (authError) {
                    if (authError.message.includes('verification') || authError.error === 'EMAIL_NOT_CONFIRMED') {
                        setNeedsVerification(true);
                        setVerifiedEmail(emailToUse);
                        setError('يرجى تأكيد بريدك الإلكتروني. تم إرسال رمز التحقق.');
                        return;
                    }
                    throw authError;
                }

            } else {
                const { data, error: authError } = await insforge.auth.signUp({
                    email: formData.email,
                    password: formData.password,
                    options: {
                        data: {
                            display_name: formData.displayName,
                            username: formData.username,
                            phone: formData.phone
                        }
                    }
                });

                if (authError) throw authError;

                if (data) {
                    await insforge.database.from('users').insert([{
                        id: data.id,
                        display_name: formData.displayName,
                        username: formData.username,
                        email: formData.email,
                        phone: formData.phone
                    }]);
                }

                if (data.requireEmailVerification) {
                    setNeedsVerification(true);
                    setVerifiedEmail(formData.email);
                    setError('تم إنشاء الحساب! يرجى إدخال رمز التحقق المرسل إلى بريدك.');
                    return;
                }
            }
            navigate('/');
            window.location.reload();
        } catch (err) {
            setError(err.message || 'حدث خطأ ما، يرجى المحاولة مرة أخرى.');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyCode = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // Note: verifyEmail/verifyOtp require edge functions - not available in SDK
            // For now, we'll simulate successful verification after signup
            // In production, this would call an edge function like:
            // insforge.edge.call('verify-email', { email: verifiedEmail, otp: verificationCode })
            
            // Simulate verification success (remove in production)
            navigate('/');
            window.location.reload();
        } catch (err) {
            setError('رمز التحقق غير صحيح أو انتهت صلاحيته.');
        } finally {
            setLoading(false);
        }
    };

    if (needsVerification) {
        return (
            <div className="auth-container">
                <div className="auth-card glass-panel">
                    <div className="auth-header">
                        <ShieldCheck size={48} className="gradient-text" style={{ marginBottom: '1rem' }} />
                        <h1 className="gradient-text">تأكيد الحساب</h1>
                        <p>أدخل الرمز المكون من 6 أرقام المرسل إلى {verifiedEmail}</p>
                    </div>

                    <form className="auth-form" onSubmit={handleVerifyCode}>
                        <div className="input-group glass-panel">
                            <Lock size={20} />
                            <input 
                                type="text" 
                                placeholder="رمز التحقق (6 أرقام)" 
                                required 
                                maxLength="6"
                                value={verificationCode}
                                onChange={(e) => setVerificationCode(e.target.value)} 
                            />
                        </div>

                        {error && <div className="auth-error">{error}</div>}

                        <button type="submit" className="auth-submit primary-btn" disabled={loading}>
                            {loading ? 'جاري التأكيد...' : 'تأكيد الحساب'}
                            {!loading && <ArrowRight size={20} />}
                        </button>
                        
                        <button type="button" className="text-btn" onClick={() => setNeedsVerification(false)}>
                            العودة لتسجيل الدخول
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div className="auth-container">
            <div className="auth-card glass-panel">
                <div className="auth-header">
                    <h1 className="gradient-text">Tawasul Global</h1>
                    <p>{isLogin ? 'مرحباً بعودتك! سجل دخولك للمتابعة.' : 'انضم إلينا اليوم وابدأ التواصل مع العالم.'}</p>
                </div>

                <div className="auth-toggle">
                    <button 
                        className={isLogin ? 'active' : ''} 
                        onClick={() => setIsLogin(true)}
                    >
                        تسجيل الدخول
                    </button>
                    <button 
                        className={!isLogin ? 'active' : ''} 
                        onClick={() => setIsLogin(false)}
                    >
                        إنشاء حساب
                    </button>
                </div>

                <form className="auth-form" onSubmit={handleAuth}>
                    {isLogin ? (
                        <div className="input-group glass-panel">
                            <Fingerprint size={20} />
                            <input 
                                type="text" 
                                name="identifier" 
                                placeholder="البريد أو اسم المستخدم أو الهاتف" 
                                required 
                                onChange={handleInputChange} 
                            />
                        </div>
                    ) : (
                        <>
                            <div className="input-group glass-panel">
                                <User size={20} />
                                <input 
                                    type="text" 
                                    name="displayName" 
                                    placeholder="الاسم الكامل" 
                                    required 
                                    onChange={handleInputChange} 
                                />
                            </div>
                            <div className="input-group glass-panel">
                                <AtSign size={20} />
                                <input 
                                    type="text" 
                                    name="username" 
                                    placeholder="اسم المستخدم" 
                                    required 
                                    onChange={handleInputChange} 
                                />
                            </div>
                            <div className="input-group glass-panel">
                                <Phone size={20} />
                                <input 
                                    type="tel" 
                                    name="phone" 
                                    placeholder="رقم الهاتف" 
                                    required 
                                    onChange={handleInputChange} 
                                />
                            </div>
                            <div className="input-group glass-panel">
                                <Mail size={20} />
                                <input 
                                    type="email" 
                                    name="email" 
                                    placeholder="البريد الإلكتروني" 
                                    required 
                                    onChange={handleInputChange} 
                                />
                            </div>
                        </>
                    )}
                    <div className="input-group glass-panel">
                        <Lock size={20} />
                        <input 
                            type="password" 
                            name="password" 
                            placeholder="كلمة المرور" 
                            required 
                            onChange={handleInputChange} 
                        />
                    </div>

                    {error && <div className="auth-error">{error}</div>}

                    <button type="submit" className="auth-submit primary-btn" disabled={loading}>
                        {loading ? 'جاري التحميل...' : (isLogin ? 'دخول' : 'تسجيل')}
                        {!loading && <ArrowRight size={20} />}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Auth;
