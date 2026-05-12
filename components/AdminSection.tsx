
import React from 'react';
import { Send, MessageCircle } from 'lucide-react';

interface AdminSectionProps {
  directorName: string;
  directorImage?: string;
  directorPhone?: string;
  academicYear: string;
  telegram: string;
  whatsappLink?: string;
  stats: {
    studentCount: string;
    morningAttendance: string;
    firstClassTime: string;
    endTime: string;
  };
}

const AdminSection: React.FC<AdminSectionProps> = ({ directorName, directorImage, directorPhone, academicYear, telegram, whatsappLink, stats }) => {
  return (
    <section id="admin" className="py-20 bg-gray-50 overflow-hidden relative">
      <div className="container mx-auto px-4 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="bg-white p-10 rounded-3xl shadow-2xl border border-indigo-50 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-bl-[100px] -z-10 transition-all group-hover:w-40 group-hover:h-40"></div>
            <h2 className="text-4xl font-black text-indigo-900 mb-8 border-r-8 border-indigo-600 pr-6">كلمة الإدارة</h2>
            <div className="mb-10">
              <p className="text-gray-600 italic text-xl leading-loose mb-4 relative">
                <span className="text-6xl text-indigo-200 absolute -top-8 -right-4 font-serif">"</span>
                إن رسالتنا في مدرسة قصر المعرفة تتجاوز جدران الفصول الدراسية؛ نحن نبني مستقبلاً ونغرس قيماً سترافق أبنائنا طوال حياتهم. نحن هنا لنصنع المجد بأيدي مبدعينا الصغار.
              </p>
              <div className="text-indigo-600 font-bold mb-8 flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-indigo-600 rounded-full"></span>
                  العام الدراسي الحالي: {academicYear}
                </div>
                <div className="flex flex-col pr-4">
                  <span className="text-xs font-black text-indigo-900 leading-none">مدرسة قصر المعرفة</span>
                  <span className="text-[10px] opacity-70 uppercase tracking-widest font-black">الابتدائية المختلطة</span>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 bg-indigo-900 rounded-2xl flex items-center justify-center shadow-xl rotate-3 border-4 border-white overflow-hidden">
                  {directorImage ? (
                    <img src={directorImage} alt={directorName} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-4xl">🎓</span>
                  )}
                </div>
                <div>
                  <h4 className="font-black text-2xl text-indigo-900">{directorName}</h4>
                  <p className="text-indigo-600 font-bold leading-none">مدير الإدارة العام</p>
                  {directorPhone && (
                    <a 
                      href={`https://wa.me/${directorPhone.replace(/\s+/g, '')}`} 
                      target="_blank" 
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-emerald-600 font-black text-xs hover:translate-x-1 transition-transform mt-1"
                    >
                      <MessageCircle className="w-3 h-3" />
                      مراسلة المدير واتساب
                    </a>
                  )}
                </div>
              </div>
            </div>
            
            <div className="mt-10 pt-10 border-t border-gray-100 flex flex-col gap-4">
              <h4 className="font-black text-indigo-900 mb-2">قنوات التواصل المباشر مع الإدارة:</h4>
              <div className="flex flex-col md:flex-row gap-4">
                <a 
                  href={telegram} 
                  target="_blank" 
                  rel="noreferrer"
                  className="flex-1 inline-flex items-center gap-4 bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-2xl transition-all shadow-xl justify-center font-black active:scale-95"
                >
                  <Send className="w-6 h-6" />
                  <span>تيليجرام الإدارة</span>
                </a>

                {whatsappLink && (
                  <a 
                    href={whatsappLink} 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex-1 inline-flex items-center gap-4 bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-2xl transition-all shadow-xl justify-center font-black active:scale-95"
                  >
                    <MessageCircle className="w-6 h-6" />
                    <span>واتساب الإدارة</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          <div id="stats" className="space-y-8">
            <h3 className="text-3xl font-black text-indigo-900 mb-6 px-4">أرقام وإحصائيات تهمكم</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-white p-8 rounded-3xl shadow-lg border-r-8 border-indigo-600 hover:shadow-2xl transition group">
                <span className="text-5xl block mb-4 group-hover:scale-110 transition">⏰</span>
                <h5 className="font-black text-xl mb-1 text-gray-800">الحضور الصباحي</h5>
                <p className="text-indigo-600 font-black text-2xl">{stats.morningAttendance}</p>
              </div>
              <div className="bg-white p-8 rounded-3xl shadow-lg border-r-8 border-emerald-600 hover:shadow-2xl transition group">
                <span className="text-5xl block mb-4 group-hover:scale-110 transition">🔔</span>
                <h5 className="font-black text-xl mb-1 text-gray-800">الحصة الأولى</h5>
                <p className="text-emerald-600 font-black text-2xl">{stats.firstClassTime}</p>
              </div>
              <div className="bg-white p-8 rounded-3xl shadow-lg border-r-8 border-amber-600 hover:shadow-2xl transition group">
                <span className="text-5xl block mb-4 group-hover:scale-110 transition">🏫</span>
                <h5 className="font-black text-xl mb-1 text-gray-800">نهاية الدوام</h5>
                <p className="text-amber-600 font-black text-2xl">{stats.endTime}</p>
              </div>
              <div className="bg-white p-8 rounded-3xl shadow-lg border-r-8 border-rose-600 hover:shadow-2xl transition group">
                <span className="text-5xl block mb-4 group-hover:scale-110 transition">🎒</span>
                <h5 className="font-black text-xl mb-1 text-gray-800">عدد الطلاب</h5>
                <p className="text-rose-600 font-black text-2xl">{stats.studentCount}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AdminSection;
