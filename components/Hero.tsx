
import React from 'react';
import { motion } from 'motion/react';

interface HeroProps {
  content: {
    title: string;
    description: string;
    primaryBtn: string;
    secondaryBtn: string;
    heroImage?: string;
    heroImages?: string[];
  };
  academicYear: string;
  schoolLogo?: string;
}

const Hero: React.FC<HeroProps> = ({ content, academicYear, schoolLogo }) => {
  const [currentImgIndex, setCurrentImgIndex] = React.useState(0);
  const images = React.useMemo(() => {
    const imgs = [];
    if (content.heroImage) imgs.push(content.heroImage);
    if (content.heroImages && content.heroImages.length > 0) {
      imgs.push(...content.heroImages);
    }
    if (imgs.length === 0) imgs.push("https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=1000");
    return imgs;
  }, [content.heroImage, content.heroImages]);

  React.useEffect(() => {
    if (images.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentImgIndex(prev => (prev + 1) % images.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [images]);

  return (
    <section id="home" className="relative pt-32 pb-20 overflow-hidden min-h-[85vh] flex items-center">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-1/2 h-full bg-indigo-900/5 -skew-x-12 -z-10 translate-x-1/4"></div>
      <div className="absolute top-1/4 left-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl -z-10"></div>
      
      <div className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row items-center gap-16">
          <div className="lg:w-1/2 space-y-8">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="inline-flex items-center gap-3 bg-white px-5 py-2 rounded-full border border-indigo-100 shadow-sm"
            >
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
              </span>
              <div className="flex flex-col leading-tight">
                <span className="text-indigo-950 font-black text-xs uppercase tracking-widest leading-none">الموسم الدراسي {academicYear}</span>
                <span className="text-amber-600 font-black text-[9px] uppercase tracking-wider">مدرسة قصر المعرفة</span>
                <span className="text-amber-600/60 font-black text-[7px] uppercase tracking-wider">الابتدائية المختلطة</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="space-y-1 lg:space-y-2"
            >
              <h2 className="text-amber-600 font-black text-3xl lg:text-5xl leading-none">مدرسة قصر المعرفة</h2>
              <div className="flex items-center gap-4">
                <p className="text-amber-600/70 font-black text-lg lg:text-xl uppercase tracking-wider">الابتدائية المختلطة</p>
                {schoolLogo && (
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-12 h-12 lg:w-16 lg:h-16 rounded-2xl overflow-hidden border-4 border-white shadow-lg rotate-3"
                  >
                    <img src={schoolLogo} alt="School Logo" className="w-full h-full object-cover" />
                  </motion.div>
                )}
              </div>
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-5xl lg:text-7xl font-black text-indigo-950 leading-[1.15] pt-4"
              >
                {content.title}
              </motion.h1>
            </motion.div>

            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-lg text-gray-500 font-medium leading-relaxed max-w-xl"
            >
              {content.description}
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex flex-wrap gap-4 pt-4"
            >
              <a href="#schedules" className="bg-indigo-900 text-white px-10 py-5 rounded-2xl font-black text-lg shadow-2xl shadow-indigo-200 hover:bg-black hover:-translate-y-1 transition-all active:scale-95">
                {content.primaryBtn}
              </a>
              <a href="#admin" className="bg-white text-indigo-900 border-2 border-indigo-100 px-10 py-5 rounded-2xl font-black text-lg hover:bg-indigo-50 hover:-translate-y-1 hover:border-indigo-900 transition-all active:scale-95">
                {content.secondaryBtn}
              </a>
            </motion.div>
          </div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, type: 'spring', damping: 20 }}
            className="lg:w-1/2 relative"
          >
            <div className="relative z-10 rounded-[3rem] overflow-hidden shadow-[0_50px_100px_-20px_rgba(30,27,75,0.2)] aspect-square border-8 border-white group">
              <motion.img 
                key={currentImgIndex}
                initial={{ opacity: 0, scale: 1.1 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1 }}
                src={images[currentImgIndex]} 
                alt="School Learning"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-indigo-900/10 group-hover:bg-transparent transition-colors"></div>
              
              {images.length > 1 && (
                <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-2 z-20">
                  {images.map((_, i) => (
                    <button 
                      key={i}
                      onClick={() => setCurrentImgIndex(i)}
                      className={`w-2 h-2 rounded-full transition-all ${i === currentImgIndex ? 'bg-amber-500 w-8' : 'bg-white/50'}`}
                    />
                  ))}
                </div>
              )}
            </div>
            {/* Floating Badges */}
            <div className="absolute -top-10 -right-10 bg-white p-6 rounded-3xl shadow-xl z-20 border border-indigo-50 hidden sm:block">
              <div className="text-amber-500 text-3xl font-black mb-1">98%</div>
              <div className="text-indigo-900 text-xs font-black">نسبة النجاح</div>
            </div>
            <div className="absolute -bottom-10 -left-10 bg-indigo-900 p-6 rounded-3xl shadow-xl z-20 border border-indigo-800 hidden sm:block">
              <div className="text-white text-3xl font-black mb-1">15+</div>
              <div className="text-indigo-200 text-xs font-black">سنة من الخبرة</div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
