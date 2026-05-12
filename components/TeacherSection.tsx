
import React from 'react';
import { Teacher } from '../types';
import { motion } from 'motion/react';

interface TeacherSectionProps {
  teachers: Teacher[];
}

const TeacherSection: React.FC<TeacherSectionProps> = ({ teachers }) => {
  return (
    <section id="teachers" className="py-24 bg-gradient-to-b from-white to-indigo-50/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-black text-indigo-900 mb-6">نخبة الكادر التعليمي</h2>
          <div className="w-24 h-1.5 bg-amber-500 mx-auto rounded-full mb-6"></div>
          <p className="text-gray-500 max-w-2xl mx-auto font-medium text-lg leading-relaxed">
            مدرسة قصر المعرفة تفتخر بمربياتها الفاضلات اللاتي يساهمن في بناء جيل واعد ومتميز.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {teachers.map((teacher, index) => (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              viewport={{ once: true }}
              key={teacher.id} 
              className="group relative bg-white p-8 rounded-[2rem] shadow-xl shadow-indigo-200/20 hover:shadow-2xl hover:shadow-indigo-300/30 transition-all duration-500 flex flex-col items-center text-center overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/50 rounded-bl-[100%] transition-all duration-500 group-hover:bg-amber-50 group-hover:w-40 group-hover:h-40 -z-0"></div>
              
              <div className="relative z-10 w-40 h-40 mb-6">
                <div className="absolute inset-0 bg-indigo-100 rounded-3xl rotate-6 transition-transform duration-500 group-hover:rotate-12"></div>
                <img 
                  src={teacher.image} 
                  alt={teacher.name} 
                  className="relative z-10 w-full h-full object-cover rounded-3xl shadow-xl border-4 border-white transition-transform duration-500 group-hover:-translate-y-2"
                />
              </div>

              <div className="relative z-10 space-y-2">
                <div className="bg-indigo-600 text-white text-[10px] sm:text-xs font-black px-4 py-1.5 rounded-full inline-block shadow-lg mb-2">
                  {teacher.subject}
                </div>
                <h4 className="text-xl font-black text-indigo-900 leading-tight">
                  {teacher.name}
                </h4>
                <div className="text-xs text-amber-600 font-bold tracking-wide uppercase">
                  تخصص: {teacher.specialty || teacher.subject}
                </div>
                <div className="pt-4 mt-4 border-t border-indigo-50">
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">المسؤولة عن</p>
                  <p className="text-sm font-bold text-gray-700 leading-relaxed">
                    {teacher.classesInfo || 'مراحل تعليمية متنوعة'}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        
        {teachers.length === 0 && (
          <div className="bg-white p-12 rounded-[2rem] border-2 border-dashed border-indigo-100 text-center">
            <p className="text-gray-400 font-bold">لا توجد بيانات معلمات حالياً.</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default TeacherSection;
