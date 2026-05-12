
import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import AdminSection from './components/AdminSection';
import TeacherSection from './components/TeacherSection';
import ScheduleSection from './components/ScheduleSection';
import InspirationSection from './components/InspirationSection';
import EventsSection from './components/EventsSection';
import AdminPanel from './components/AdminPanel';
import ChatBot from './components/ChatBot';
import { INITIAL_SITE_CONTENT, INITIAL_TEACHERS, INITIAL_SCHEDULES } from './constants';
import { Teacher, GradeSchedule, SiteContent, SchoolEvent } from './types';
import { db, auth } from './services/firebase';
import { collection, doc, onSnapshot, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { handleFirestoreError, OperationType } from './services/firestoreUtils';

const App: React.FC = () => {
  const [siteContent, setSiteContent] = useState<SiteContent>(INITIAL_SITE_CONTENT);
  const [teachers, setTeachers] = useState<Teacher[]>(INITIAL_TEACHERS);
  const [schedules, setSchedules] = useState<GradeSchedule[]>(INITIAL_SCHEDULES);
  const [isAdminMode, setIsAdminMode] = useState(() => {
    return localStorage.getItem('QASR_ADMIN_MODE') === 'true';
  });
  const [isLoaded, setIsLoaded] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    localStorage.setItem('QASR_ADMIN_MODE', isAdminMode.toString());
  }, [isAdminMode]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    // 1. Listen to site config
    const unsubConfig = onSnapshot(doc(db, 'config', 'site'), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data() as SiteContent;
        setSiteContent(prev => ({ ...prev, ...data }));
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, 'config/site'));

    // 2. Listen to teachers
    const unsubTeachers = onSnapshot(collection(db, 'teachers'), (snapshot) => {
      const list: Teacher[] = [];
      snapshot.forEach(doc => list.push(doc.data() as Teacher));
      setTeachers(list);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'teachers'));

    // 3. Listen to schedules
    const unsubSchedules = onSnapshot(collection(db, 'schedules'), (snapshot) => {
      const list: GradeSchedule[] = [];
      snapshot.forEach(doc => list.push(doc.data() as GradeSchedule));
      setSchedules(list);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'schedules'));

    // 4. Listen to events (merged into siteContent legacy)
    const unsubEvents = onSnapshot(collection(db, 'events'), (snapshot) => {
      const list: SchoolEvent[] = [];
      snapshot.forEach(doc => list.push(doc.data() as SchoolEvent));
      setSiteContent(prev => ({ ...prev, events: list }));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'events'));

    setIsLoaded(true);
    return () => {
      unsubConfig();
      unsubTeachers();
      unsubSchedules();
      unsubEvents();
    };
  }, []);

  const handleSave = async (newTeachers: Teacher[], newSchedules: GradeSchedule[], newContent: SiteContent, stayInAdmin: boolean = false) => {
    try {
      // 1. Save teachers
      for (const t of newTeachers) {
        await setDoc(doc(db, 'teachers', t.id), t).catch(err => handleFirestoreError(err, OperationType.WRITE, `teachers/${t.id}`));
      }

      // 2. Save schedules
      for (const s of newSchedules) {
        await setDoc(doc(db, 'schedules', s.grade), s).catch(err => handleFirestoreError(err, OperationType.WRITE, `schedules/${s.grade}`));
      }

      // 3. Save events
      for (const e of newContent.events) {
        await setDoc(doc(db, 'events', e.id), e).catch(err => handleFirestoreError(err, OperationType.WRITE, `events/${e.id}`));
      }

      // 4. Save site config (without events to avoid duplication)
      const { events, ...configOnly } = newContent;
      await setDoc(doc(db, 'config', 'site'), configOnly).catch(err => handleFirestoreError(err, OperationType.WRITE, 'config/site'));

      setTeachers(newTeachers);
      setSchedules(newSchedules);
      setSiteContent(newContent);
      
      if (!stayInAdmin) {
        setIsAdminMode(false);
      }
    } catch (e) {
      console.error("خطأ في الحفظ:", e);
      alert("⚠️ عذراً، لم نتمكن من الحفظ في قاعدة البيانات. تأكد من اتصال الإنترنت وصغر حجم الصور.");
    }
  };

  const handleThemeChange = async (newTheme: 'gold' | 'red' | 'black' | 'turquoise') => {
    const updated = { ...siteContent, theme: newTheme };
    setSiteContent(updated);
    
    // حفظ سريع للثمة في فيربيس فقط إذا كان المستخدم مسجل دخول
    if (auth.currentUser) {
      try {
          await updateDoc(doc(db, 'config', 'site'), { theme: newTheme });
      } catch (e) {
          console.error("Error saving theme:", e);
      }
    }
  };

  if (!isLoaded) return <div className="min-h-screen bg-indigo-900 flex items-center justify-center text-white font-bold">جاري تحميل قاعدة البيانات...</div>;

  return (
    <div 
      className="min-h-screen flex flex-col font-sans bg-gray-50 selection:bg-indigo-200 selection:text-indigo-900 theme-transition" 
      dir="rtl"
      data-theme={siteContent.theme || 'gold'}
    >
      <Header 
        labels={siteContent.navLabels} 
        schoolName={siteContent.schoolName} 
        currentTheme={siteContent.theme || 'gold'}
        onThemeChange={handleThemeChange}
        onAdminClick={() => setIsAdminMode(true)} 
      />
      
      <main className="flex-grow">
        <Hero 
          content={siteContent.hero} 
          academicYear={siteContent.academicYear} 
          schoolLogo={siteContent.schoolLogo}
        />
        
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 -mt-16 relative z-20">
            <div className="bg-white p-6 rounded-2xl shadow-xl text-center border-b-4 border-indigo-500 hover:transform hover:-translate-y-2 transition cursor-pointer group" onClick={() => document.getElementById('schedules')?.scrollIntoView({behavior: 'smooth'})}>
              <span className="text-4xl block mb-2 group-hover:scale-110 transition">📅</span>
              <h4 className="font-black text-gray-800 tracking-tight">{siteContent.quickAccess.schedules}</h4>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-xl text-center border-b-4 border-emerald-500 hover:transform hover:-translate-y-2 transition cursor-pointer group" onClick={() => document.getElementById('teachers')?.scrollIntoView({behavior: 'smooth'})}>
              <span className="text-4xl block mb-2 group-hover:scale-110 transition">👩‍🏫</span>
              <h4 className="font-black text-gray-800 tracking-tight">{siteContent.quickAccess.teachers}</h4>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-xl text-center border-b-4 border-amber-500 hover:transform hover:-translate-y-2 transition group cursor-pointer">
              <span className="text-4xl block mb-2 group-hover:scale-110 transition">📢</span>
              <h4 className="font-black text-gray-800 tracking-tight">{siteContent.quickAccess.circulars}</h4>
            </div>
            <a href={siteContent.telegramLink} target="_blank" className="bg-white p-6 rounded-2xl shadow-xl text-center border-b-4 border-rose-500 hover:transform hover:-translate-y-2 transition group block">
              <span className="text-4xl block mb-2 group-hover:scale-110 transition">📞</span>
              <h4 className="font-black text-gray-800 tracking-tight">{siteContent.quickAccess.contact}</h4>
            </a>
          </div>
        </div>

        <InspirationSection data={siteContent.inspiration} />
        <EventsSection events={siteContent.events} />
        <AdminSection 
          directorName={siteContent.directorName} 
          directorImage={siteContent.directorImage}
          directorPhone={siteContent.directorPhone}
          academicYear={siteContent.academicYear} 
          telegram={siteContent.telegramLink} 
          whatsappLink={siteContent.whatsappLink}
          stats={siteContent.stats} 
        />
        <TeacherSection teachers={teachers} />
        <ScheduleSection schedules={schedules} />
      </main>

      <footer className="bg-indigo-950 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <div className="mb-8">
            <div className="w-20 h-20 bg-white text-indigo-950 rounded-3xl flex items-center justify-center font-black text-3xl mx-auto mb-6 shadow-2xl rotate-3">
              {siteContent.schoolName[0]}
            </div>
            <h3 className="text-3xl font-black mb-2">{siteContent.schoolName}</h3>
            <p className="text-2xl font-black text-white mt-2">تصميم وتطوير: احمد اياد النعيمي</p>
          </div>
          <div className="border-t border-indigo-900/50 pt-10 text-sm text-indigo-500 font-bold">
            <p>© {new Date().getFullYear()} جميع الحقوق محفوظة - إدارة {siteContent.schoolName} | البوابة الإلكترونية</p>
          </div>
        </div>
      </footer>

      {isAdminMode && (
        <AdminPanel 
          teachers={teachers} 
          schedules={schedules} 
          siteContent={siteContent}
          onSave={handleSave} 
          onClose={() => setIsAdminMode(false)} 
        />
      )}

      <ChatBot schoolName={siteContent.schoolName} directorName={siteContent.directorName} />
    </div>
  );
};

export default App;
