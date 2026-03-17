import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { insforge } from '../lib/insforge';
import { ChevronLeft, Lock, ShieldCheck, Eye, EyeOff } from 'lucide-react';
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

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      setMessage({ type: 'error', text: 'كلمات المرور غير متطابقة.' });
      return;
    }
    if (passwords.newPassword.length < 6) {
      setMessage({ type: 'error', text: 'يجب أن تكون كلمة المرور 6 أحرف على الأقل.' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const { error } = await insforge.auth.updateUser({
        password: passwords.newPassword
      });

      if (error) throw error;

      setMessage({ type: 'success', text: 'تم تحديث كلمة المرور بنجاح!' });
      setPasswords({ newPassword: '', confirmPassword: '' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'حدث خطأ أثناء التحديث.' });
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

          <form className="password-form glass-panel" onSubmit={handleUpdatePassword}>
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

            <button type="submit" className="primary-btn" disabled={loading}>
              {loading ? 'جاري التحديث...' : 'تحديث كلمة المرور'}
            </button>
          </form>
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
