import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import axios from 'axios';
import { Activity, CheckCircle, XCircle, Clock } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function LogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    try {
      const response = await axios.get(`${API}/logs`);
      setLogs(response.data);
    } catch (error) {
      console.error('Error fetching logs:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 10000); // Update every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const getActionIcon = (status) => {
    return status === 'success' ? CheckCircle : XCircle;
  };

  const getActionColor = (status) => {
    return status === 'success' ? 'text-success' : 'text-error';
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
          <h1 className="text-4xl font-bold text-white mb-2 text-right">سجل العمليات</h1>
          <p className="text-textSecondary text-right">متابعة جميع العمليات والأنشطة</p>
        </div>

        <div className="glass-card rounded-xl p-6" data-testid="logs-container">
          <div className="space-y-3">
            {logs.length === 0 ? (
              <div className="text-center py-12">
                <Activity className="w-12 h-12 text-textSecondary mx-auto mb-4" />
                <p className="text-textSecondary">لا توجد عمليات بعد</p>
              </div>
            ) : (
              logs.map((log, index) => {
                const Icon = getActionIcon(log.status);
                const colorClass = getActionColor(log.status);
                
                return (
                  <div
                    key={log.id}
                    className="flex items-start gap-4 p-4 rounded-lg bg-background/50 hover:bg-background/70 transition-colors border border-white/5"
                    data-testid={`log-item-${index}`}
                  >
                    <div className={`mt-1 ${colorClass}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    
                    <div className="flex-1 text-right">
                      <div className="flex items-center justify-between gap-4 mb-1">
                        <div className="flex items-center gap-2 text-sm text-textSecondary">
                          <Clock className="w-4 h-4" />
                          <span className="font-sans">
                            {new Date(log.timestamp).toLocaleString('ar-SA', {
                              year: 'numeric',
                              month: '2-digit',
                              day: '2-digit',
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit'
                            })}
                          </span>
                        </div>
                        <h3 className="font-bold text-white">{log.message}</h3>
                      </div>
                      
                      <div className="flex items-center justify-between text-sm">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          log.status === 'success' 
                            ? 'bg-success/20 text-success' 
                            : 'bg-error/20 text-error'
                        }`}>
                          {log.status === 'success' ? 'ناجح' : 'فاشل'}
                        </span>
                        <div className="text-textSecondary">
                          <span className="font-medium text-white">{log.user}</span>
                          <span className="mx-2">•</span>
                          <span>{log.action}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {logs.length > 0 && (
          <div className="mt-6 text-center text-textSecondary text-sm">
            <p>إجمالي العمليات: {logs.length}</p>
            <p className="mt-2 text-xs">يتم التحديث تلقائيًا كل 10 ثواني</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
