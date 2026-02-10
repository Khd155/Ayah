import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import axios from 'axios';
import { BarChart3, Users, CheckCircle, Clock } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function StatisticsPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/statistics`);
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const chartData = [
    { name: 'السبت', responses: 45 },
    { name: 'الأحد', responses: 52 },
    { name: 'الاثنين', responses: 38 },
    { name: 'الثلاثاء', responses: 61 },
    { name: 'الأربعاء', responses: 48 },
    { name: 'الخميس', responses: 73 },
    { name: 'الجمعة', responses: 67 },
  ];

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
          <h1 className="text-4xl font-bold text-white mb-2 text-right">الإحصائيات</h1>
          <p className="text-textSecondary text-right">إحصائيات المسابقة والمشاركات</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8" data-testid="statistics-cards">
          <div className="glass-card rounded-xl p-6 hover:-translate-y-1 transition-transform duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
            </div>
            <h3 className="text-3xl font-bold text-white mb-1 text-right">{stats?.total_responses || 0}</h3>
            <p className="text-textSecondary text-right">إجمالي الردود</p>
          </div>

          <div className="glass-card rounded-xl p-6 hover:-translate-y-1 transition-transform duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
            </div>
            <h3 className="text-3xl font-bold text-white mb-1 text-right">{stats?.today_responses || 0}</h3>
            <p className="text-textSecondary text-right">ردود اليوم</p>
          </div>

          <div className="glass-card rounded-xl p-6 hover:-translate-y-1 transition-transform duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-amber-500 to-yellow-600 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
            </div>
            <h3 className="text-3xl font-bold text-white mb-1 text-right">{stats?.correct_answers || 0}</h3>
            <p className="text-textSecondary text-right">إجابات صحيحة</p>
          </div>

          <div className="glass-card rounded-xl p-6 hover:-translate-y-1 transition-transform duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center">
                <Clock className="w-6 h-6 text-white" />
              </div>
            </div>
            <h3 className="text-lg font-bold text-white mb-1 text-right">
              {new Date(stats?.last_update).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
            </h3>
            <p className="text-textSecondary text-right">آخر تحديث</p>
          </div>
        </div>

        <div className="glass-card rounded-xl p-6 mb-8">
          <h2 className="text-2xl font-bold text-white mb-6 text-right">الردود الأسبوعية</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianAxis strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="name" stroke="#94A3B8" />
              <YAxis stroke="#94A3B8" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1E1B4B', 
                  border: '1px solid #334155',
                  borderRadius: '8px',
                  color: '#F59E0B'
                }}
              />
              <Bar dataKey="responses" fill="#F59E0B" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card rounded-xl p-6">
          <h2 className="text-2xl font-bold text-white mb-6 text-right">اتجاه الردود</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianAxis strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="name" stroke="#94A3B8" />
              <YAxis stroke="#94A3B8" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1E1B4B', 
                  border: '1px solid #334155',
                  borderRadius: '8px',
                  color: '#F59E0B'
                }}
              />
              <Line type="monotone" dataKey="responses" stroke="#F59E0B" strokeWidth={3} dot={{ fill: '#F59E0B', r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </DashboardLayout>
  );
}
