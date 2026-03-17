import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { insforge } from '../lib/insforge';
import { Shield, Lock, Mail, Check, ChevronLeft, ArrowLeft, RefreshCw, KeyRound, Eye, EyeOff } from 'lucide-react';
import './Security.css';

const Security = ({ user }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [step, setStep] = useState(1); // 1: Send Code, 2: Verification & Reset
  
  const [formData, setFormData] = useState({
    code: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [showPass, setShowPass] = useState(false);

  const handleSendCode = async () => {
    setLoading(true);
    setError('');
    try {
      const { error: resetError } = await insforge.auth.sendResetPasswordEmail({ 
        email: user.email 
      });
      if (resetError) throw resetError;
      
      setStep(2);
      setSuccess('تم إرسال رمز التحقق إلى بريدك الإلكتروني.');
    } catch (err) {
      setError(err.message || 'فشل إرسال الرمز. يرجى المحاولة لاحقاً.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (formData.newPassword !== formData.confirmPassword) {
      setError('كلمات المرور غير متطابقة.');
      return;
    }
    if (formData.newPassword.length < 6) {
      setError('يجب أن تكون كلمة المرور 6 أحرف على الأقل.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      // Step 2: Exchange code for token
      const { data: exchangeData, error: exchangeError } = await insforge.auth.exchangeResetPasswordToken({
        email: user.email,
        code: formData.code
      });
      if (exchangeError) throw exchangeError;

      // Step 3: Reset password
      const { error: resetError } = await insforge.auth.resetPassword({
        newPassword: formData.newPassword,
        otp: exchangeData.token
      });
      if (resetError) throw resetError;

      setSuccess('تم تغيير كلمة المرور بنجاح!');
      setStep(1);
      setFormData({ code: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => navigate('/settings'), 2000);
    } catch (err) {
      setError(err.message || 'فشل تغيير كلمة المرور. تأكد من صحة الرمز.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="security-page">
      <header className="security-header">
        <button onClick={() => navigate(-1)} className="back-btn">
          <ChevronLeft size={24} />
        </button>
        <h2>الأمان والخصوصية</h2>
      </header>

      <div className="security-content">
        <section className="security-section">
          <h3>تغيير كلمة المرور</h3>
          <div className="security-card glass-panel">
            {step === 1 ? (
              <div className="password-flow">
                <p className="info-text">
                  لتغيير كلمة مرورك، سنقوم بإرسال رمز تحقق إلى بريدك الإلكتروني المسجل:
                  <br />
                  <strong>{user?.email}</strong>
                </p>
                {success && <div className="security-success">{success}</div>}
                {error && <div className="security-error">{error}</div>}
                <button 
                  className="action-btn primary" 
                  onClick={handleSendCode}
                  disabled={loading}
                >
                  {loading ? <RefreshCw size={20} className="animate-spin" /> : <Mail size={20} />}
                  إرسال الرمز
                </button>
              </div>
            ) : (
              <form onSubmit={handleResetPassword} className="password-flow">
                <div className="security-input-group">
                  <Lock size={18} />
                  <input 
                    type="text" 
                    placeholder="رمز التحقق (6 أرقام)" 
                    value={formData.code}
                    onChange={(e) => setFormData({...formData, code: e.target.value})}
                    required
                  />
                </div>
                <div className="security-input-group">
                  <KeyRound size={18} />
                  <input 
                    type={showPass ? "text" : "password"} 
                    placeholder="كلمة المرور الجديدة" 
                    value={formData.newPassword}
                    onChange={(e) => setFormData({...formData, newPassword: e.target.value})}
                    required
                  />
                  <button 
                    type="button" 
                    className="pass-toggle" 
                    onClick={() => setShowPass(!showPass)}
                    style={{ background: 'none', border: 'none', position: 'absolute', left: '15px', color: 'var(--text-muted)', cursor: 'pointer' }}
                  >
                    {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <div className="security-input-group">
                  <KeyRound size={18} />
                  <input 
                    type={showPass ? "text" : "password"} 
                    placeholder="تأكيد كلمة المرور" 
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                    required
                  />
                </div>
                
                {error && <div className="security-error">{error}</div>}
                
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button 
                    type="submit" 
                    className="action-btn primary" 
                    style={{ flex: 1 }}
                    disabled={loading}
                  >
                    {loading ? <RefreshCw size={20} className="animate-spin" /> : <Check size={20} />}
                    تحديث كلمة المرور
                  </button>
                  <button 
                    type="button" 
                    className="action-btn" 
                    style={{ background: 'var(--bg-hover)', color: 'var(--text-main)' }}
                    onClick={() => setStep(1)}
                  >
                    إلغاء
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>

        <section className="security-section">
          <h3>إعدادات إضافية</h3>
          <div className="security-list glass-panel">
            <div className="security-item">
              <div className="item-icon"><Shield size={20} /></div>
              <div className="item-info">
                <span>المصادقة الثنائية (2FA)</span>
                <p>قريباً: إضافة طبقة أمان إضافية لحسابك</p>
              </div>
              <div className="status-badge">غير مفعل</div>
            </div>
            <div className="security-item">
              <div className="item-icon"><RefreshCw size={20} /></div>
              <div className="item-info">
                <span>الجلسات النشطة</span>
                <p>إدارة الأجهزة المسجل دخولها حالياً</p>
              </div>
              <div className="status-badge active">نشط الآن</div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Security;
