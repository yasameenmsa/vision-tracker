'use client';
import { useState, useEffect } from 'react';

type TasksState = {
  fajr: boolean;
  quran: boolean;
  devWork: boolean;
  physioWork: boolean;
  dhuhr: boolean;
  sport: boolean;
  meal: boolean;
  cleaning: boolean;
  asr: boolean;
  study: boolean;
  maghrib: boolean;
  family: boolean;
  planning: boolean;
  isha: boolean;
  noFood: boolean;
  noWater: boolean;
  noScreens: boolean;
  [key: string]: boolean;
};

type LogEntry = {
  _id: string;
  date: string;
  progressPercentage: number;
  tasks: TasksState;
};

export default function Dashboard() {
  const [tasks, setTasks] = useState<TasksState>({
    fajr: false, quran: false, devWork: false, physioWork: false,
    dhuhr: false, sport: false, meal: false, cleaning: false,
    asr: false, study: false,
    maghrib: false, family: false, planning: false,
    isha: false, noFood: false, noWater: false, noScreens: false,
  });
  
  const [history, setHistory] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  // الحصول على تاريخ اليوم بصيغة YYYY-MM-DD
  // Use local time, ignoring timezone offset
  const today = new Date().toLocaleDateString('en-CA'); 

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/logs');
      const result = await res.json();
      if (result.success) {
        setHistory(result.data);
        // البحث عن سجل اليوم
        const todayLog = result.data.find((log: LogEntry) => log.date === today);
        if (todayLog) {
          setTasks(todayLog.tasks);
        }
      }
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  };

  const calculateProgress = (currentTasks: TasksState) => {
    const total = Object.keys(currentTasks).length;
    const completed = Object.values(currentTasks).filter(Boolean).length;
    return Math.round((completed / total) * 100);
  };

  const handleToggle = async (taskKey: string) => {
    const updatedTasks = { ...tasks, [taskKey]: !tasks[taskKey] };
    setTasks(updatedTasks);
    
    const progress = calculateProgress(updatedTasks);

    // حفظ في قاعدة البيانات
    try {
      await fetch('/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: today,
          tasks: updatedTasks,
          progressPercentage: progress
        })
      });
      
      // تحديث التاريخ المحلي ليعكس التغيير فوراً
      fetchData();
    } catch (error) {
      console.error("Failed to update task:", error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 text-emerald-800 font-bold text-2xl animate-pulse">
        جاري تحميل النظام...
      </div>
    );
  }

  const currentProgress = calculateProgress(tasks);

  return (
    <div className="min-h-screen bg-gray-50/50 p-4 md:p-8 selection:bg-emerald-200 selection:text-emerald-900">
      <div className="max-w-5xl mx-auto space-y-10">
        
        {/* رأس الصفحة */}
        <header className="text-center space-y-4 pt-8">
          <div className="inline-block px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-sm font-semibold tracking-wider mb-2 shadow-sm border border-emerald-200">
            النسخة 1.0
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-l from-emerald-900 to-emerald-600 mb-4 tracking-tight">
            لوحة التحكم
          </h1>
          <p className="text-gray-500 text-lg md:text-xl font-medium max-w-2xl mx-auto leading-relaxed">
            نظام الإدارة اليومية للحرية، الإيمان، والأمان المالي
          </p>
        </header>

        {/* مؤشر تقدم اليوم */}
        <div className="relative overflow-hidden bg-white rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100/50 transform transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50 rounded-full blur-3xl -mr-32 -mt-32 opacity-50 transition-opacity group-hover:opacity-100"></div>
          
          <div className="relative z-10 text-center">
            <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center justify-center gap-2">
              <span className="text-emerald-600">إنجاز اليوم</span> 
              <span className="text-gray-400 font-normal text-lg">({today})</span>
            </h3>
            
            <div className="flex flex-col items-center justify-center mb-6">
              <div className="relative flex items-center justify-center">
                <svg className="w-32 h-32 transform -rotate-90">
                  <circle cx="64" cy="64" r="56" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-gray-100" />
                  <circle cx="64" cy="64" r="56" stroke="currentColor" strokeWidth="12" fill="transparent" 
                    strokeDasharray={2 * Math.PI * 56} 
                    strokeDashoffset={2 * Math.PI * 56 * (1 - currentProgress / 100)} 
                    className="text-emerald-500 transition-all duration-1000 ease-out" 
                    strokeLinecap="round" />
                </svg>
                <div className="absolute text-3xl font-black text-emerald-800">
                  {currentProgress}%
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* لوحة التحكم (الرسم البياني المبسط) */}
        <section className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-8 border border-gray-100/50">
          <div className="flex items-center justify-between mb-8 border-b border-gray-100 pb-4">
            <h2 className="text-2xl font-bold text-gray-800">سجل الإنجازات</h2>
            <span className="text-sm font-medium text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">الأيام السابقة</span>
          </div>
          
          <div className="flex gap-4 overflow-x-auto pb-6 scrollbar-hide snap-x">
            {history.length === 0 ? (
              <p className="text-gray-400 italic text-center w-full py-8">لا يوجد بيانات سابقة للعرض.</p>
            ) : (
              history.map((log) => (
                <div key={log._id} className="flex flex-col items-center min-w-[72px] snap-center group">
                  <div className="h-40 w-12 bg-gray-50 rounded-2xl relative overflow-hidden flex items-end shadow-inner border border-gray-100/50">
                    <div 
                      className={`w-full rounded-2xl transition-all duration-1000 ease-out
                        ${log.progressPercentage === 100 
                          ? 'bg-gradient-to-t from-emerald-600 to-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.5)]' 
                          : 'bg-gradient-to-t from-emerald-500 to-emerald-300'} 
                        group-hover:brightness-110`} 
                      style={{ height: `${log.progressPercentage}%` }}
                    ></div>
                  </div>
                  <span className="text-xs text-gray-400 mt-3 font-medium">{log.date.slice(5)}</span>
                  <span className="text-sm font-bold text-gray-700 mt-1">{log.progressPercentage}%</span>
                </div>
              ))
            )}
          </div>
        </section>

        {/* الكتل اليومية */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Block title="١. من الفجر إلى الظهر" subtitle="العمل العميق" delay="100">
            <Task label="صلاة الفجر وأذكار الصباح" checked={tasks.fajr} onChange={() => handleToggle('fajr')} />
            <Task label="٣٠ دقيقة ورد القرآن" checked={tasks.quran} onChange={() => handleToggle('quran')} />
            <Task label="ساعتان تطوير برمجي (منتجات / Next.js)" checked={tasks.devWork} onChange={() => handleToggle('devWork')} />
            <Task label="تطوير مهني وتسويق (علاج طبيعي)" checked={tasks.physioWork} onChange={() => handleToggle('physioWork')} />
          </Block>

          <Block title="٢. من الظهر إلى العصر" subtitle="الصحة والتجديد" delay="200">
            <Task label="صلاة الظهر" checked={tasks.dhuhr} onChange={() => handleToggle('dhuhr')} />
            <Task label="٣٠ دقيقة رياضة وحركة" checked={tasks.sport} onChange={() => handleToggle('sport')} />
            <Task label="الوجبة الرئيسية (مجهزة مسبقاً)" checked={tasks.meal} onChange={() => handleToggle('meal')} />
            <Task label="٣٠ دقيقة تنظيف وترتيب" checked={tasks.cleaning} onChange={() => handleToggle('cleaning')} />
          </Block>

          <Block title="٣. من العصر إلى المغرب" subtitle="التطوير المستمر" delay="300">
            <Task label="صلاة العصر" checked={tasks.asr} onChange={() => handleToggle('asr')} />
            <Task label="ساعة ونصف دراسة (دورة تناوبية)" checked={tasks.study} onChange={() => handleToggle('study')} />
          </Block>

          <Block title="٤. من المغرب إلى العشاء" subtitle="العائلة والتخطيط" delay="400">
            <Task label="صلاة المغرب" checked={tasks.maghrib} onChange={() => handleToggle('maghrib')} />
            <Task label="وقت العائلة والراحة" checked={tasks.family} onChange={() => handleToggle('family')} />
            <Task label="١٥ دقيقة تخطيط ليوم غد" checked={tasks.planning} onChange={() => handleToggle('planning')} />
          </Block>

          <Block title="٥. قاعدة النوم 3-2-1" subtitle="الاستعداد للغد" delay="500" className="lg:col-span-2 lg:w-2/3 lg:mx-auto">
            <Task label="صلاة العشاء" checked={tasks.isha} onChange={() => handleToggle('isha')} />
            <Task label="التوقف عن الأكل (٣ ساعات قبل النوم)" checked={tasks.noFood} onChange={() => handleToggle('noFood')} />
            <Task label="التوقف عن الشرب (ساعتين قبل النوم)" checked={tasks.noWater} onChange={() => handleToggle('noWater')} />
            <Task label="إغلاق الشاشات وقراءة حرة (ساعة قبل النوم)" checked={tasks.noScreens} onChange={() => handleToggle('noScreens')} />
          </Block>

        </div>
      </div>
    </div>
  );
}

// مكونات فرعية لتنظيم الكود
function Block({ title, subtitle, children, delay, className = "" }: { title: string, subtitle?: string, children: React.ReactNode, delay: string, className?: string }) {
  return (
    <div 
      className={`bg-white p-7 rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all duration-300 ${className}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="mb-6 pb-4 border-b border-gray-50 flex items-center justify-between">
        <h2 className="text-xl font-black text-gray-800">{title}</h2>
        {subtitle && <span className="text-xs font-semibold px-3 py-1 bg-gray-50 text-gray-500 rounded-full">{subtitle}</span>}
      </div>
      <div className="space-y-1">{children}</div>
    </div>
  );
}

function Task({ label, checked, onChange }: { label: string, checked: boolean, onChange: () => void }) {
  return (
    <label className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-2xl cursor-pointer transition-all duration-200 group">
      <div className="relative flex items-center justify-center">
        <input 
          type="checkbox" 
          checked={checked} 
          onChange={onChange}
          className="peer appearance-none w-6 h-6 border-2 border-gray-200 rounded-lg checked:border-emerald-500 checked:bg-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/20 transition-all cursor-pointer shadow-sm"
        />
        <svg 
          className="absolute w-4 h-4 text-white pointer-events-none opacity-0 peer-checked:opacity-100 transition-opacity duration-200 scale-50 peer-checked:scale-100" 
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <span className={`text-[15px] font-medium select-none transition-all duration-200 
        ${checked ? 'text-gray-400 line-through' : 'text-gray-700 group-hover:text-gray-900'}
      `}>
        {label}
      </span>
    </label>
  );
}
