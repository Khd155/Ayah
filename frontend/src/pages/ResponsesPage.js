import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import axios from 'axios';
import { Search, Download } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function ResponsesPage() {
  const [responses, setResponses] = useState([]);
  const [filteredResponses, setFilteredResponses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  // Mock data for demo purposes
  const mockResponses = [
    { id: 1, name: 'محمد أحمد', phone: '0501234567', answer: 'الرياض', correct: true, timestamp: '2024-01-15 14:30' },
    { id: 2, name: 'فاطمة علي', phone: '0559876543', answer: 'جدة', correct: false, timestamp: '2024-01-15 14:32' },
    { id: 3, name: 'خالد سعيد', phone: '0551112233', answer: 'الرياض', correct: true, timestamp: '2024-01-15 14:35' },
    { id: 4, name: 'نورة حسن', phone: '0544445555', answer: 'الدمام', correct: false, timestamp: '2024-01-15 14:40' },
    { id: 5, name: 'عبدالله يوسف', phone: '0567778899', answer: 'الرياض', correct: true, timestamp: '2024-01-15 14:45' },
  ];

  useEffect(() => {
    // In production, fetch from Google Sheets
    setResponses(mockResponses);
    setFilteredResponses(mockResponses);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (searchTerm) {
      const filtered = responses.filter(r => 
        r.name.includes(searchTerm) || r.phone.includes(searchTerm)
      );
      setFilteredResponses(filtered);
    } else {
      setFilteredResponses(responses);
    }
  }, [searchTerm, responses]);

  const exportToCSV = () => {
    const headers = ['الاسم', 'الجوال', 'الإجابة', 'صحيحة', 'التاريخ'];
    const csvContent = [
      headers.join(','),
      ...filteredResponses.map(r => 
        `${r.name},${r.phone},${r.answer},${r.correct ? 'نعم' : 'لا'},${r.timestamp}`
      )
    ].join('\n');

    const blob = new Blob([`\ufeff${csvContent}`], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `responses_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    toast.success('تم تصدير البيانات بنجاح');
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
            <h1 className="text-4xl font-bold text-white mb-2">الردود</h1>
            <p className="text-textSecondary">عرض وإدارة ردود المشاركين</p>
          </div>
          <button
            onClick={exportToCSV}
            className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black font-bold py-2 px-6 rounded-lg transition-all duration-300 flex items-center gap-2 gold-glow"
            data-testid="export-csv-button"
          >
            <span>تصدير CSV</span>
            <Download className="w-5 h-5" />
          </button>
        </div>

        <div className="glass-card rounded-xl p-6 mb-6">
          <div className="relative">
            <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 text-textSecondary w-5 h-5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="البحث بالاسم أو الجوال..."
              className="w-full px-4 py-3 pr-12 bg-background/50 border border-border rounded-lg text-white text-right focus:border-primary focus:ring-1 focus:ring-primary/50 outline-none transition-colors"
              data-testid="search-input"
            />
          </div>
        </div>

        <div className="glass-card rounded-xl overflow-hidden" data-testid="responses-table">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-surfaceHighlight">
                <tr>
                  <th className="px-6 py-4 text-right text-sm font-bold text-white">التاريخ</th>
                  <th className="px-6 py-4 text-right text-sm font-bold text-white">الحالة</th>
                  <th className="px-6 py-4 text-right text-sm font-bold text-white">الإجابة</th>
                  <th className="px-6 py-4 text-right text-sm font-bold text-white">الجوال</th>
                  <th className="px-6 py-4 text-right text-sm font-bold text-white">الاسم</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredResponses.map((response, index) => (
                  <tr 
                    key={response.id} 
                    className="hover:bg-white/5 transition-colors"
                    data-testid={`response-row-${index}`}
                  >
                    <td className="px-6 py-4 text-right text-sm text-textSecondary">{response.timestamp}</td>
                    <td className="px-6 py-4 text-right">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                        response.correct 
                          ? 'bg-success/20 text-success' 
                          : 'bg-error/20 text-error'
                      }`}>
                        {response.correct ? 'صحيحة' : 'خاطئة'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right text-sm text-white">{response.answer}</td>
                    <td className="px-6 py-4 text-right text-sm text-white font-sans">{response.phone}</td>
                    <td className="px-6 py-4 text-right text-sm text-white font-bold">{response.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {filteredResponses.length === 0 && (
            <div className="text-center py-12">
              <p className="text-textSecondary">لا توجد ردود مطابقة</p>
            </div>
          )}
        </div>

        <div className="mt-6 text-center text-textSecondary text-sm">
          <p>إجمالي النتائج: {filteredResponses.length} من {responses.length}</p>
        </div>
      </div>
    </DashboardLayout>
  );
}
