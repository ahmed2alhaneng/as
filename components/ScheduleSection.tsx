
import React, { useState } from 'react';
import { GradeSchedule } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface ScheduleSectionProps {
  schedules: GradeSchedule[];
}

const ScheduleSection: React.FC<ScheduleSectionProps> = ({ schedules }) => {
  const [selectedGrade, setSelectedGrade] = useState(0);

  if (!schedules || schedules.length === 0) return null;

  return (
    <section id="schedules" className="py-24 bg-white relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-b from-indigo-50/50 to-transparent"></div>
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-16">
          <span className="text-amber-600 font-black text-sm uppercase tracking-[0.3em] mb-4 block">البرنامج الدراسي</span>
          <h2 className="text-4xl font-black text-indigo-900 mb-6">جدول الحصص الأسبوعي</h2>
          <div className="w-16 h-1 bg-indigo-600 mx-auto rounded-full"></div>
        </div>
        
        {/* Grade Selector - Categorized by Grade level then Section */}
        <div className="mb-12">
          <div className="flex overflow-x-auto pb-4 gap-3 scrollbar-hide no-scrollbar mask-fade">
            {schedules.map((grade, index) => (
              <button
                key={grade.grade}
                onClick={() => setSelectedGrade(index)}
                className={`flex-shrink-0 px-8 py-3 rounded-2xl font-black text-sm transition-all duration-300 border-2 ${
                  selectedGrade === index 
                  ? 'bg-indigo-900 border-indigo-900 text-white shadow-xl shadow-indigo-200' 
                  : 'bg-white border-indigo-50 text-indigo-400 hover:border-indigo-200 hover:text-indigo-600'
                }`}
              >
                {grade.grade}
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div 
            key={selectedGrade}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6"
          >
            {schedules[selectedGrade].schedules.map((dayData, dayIndex) => (
              <div key={dayData.day} className="bg-white rounded-[2rem] border border-indigo-50 shadow-xl shadow-indigo-100/30 overflow-hidden transition-all duration-500 hover:shadow-2xl">
                <div className="bg-gradient-to-r from-indigo-900 to-indigo-800 p-5 text-center">
                  <h3 className="text-lg font-black text-white">
                    {dayData.day}
                  </h3>
                </div>
                <div className="p-4 space-y-4">
                  {dayData.classes.map((cls) => (
                    <div key={cls.period} className="relative bg-indigo-50/50 p-4 rounded-2xl border border-transparent transition-all duration-300 hover:bg-white hover:border-amber-200 hover:shadow-lg group">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-[10px] text-indigo-300 font-black tracking-widest uppercase">الحصة {cls.period}</span>
                        <span className="text-[9px] text-gray-400 font-bold">{cls.time}</span>
                      </div>
                      <div className="text-base font-black text-indigo-900 group-hover:text-amber-600 transition-colors">
                        {cls.subject || '—'}
                      </div>
                      {cls.teacher && (
                        <div className="text-[10px] text-indigo-400 font-bold mt-1">
                          معلمة المادة: {cls.teacher}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};

export default ScheduleSection;
