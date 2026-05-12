
import React from 'react';

interface InspirationSectionProps {
  data: any;
}

const InspirationSection: React.FC<InspirationSectionProps> = ({ data }) => {
  return (
    <section className="py-20 bg-gradient-to-b from-indigo-50 to-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-extrabold text-indigo-900 mb-4">روح قصر المعرفة</h2>
          <div className="w-24 h-1 bg-amber-500 mx-auto rounded-full"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white p-8 rounded-3xl shadow-lg hover:shadow-2xl transition-all border-r-8 border-indigo-600 flex flex-col">
            <div className="text-4xl mb-4">🌟</div>
            <h3 className="text-2xl font-bold text-indigo-900 mb-4">{data.student.title}</h3>
            <p className="text-gray-600 leading-relaxed text-lg flex-1">
              {data.student.desc}
            </p>
            {data.student.images && data.student.images.length > 0 && (
              <div className="mt-6 flex gap-2 overflow-x-auto scrollbar-hide pb-2">
                {data.student.images.map((img: string, i: number) => (
                  <div key={i} className="w-16 h-16 rounded-xl overflow-hidden shadow-md border-2 border-indigo-50 shrink-0">
                    <img src={img} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white p-8 rounded-3xl shadow-lg hover:shadow-2xl transition-all border-r-8 border-emerald-500 flex flex-col">
            <div className="text-4xl mb-4">📚</div>
            <h3 className="text-2xl font-bold text-emerald-900 mb-4">{data.schoolYear.title}</h3>
            <p className="text-gray-600 leading-relaxed text-lg flex-1">
              {data.schoolYear.desc}
            </p>
            {data.schoolYear.images && data.schoolYear.images.length > 0 && (
              <div className="mt-6 flex gap-2 overflow-x-auto scrollbar-hide pb-2">
                {data.schoolYear.images.map((img: string, i: number) => (
                  <div key={i} className="w-16 h-16 rounded-xl overflow-hidden shadow-md border-2 border-emerald-50 shrink-0">
                    <img src={img} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white p-8 rounded-3xl shadow-lg hover:shadow-2xl transition-all border-r-8 border-amber-500 flex flex-col">
            <div className="text-4xl mb-4">🛡️</div>
            <h3 className="text-2xl font-bold text-amber-900 mb-4">{data.management.title}</h3>
            <p className="text-gray-600 leading-relaxed text-lg flex-1">
              {data.management.desc}
            </p>
            {data.management.images && data.management.images.length > 0 && (
              <div className="mt-6 flex gap-2 overflow-x-auto scrollbar-hide pb-2">
                {data.management.images.map((img: string, i: number) => (
                  <div key={i} className="w-16 h-16 rounded-xl overflow-hidden shadow-md border-2 border-amber-50 shrink-0">
                    <img src={img} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white p-8 rounded-3xl shadow-lg hover:shadow-2xl transition-all border-r-8 border-rose-500 flex flex-col">
            <div className="text-4xl mb-4">👑</div>
            <h3 className="text-2xl font-bold text-rose-900 mb-4">{data.director.title}</h3>
            <p className="text-gray-600 leading-relaxed text-lg flex-1">
              {data.director.desc}
            </p>
            {data.director.images && data.director.images.length > 0 && (
              <div className="mt-6 flex gap-2 overflow-x-auto scrollbar-hide pb-2">
                {data.director.images.map((img: string, i: number) => (
                  <div key={i} className="w-16 h-16 rounded-xl overflow-hidden shadow-md border-2 border-rose-50 shrink-0">
                    <img src={img} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default InspirationSection;
