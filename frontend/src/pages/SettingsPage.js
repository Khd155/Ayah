import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import axios from 'axios';
import { Save } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function SettingsPage() {
  const [config, setConfig] = useState({
    web_app_url: '',
    form_id: '',
    sheet_id: '',
    admin_password: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchConfig = async () => {
    try {
      const response = await axios.get(`${API}/config`);
      setConfig(response.data);
    } catch (error) {
      toast.error('فشل تحميل الإعدادات');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfig();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      await axios.put(`${API}/config`, config);
      toast.success('تم حفظ الإعدادات بنجاح');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'فشل حفظ الإعدادات');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-accent"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="fade-in">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2 text-right">الإعدادات</h1>
          <p className="text-textSecondary text-right">تكوين النظام والاتصال بـ Google Apps Script</p>
        </div>

        <form onSubmit={handleSave} className="glass-card rounded-xl p-8" data-testid="settings-form">
          <div className="space-y-6">
            <div>
              <label className="block text-right text-sm font-medium text-textPrimary mb-2">
                Google Apps Script Web App URL *
              </label>
              <input
                type="url"
                value={config.web_app_url}
                onChange={(e) => setConfig({ ...config, web_app_url: e.target.value })}
                className="w-full px-4 py-3 bg-background/50 border border-border rounded-lg text-white text-right focus:border-primary focus:ring-1 focus:ring-primary/50 outline-none transition-colors font-sans"
                placeholder="https://script.google.com/macros/s/.../exec"
                dir="ltr"
                required
                data-testid="web-app-url-input"
              />
              <p className="text-xs text-textSecondary mt-2 text-right">
                رابط Web App من Google Apps Script
              </p>
            </div>

            <div>
              <label className="block text-right text-sm font-medium text-textPrimary mb-2">
                Google Form ID
              </label>
              <input
                type="text"
                value={config.form_id}
                onChange={(e) => setConfig({ ...config, form_id: e.target.value })}
                className="w-full px-4 py-3 bg-background/50 border border-border rounded-lg text-white text-right focus:border-primary focus:ring-1 focus:ring-primary/50 outline-none transition-colors font-sans"
                placeholder="1a2b3c4d5e6f..."
                dir="ltr"
                data-testid="form-id-input"
              />
              <p className="text-xs text-textSecondary mt-2 text-right">
                معرف نموذج Google Form
              </p>
            </div>

            <div>
              <label className="block text-right text-sm font-medium text-textPrimary mb-2">
                Google Sheet ID
              </label>
              <input
                type="text"
                value={config.sheet_id}
                onChange={(e) => setConfig({ ...config, sheet_id: e.target.value })}
                className="w-full px-4 py-3 bg-background/50 border border-border rounded-lg text-white text-right focus:border-primary focus:ring-1 focus:ring-primary/50 outline-none transition-colors font-sans"
                placeholder="1a2b3c4d5e6f..."
                dir="ltr"
                data-testid="sheet-id-input"
              />
              <p className="text-xs text-textSecondary mt-2 text-right">
                معرف جدول Google Sheet
              </p>
            </div>

            <div>
              <label className="block text-right text-sm font-medium text-textPrimary mb-2">
                كلمة مرور الأدمن الافتراضية
              </label>
              <input
                type="password"
                value={config.admin_password}
                onChange={(e) => setConfig({ ...config, admin_password: e.target.value })}
                className="w-full px-4 py-3 bg-background/50 border border-border rounded-lg text-white text-right focus:border-primary focus:ring-1 focus:ring-primary/50 outline-none transition-colors"
                placeholder="كلمة مرور الإدارة"
                data-testid="admin-password-input"
              />
              <p className="text-xs text-textSecondary mt-2 text-right">
                كلمة مرور الدخول الافتراضية (لا تستخدم حاليًا)
              </p>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-border">
            <button
              type="submit"
              disabled={saving}
              className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black font-bold py-3 px-6 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed gold-glow"
              data-testid="save-settings-button"
            >
              {saving ? (
                <span>جاري الحفظ...</span>
              ) : (
                <>
                  <span>حفظ الإعدادات</span>
                  <Save className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        </form>

        <div className="mt-6 glass-card rounded-xl p-6">
          <h3 className="text-lg font-bold text-white mb-4 text-right">ملاحظات مهمة</h3>
          <ul className="space-y-2 text-textSecondary text-sm text-right">
            <li>• يجب نشر Google Apps Script كـ Web App أولاً</li>
            <li>• تأكد من أن Web App مفتوح للجميع (Anyone) للعمل بشكل صحيح</li>
            <li>• احفظ الرابط الكامل مع /exec في النهاية</li>
            <li>• Form ID و Sheet ID اختياريان للميزات المستقبلية</li>
          </ul>
        </div>
      </div>
    </DashboardLayout>
  );
}
