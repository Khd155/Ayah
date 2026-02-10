import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, Trophy } from 'lucide-react';
import { toast } from 'sonner';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const result = await login(username, password);
    
    if (result.success) {
      toast.success('تم تسجيل الدخول بنجاح');
      navigate('/dashboard');
    } else {
      toast.error(result.error);
    }
    
    setLoading(false);
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center bg-cover bg-center relative"
      style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1754344457472-65bbb924d5e4?crop=entropy&cs=srgb&fm=jpg&q=85)' }}
      dir="rtl"
    >
      <div className="absolute inset-0 bg-background/90 backdrop-blur-sm"></div>
      
      <div className="relative z-10 w-full max-w-md mx-4">
        <div className="glass-card rounded-2xl p-8 shadow-2xl border border-white/10">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-accent/20 mb-4 gold-glow">
              <Trophy className="w-8 h-8 text-accent" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">لوحة التحكم</h1>
            <p className="text-textSecondary">إدارة المسابقة</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-right text-sm font-medium text-textPrimary mb-2">
                اسم المستخدم
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 bg-background/50 border border-border rounded-lg text-white text-right focus:border-primary focus:ring-1 focus:ring-primary/50 outline-none transition-colors"
                placeholder="أدخل اسم المستخدم"
                required
                data-testid="username-input"
              />
            </div>

            <div>
              <label className="block text-right text-sm font-medium text-textPrimary mb-2">
                كلمة المرور
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-background/50 border border-border rounded-lg text-white text-right focus:border-primary focus:ring-1 focus:ring-primary/50 outline-none transition-colors"
                placeholder="أدخل كلمة المرور"
                required
                data-testid="password-input"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black font-bold py-3 px-6 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed gold-glow"
              data-testid="login-button"
            >
              {loading ? (
                <span>جاري التحميل...</span>
              ) : (
                <>
                  <span>تسجيل الدخول</span>
                  <LogIn className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-textSecondary">
            <p>المستخدم الافتراضي: admin</p>
            <p className="mt-1">كلمة المرور الافتراضية: 123456</p>
          </div>
        </div>
      </div>
    </div>
  );
}
