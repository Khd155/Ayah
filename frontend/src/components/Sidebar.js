import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, BarChart3, Users, Settings, FileText, LogOut, Trophy, Activity } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';

export const Sidebar = () => {
  const { user, logout, hasPermission } = useAuth();

  const menuItems = [
    { icon: LayoutDashboard, label: 'لوحة التحكم', path: '/dashboard', permission: 'view' },
    { icon: BarChart3, label: 'الإحصائيات', path: '/statistics', permission: 'view_stats' },
    { icon: FileText, label: 'الردود', path: '/responses', permission: 'view_responses' },
    { icon: Activity, label: 'سجل العمليات', path: '/logs', permission: 'view' },
    { icon: Users, label: 'المستخدمين', path: '/users', permission: 'all', superAdminOnly: true },
    { icon: Settings, label: 'الإعدادات', path: '/settings', permission: 'all', superAdminOnly: true },
  ];

  return (
    <div className="fixed top-0 right-0 h-screen w-64 glass-card border-l border-white/10 z-50 flex flex-col">
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3 text-right">
          <div className="flex-1">
            <h1 className="text-xl font-bold text-white flex items-center gap-2 justify-end">
              <span>لوحة التحكم</span>
              <Trophy className="text-accent w-6 h-6" />
            </h1>
            <p className="text-textSecondary text-sm mt-1">{user?.username}</p>
            <span className={cn(
              "inline-block px-2 py-1 rounded text-xs mt-2",
              user?.role === 'super_admin' ? 'bg-accent/20 text-accent' :
              user?.role === 'admin' ? 'bg-primary/20 text-primary' :
              'bg-textSecondary/20 text-textSecondary'
            )}>
              {user?.role === 'super_admin' ? 'مدير رئيسي' : user?.role === 'admin' ? 'مدير' : 'مشاهد'}
            </span>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {menuItems.map((item) => {
          if (item.superAdminOnly && !hasPermission('all')) return null;
          if (!hasPermission(item.permission)) return null;
          
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 text-right",
                isActive 
                  ? "bg-primary/20 text-white border border-primary/30" 
                  : "text-textSecondary hover:bg-white/5 hover:text-white"
              )}
              data-testid={`sidebar-${item.label}`}
            >
              <span className="flex-1 text-right">{item.label}</span>
              <item.icon className="w-5 h-5" />
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-right text-error hover:bg-error/10 transition-colors duration-200"
          data-testid="logout-button"
        >
          <span className="flex-1 text-right">تسجيل الخروج</span>
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
