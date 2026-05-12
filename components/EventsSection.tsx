
import React from 'react';
import { SchoolEvent } from '../types';

interface EventsSectionProps {
  events: SchoolEvent[];
}

const EventImage: React.FC<{ event: SchoolEvent }> = ({ event }) => {
  const [activeImage, setActiveImage] = React.useState(event.image);

  return (
    <div className="relative h-full w-full group/img">
      <img 
        src={activeImage} 
        alt={event.title} 
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
      />
      {event.gallery && event.gallery.length > 0 && (
        <div className="absolute bottom-4 left-4 right-4 flex gap-2 overflow-x-auto scrollbar-hide py-1 z-20">
           <button 
             onClick={(e) => { e.stopPropagation(); setActiveImage(event.image); }}
             className={`w-10 h-10 rounded-lg overflow-hidden border-2 shrink-0 transition-all ${activeImage === event.image ? 'border-amber-500 scale-110' : 'border-white/50 opacity-70 hover:opacity-100'}`}
           >
             <img src={event.image} className="w-full h-full object-cover" />
           </button>
           {event.gallery.map((img, i) => (
             <button 
               key={i}
               onClick={(e) => { e.stopPropagation(); setActiveImage(img); }}
               className={`w-10 h-10 rounded-lg overflow-hidden border-2 shrink-0 transition-all ${activeImage === img ? 'border-amber-500 scale-110' : 'border-white/50 opacity-70 hover:opacity-100'}`}
             >
               <img src={img} className="w-full h-full object-cover" />
             </button>
           ))}
        </div>
      )}
    </div>
  );
};

const EventsSection: React.FC<EventsSectionProps> = ({ events }) => {
  const [activeFilter, setActiveFilter] = React.useState<'all' | 'thursday' | 'stars'>('all');

  if (!events || events.length === 0) return null;

  const filteredEvents = events.filter(e => {
    if (activeFilter === 'thursday') return e.category === 'thursday';
    if (activeFilter === 'stars') return e.category === 'stars';
    return true;
  });

  return (
    <section id="events" className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-black text-indigo-900 mb-4">المناسبات والفعاليات</h2>
          <p className="text-gray-600 font-bold">لحظات لا تُنسى من مسيرة مدرستنا التعليمية والترفيهية</p>
          <div className="w-24 h-2 bg-amber-500 mx-auto mt-6 rounded-full"></div>
        </div>

        <div className="flex flex-wrap justify-center gap-4 mb-12">
          <button 
            onClick={() => setActiveFilter('all')}
            className={`px-8 py-3 rounded-2xl font-black transition-all ${activeFilter === 'all' ? 'bg-indigo-900 text-white shadow-xl scale-105' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
          >
            جميع الفعاليات
          </button>
          <button 
            onClick={() => setActiveFilter('thursday')}
            className={`px-8 py-3 rounded-2xl font-black transition-all ${activeFilter === 'thursday' ? 'bg-amber-500 text-indigo-950 shadow-xl scale-105' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
          >
            فعاليات الخميس
          </button>
          <button 
            onClick={() => setActiveFilter('stars')}
            className={`px-8 py-3 rounded-2xl font-black transition-all ${activeFilter === 'stars' ? 'bg-rose-500 text-white shadow-xl scale-105' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
          >
            فعاليات المتفوقين
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredEvents.map((event) => (
            <div key={event.id} className="group bg-gray-50 rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-500 border border-gray-100 flex flex-col h-full">
              <div className="relative h-64 overflow-hidden shrink-0">
                <EventImage event={event} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end p-6 pointer-events-none">
                  <p className="text-white text-xs font-bold leading-relaxed">
                    {event.description || event.title}
                  </p>
                </div>
                {event.date && (
                  <div className="absolute top-4 right-4 bg-amber-500 text-indigo-950 px-4 py-1 rounded-full text-[10px] font-black shadow-lg z-10">
                    {event.date}
                  </div>
                )}
                {event.category && event.category !== 'general' && (
                  <div className={`absolute top-4 left-4 px-4 py-1 rounded-full text-[10px] font-black shadow-lg z-10 ${
                    event.category === 'thursday' ? 'bg-indigo-600 text-white' : 'bg-rose-500 text-white'
                  }`}>
                    {event.category === 'thursday' ? 'فعالية الخميس' : 'فعالية المتفوقين'}
                  </div>
                )}
              </div>
              <div className="p-6 flex flex-col flex-1">
                <h3 className="text-xl font-black text-indigo-900 mb-2 group-hover:text-indigo-600 transition-colors">
                  {event.title}
                </h3>
                {event.description && (
                  <p className="text-gray-500 text-sm line-clamp-2 flex-1">
                    {event.description}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default EventsSection;
