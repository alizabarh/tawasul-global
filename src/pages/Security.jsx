import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { insforge } from '../lib/insforge';
import { ChevronLeft, Lock, ShieldCheck, Eye, EyeOff, KeyRound, ArrowRight } from 'lucide-react';
import './Security.css';

const Security = () => {
  const navigate = useNavigate();
  const [passwords, setPasswords] = useState({
    newPassword: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showPassword, setShowPassword] = useState(false);

  // مراحل تغيير كلمة المرور
  const [step, setStep] = useState(1); // 1: طلب الرمز، 2: إدخال الرمز وتغيير الباسورد
  const [otp, setOtp] = useState('');
  const [email, setEmail] = useState('');

  const handleRequestOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const { data: user } = await insforge.auth.getCurrentUser();
      if (!user?.email) throw new Error("لم يتم العثور على بريد إلكتروني للحساب.");

      setEmail(user.email);
      // Note: Password reset requires edge function - SDK doesn't support it directly
      setMessage({ type: 'info', text: 'ميزة إعادة تعيين كلمة المرور غير متاحة حالياً.' });
      // setStep(2);
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'حدث خطأ أثناء إرسال الرمز.' });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAndChangePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      setMessage({ type: 'error', text: 'كلمات المرور غير متطابقة.' });
      return;
    }
    if (passwords.newPassword.length < 6) {
      setMessage({ type: 'error', text: 'يجب أن تكون كلمة المرور 6 أحرف على الأقل.' });
      return;
    }
    if (otp.length < 6) {
      setMessage({ type: 'error', text: 'يرجى إدخال رمز التحقق المكون من 6 أرقام.' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      // Note: OTP verification and password update require edge functions - not available in SDK
      setMessage({ type: 'info', text: 'ميزة تغيير كلمة المرور تتطلب funciones edge غير متاحة حالياً.' });
      /*
      // 1. التأكد من صحة الرمز (OTP)
      const { error: verifyError } = await insforge.auth.verifyOtp({
        email: email,
        token: otp,
        type: 'recovery'
      });

      if (verifyError) {
        if (verifyError.message.includes('expired')) {
            throw new Error('انتهت صلاحية رمز التحقق، يرجى طلب رمز جديد.');
        }
        throw new Error('رمز التحقق غير صحيح.');
      }

      // 2. تحديث كلمة المرور
      const { error: updateError } = await insforge.auth.updateUser({
        password: passwords.newPassword
      });

      if (updateError) throw updateError;

      setMessage({ type: 'success', text: 'تم تحديث كلمة المرور بنجاح!' });
      setTimeout(() => navigate('/settings'), 2000);
      */
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="security-page">
      <header className="page-header">
        <button onClick={() => navigate(-1)} className="back-btn">
          <ChevronLeft size={24} />
        </button>
        <h2>الأمان والخصوصية</h2>
      </header>

      <div className="security-content">
        <section className="security-section">
          <div className="section-title">
            <Lock size={20} />
            <h3>تغيير كلمة المرور</h3>
          </div>

          {step === 1 ? (
            <div className="request-otp-box glass-panel">
                <p>لتغيير كلمة المرور، سنقوم بإرسال رمز تحقق إلى بريدك الإلكتروني المسجل.</p>
                <button className="primary-btn" onClick={handleRequestOTP} disabled={loading}>
                    {loading ? 'جاري الإرسال...' : 'إرسال رمز التحقق'}
                    <ArrowRight size={18} style={{marginRight: '8px'}} />
                </button>
                {message.text && <div className={`message ${message.type}`}>{message.text}</div>}
            </div>
          ) : (
            <form className="password-form glass-panel" onSubmit={handleVerifyAndChangePassword}>
              <div className="otp-input-group">
                <KeyRound size={20} className="icon" />
                <input
                    type="text"
                    placeholder="أدخل رمز التحقق (6 أرقام)"
                    maxLength="6"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    required
                />
              </div>

              <div className="input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="كلمة المرور الجديدة"
                  value={passwords.newPassword}
                  onChange={(e) => setPasswords({...passwords, newPassword: e.target.value})}
                  required
                />
                <button 
                  type="button"
                  className="toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <div className="input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="تأكيد كلمة المرور الجديدة"
                  value={passwords.confirmPassword}
                  onChange={(e) => setPasswords({...passwords, confirmPassword: e.target.value})}
                  required
                />
              </div>

              {message.text && (
                <div className={`message ${message.type}`}>
                  {message.text}
                </div>
              )}

              <div className="action-buttons">
                <button type="submit" className="primary-btn" disabled={loading}>
                    {loading ? 'جاري التحديث...' : 'تأكيد التغيير'}
                </button>
                <button type="button" className="text-btn" onClick={() => setStep(1)}>
                    إعادة إرسال الرمز
                </button>
              </div>
            </form>
          )}
        </section>

        <section className="security-section">
          <div className="section-title">
            <ShieldCheck size={20} />
            <h3>إعدادات الخصوصية</h3>
          </div>
          <div className="privacy-list glass-panel">
            <div className="privacy-item">
              <div className="item-text">
                <span>حساب خاص</span>
                <p>السماح للمتابعين فقط برؤية منشوراتك</p>
              </div>
              <input type="checkbox" className="ios-switch" />
            </div>
            <div className="privacy-item">
              <div className="item-text">
                <span>إظهار حالة النشاط</span>
                <p>السماح للآخرين بمعرفة متى تكون متصلاً</p>
              </div>
              <input type="checkbox" className="ios-switch" defaultChecked />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Security;
