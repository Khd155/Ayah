import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import axios from 'axios';
import { Plus, Trash2, Shield } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function UsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newUser, setNewUser] = useState({ username: '', password: '', role: 'viewer' });

  const fetchUsers = async () => {
    try {
      const response = await axios.get(`${API}/users`);
      setUsers(response.data);
    } catch (error) {
      toast.error('فشل تحميل المستخدمين');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/users`, newUser);
      toast.success('تم إضافة المستخدم بنجاح');
      setShowAddModal(false);
      setNewUser({ username: '', password: '', role: 'viewer' });
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'فشل إضافة المستخدم');
    }
  };

  const handleDeleteUser = async (userId, username) => {
    if (!window.confirm(`هل أنت متأكد من حضف ${username}؟`)) return;
    
    try {
      await axios.delete(`${API}/users/${userId}`);
      toast.success('تم حذف المستخدم بنجاح');
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'فشل حذف المستخدم');
    }
  };

  const getRoleLabel = (role) => {
    const labels = {
      super_admin: 'مدير رئيسي',
      admin: 'مدير',
      viewer: 'مشاهد'
    };
    return labels[role] || role;
  };

  const getRoleColor = (role) => {
    const colors = {
      super_admin: 'bg-accent/20 text-accent',
      admin: 'bg-primary/20 text-primary',
      viewer: 'bg-textSecondary/20 text-textSecondary'
    };
    return colors[role] || 'bg-gray-500/20 text-gray-500';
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
        <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
          <div className="text-right">
            <h1 className="text-4xl font-bold text-white mb-2">إدارة المستخدمين</h1>
            <p className="text-textSecondary">إضافة وحذف وتعديل المستخدمين</p>
          </div>
          {currentUser?.role === 'super_admin' && (
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black font-bold py-2 px-6 rounded-lg transition-all duration-300 flex items-center gap-2 gold-glow"
              data-testid="add-user-button"
            >
              <span>إضافة مستخدم</span>
              <Plus className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="glass-card rounded-xl overflow-hidden" data-testid="users-table">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-surfaceHighlight">
                <tr>
                  <th className="px-6 py-4 text-right text-sm font-bold text-white">الإجراءات</th>
                  <th className="px-6 py-4 text-right text-sm font-bold text-white">آخر دخول</th>
                  <th className="px-6 py-4 text-right text-sm font-bold text-white">الصلاحية</th>
                  <th className="px-6 py-4 text-right text-sm font-bold text-white">اسم المستخدم</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users.map((user, index) => (
                  <tr key={user.id} className="hover:bg-white/5 transition-colors" data-testid={`user-row-${index}`}>
                    <td className="px-6 py-4 text-right">
                      {currentUser?.role === 'super_admin' && user.username !== 'admin' && (
                        <button
                          onClick={() => handleDeleteUser(user.id, user.username)}
                          className="text-error hover:bg-error/10 p-2 rounded-lg transition-colors"
                          data-testid={`delete-user-${index}`}
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right text-sm text-textSecondary">
                      {user.last_login 
                        ? new Date(user.last_login).toLocaleString('ar-SA', { 
                            year: 'numeric', 
                            month: '2-digit', 
                            day: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit'
                          })
                        : 'لم يدخل بعد'
                      }
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getRoleColor(user.role)}`}>
                        {getRoleLabel(user.role)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right text-sm text-white font-bold">{user.username}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-6 text-center text-textSecondary text-sm">
          <p>إجمالي المستخدمين: {users.length}</p>
        </div>
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" dir="rtl">
          <div className="glass-card rounded-xl p-8 w-full max-w-md" data-testid="add-user-modal">
            <h2 className="text-2xl font-bold text-white mb-6 text-right">إضافة مستخدم جديد</h2>
            
            <form onSubmit={handleAddUser} className="space-y-4">
              <div>
                <label className="block text-right text-sm font-medium text-textPrimary mb-2">
                  اسم المستخدم
                </label>
                <input
                  type="text"
                  value={newUser.username}
                  onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                  className="w-full px-4 py-2 bg-background/50 border border-border rounded-lg text-white text-right focus:border-primary focus:ring-1 focus:ring-primary/50 outline-none transition-colors"
                  required
                  data-testid="new-username-input"
                />
              </div>

              <div>
                <label className="block text-right text-sm font-medium text-textPrimary mb-2">
                  كلمة المرور
                </label>
                <input
                  type="password"
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  className="w-full px-4 py-2 bg-background/50 border border-border rounded-lg text-white text-right focus:border-primary focus:ring-1 focus:ring-primary/50 outline-none transition-colors"
                  required
                  data-testid="new-password-input"
                />
              </div>

              <div>
                <label className="block text-right text-sm font-medium text-textPrimary mb-2">
                  الصلاحية
                </label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                  className="w-full px-4 py-2 bg-background/50 border border-border rounded-lg text-white text-right focus:border-primary focus:ring-1 focus:ring-primary/50 outline-none transition-colors"
                  data-testid="new-role-select"
                >
                  <option value="viewer">مشاهد</option>
                  <option value="admin">مدير</option>
                  <option value="super_admin">مدير رئيسي</option>
                </select>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setNewUser({ username: '', password: '', role: 'viewer' });
                  }}
                  className="flex-1 px-4 py-2 bg-surface hover:bg-surfaceHighlight text-white rounded-lg transition-colors"
                  data-testid="cancel-button"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black font-bold py-2 px-4 rounded-lg transition-all duration-300 gold-glow"
                  data-testid="submit-user-button"
                >
                  إضافة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
