import React, { useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Play, Square, RefreshCw, Trash2, Archive, Send, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function DashboardPage() {
  const { hasPermission } = useAuth();
  const [loading, setLoading] = useState({});

  const executeAction = async (action, label) => {
    setLoading(prev => ({ ...prev, [action]: true }));
    
    try {
      const response = await axios.post(`${API}/script/execute`, { action });
      
      if (response.data.status === 'success') {
        toast.success(response.data.message);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || `فشل تنفيذ ${label}`);
    } finally {
      setLoading(prev => ({ ...prev, [action]: false }));
    }
  };

  const actions = [
    {
      action: 'openForm',
      label: 'فتح النموذج',
      icon: Play,
      color: 'from-green-500 to-emerald-600',
      permission: 'control_form'
    },
    {
      action: 'closeForm',
      label: 'إغلاق النموذج',
      icon: Square,
      color: 'from-red-500 to-rose-600',
      permission: 'control_form'
    },
    {
      action: 'update',
      label: 'تحديث السؤال',
      icon: RefreshCw,
      color: 'from-blue-500 to-cyan-600',
      permission: 'control_form'
    },
    {
      action: 'update_open',
      label: 'تحديث وفتح',
      icon: RefreshCw,
      color: 'from-purple-500 to-violet-600',
      permission: 'control_form'
    },
    {
      action: 'delete',
      label: 'حذف الردود',
      icon: Trash2,
      color: 'from-orange-500 to-amber-600',
      permission: 'all'
    },
    {
      action: 'backup',
      label: 'نسخة احتياطية',
      icon: Archive,
      color: 'from-indigo-500 to-purple-600',
      permission: 'all'
    },
    {
      action: 'results1',
      label: 'إرسال نتائج السؤال',
      icon: Send,
      color: 'from-pink-500 to-rose-600',
      permission: 'control_form'
    },
    {
      action: 'results3',
      label: 'إرسال نتائج 3 أسئلة',
      icon: Send,
      color: 'from-amber-500 to-yellow-600',
      permission: 'control_form'
    },
  ];

  return (
    <DashboardLayout>
      <div className="fade-in">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2 text-right">لوحة التحكم</h1>
          <p className="text-textSecondary text-right">إدارة المسابقة والنموذج</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="dashboard-actions">
          {actions.map((item) => {
            if (item.permission !== 'view' && !hasPermission(item.permission)) return null;
            
            const isLoading = loading[item.action];
            const Icon = item.icon;
            
            return (
              <button
                key={item.action}
                onClick={() => executeAction(item.action, item.label)}
                disabled={isLoading}
                className={`glass-card rounded-xl p-6 hover:scale-105 transition-all duration-300 group disabled:opacity-50 disabled:cursor-not-allowed`}
                data-testid={`action-${item.action}`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${item.color} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                    {isLoading ? (
                      <Loader2 className="w-6 h-6 text-white animate-spin" />
                    ) : (
                      <Icon className="w-6 h-6 text-white" />
                    )}
                  </div>
                </div>
                <h3 className="text-lg font-bold text-white text-right mb-1">{item.label}</h3>
                <p className="text-sm text-textSecondary text-right">
                  {isLoading ? 'جاري التنفيذ...' : 'اضغط للتنفيذ'}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
}
