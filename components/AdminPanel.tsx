import React, { useState } from 'react';
import { Teacher, GradeSchedule, SiteContent, SchoolEvent } from '../types';
import { auth, db } from '../services/firebase';
import { signInAnonymously, signOut } from 'firebase/auth';
import { doc, deleteDoc } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../services/firestoreUtils';
import { 
  Settings, 
  Users, 
  Calendar, 
  Type, 
  BarChart3, 
  Image as ImageIcon, 
  Save, 
  X, 
  ChevronLeft, 
  Plus, 
  Trash2, 
  RefreshCw,
  Upload,
  Shield,
  Palette,
  School,
  User,
  ExternalLink,
  Clock,
  Lock,
  AlertTriangle,
  LayoutDashboard,
  Phone,
  Edit2
} from 'lucide-react';

interface AdminPanelProps {
  teachers: Teacher[];
  schedules: GradeSchedule[];
  siteContent: SiteContent;
  onSave: (teachers: Teacher[], schedules: GradeSchedule[], content: SiteContent, stayInAdmin?: boolean) => void;
  onClose: () => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ teachers, schedules, siteContent, onSave, onClose }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(() => !!auth.currentUser);
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [isDraftAvailable, setIsDraftAvailable] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab ] = useState<'general' | 'teachers' | 'schedules' | 'buttons' | 'stats' | 'events'>('general');
  const [localTeachers, setLocalTeachers] = useState([...teachers]);
  const [localContent, setLocalContent] = useState<SiteContent>(JSON.parse(JSON.stringify(siteContent)));
  const [internalSchedules, setInternalSchedules] = useState(JSON.parse(JSON.stringify(schedules)));

  const userRef = React.useRef<HTMLInputElement>(null);

  // Sync isLoggedIn to auth state
  React.useEffect(() => {
    const unsub = auth.onAuthStateChanged(user => {
      setIsLoggedIn(!!user);
    });
    return () => unsub();
  }, []);

  // Auto-focus on mount if not logged in
  React.useEffect(() => {
    if (!isLoggedIn && !isLoggingIn) {
      userRef.current?.focus();
    }
  }, [isLoggedIn, isLoggingIn]);

  // Navigation guard for unsaved changes
  React.useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      // Check if there are unsaved changes (draft exists or is created)
      const draft = localStorage.getItem('QASR_ADMIN_DRAFT');
      if (draft && isLoggedIn) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isLoggedIn]);

  const [showDraftModal, setShowDraftModal] = useState(false);

  // Load draft on mount
  React.useEffect(() => {
    const draft = localStorage.getItem('QASR_ADMIN_DRAFT');
    if (draft && isLoggedIn) {
      setIsDraftAvailable(true);
    }
  }, [isLoggedIn]);

  // Auto-save to main database with debounce to ensure all changes are persistent
  React.useEffect(() => {
    if (!isLoggedIn) return;

    const timeoutId = setTimeout(() => {
      onSave(localTeachers, internalSchedules, localContent, true);
      // Clear draft since it's now in the main database
      localStorage.removeItem('QASR_ADMIN_DRAFT');
    }, 2000); // 2 seconds delay

    return () => clearTimeout(timeoutId);
  }, [localTeachers, localContent, internalSchedules, isLoggedIn, onSave]);

  const applyDraft = () => {
    const draft = localStorage.getItem('QASR_ADMIN_DRAFT');
    if (draft) {
      try {
        const { teachers: dTeachers, content: dContent, schedules: dSchedules } = JSON.parse(draft);
        if (dTeachers) setLocalTeachers(dTeachers);
        if (dContent) setLocalContent(dContent);
        if (dSchedules) setInternalSchedules(dSchedules);
        setIsDraftAvailable(false);
        // Important: Save the restored state immediately
        onSave(dTeachers || localTeachers, dSchedules || internalSchedules, dContent || localContent, true);
        alert("✅ تم استعادة المسودة وحفظها بنجاح.");
      } catch (e) {
        console.error("Error applying draft:", e);
      }
    }
  };

  const discardDraft = () => {
    localStorage.removeItem('QASR_ADMIN_DRAFT');
    setIsDraftAvailable(false);
  };

  const [newTeacherName, setNewTeacherName] = useState('');
  const [newTeacherSubject, setNewTeacherSubject] = useState('');
  const [newTeacherSpecialty, setNewTeacherSpecialty] = useState('');
  const [newTeacherClasses, setNewTeacherClasses] = useState('');
  const [newTeacherImage, setNewTeacherImage] = useState('');

  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventDesc, setNewEventDesc] = useState('');
  const [newEventImage, setNewEventImage] = useState('');
  const [newEventGallery, setNewEventGallery] = useState<string[]>([]);
  const [newEventCategory, setNewEventCategory] = useState<'thursday' | 'stars'>('thursday');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, callback: (base64: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert('حجم الصورة كبير جداً. يرجى اختيار صورة أقل من 10 ميجابايت.');
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        const img = new Image();
        img.src = reader.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          
          // Max dimensions for school website optimization
          const MAX_WIDTH = 1200;
          const MAX_HEIGHT = 1200;
          
          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }
          
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          
          // Use JPEG with 0.5 quality to significantly save space in LocalStorage
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.5);
          callback(compressedBase64);
        };
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setLoginError('');
    
    // التحقق من admin / admin
    if (loginUser === 'admin' && loginPass === 'admin') {
      try {
        await signInAnonymously(auth);
        setIsLoggedIn(true);
      } catch (error: any) {
        console.error("Login error:", error);
        setLoginError('فشل تسجيل الدخول. يرجى التأكد من اتصال الإنترنت.');
      }
    } else {
      setLoginError('اسم المستخدم أو كلمة المرور غير صحيحة');
    }
    setIsLoggingIn(false);
  };

  const handleSave = async (stayInAdmin: boolean = false) => {
    setIsSaving(true);
    try {
      // Clear draft on successful save
      localStorage.removeItem('QASR_ADMIN_DRAFT');
      await onSave(localTeachers, internalSchedules, localContent, stayInAdmin);
      setIsDraftAvailable(false);
      alert("✅ تم الحفظ بنجاح");
    } catch (error) {
      console.error("Save failure:", error);
      alert("⚠️ عذراً، لم نتمكن من حفظ البيانات. قد يكون ذلك بسبب حجم الصور الكبير جداً. يرجى محاولة حذف بعض الصور أو استخدام صور أصغر.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    localStorage.removeItem('QASR_ADMIN_MODE');
    localStorage.removeItem('QASR_ADMIN_DRAFT');
    await signOut(auth);
    setIsLoggedIn(false);
    onClose();
  };

  const handleManualClose = () => {
    // We don't clear the draft here, so it stays for next time
    onClose();
  };

  const addTeacher = () => {
    if (newTeacherName && newTeacherSubject) {
      const newTeacher: Teacher = {
        id: Math.random().toString(36).substr(2, 9),
        name: newTeacherName,
        subject: newTeacherSubject,
        specialty: newTeacherSpecialty,
        classesInfo: newTeacherClasses,
        image: newTeacherImage || `https://picsum.photos/seed/${Math.random()}/200`
      };
      const updatedTeachers = [...localTeachers, newTeacher];
      setLocalTeachers(updatedTeachers);
      setNewTeacherName('');
      setNewTeacherSubject('');
      setNewTeacherSpecialty('');
      setNewTeacherClasses('');
      setNewTeacherImage('');
      
      // Auto-save to database immediately with fresh list
      onSave(updatedTeachers, internalSchedules, localContent, true);
    } else {
      alert("⚠️ يرجى إدخال اسم المعلمة والمادة على الأقل.");
    }
  };

  const addEvent = () => {
    if (newEventTitle.trim()) {
      const newEvent: SchoolEvent = {
        id: Math.random().toString(36).substr(2, 9),
        title: newEventTitle.trim(),
        description: newEventDesc.trim() || undefined,
        image: newEventImage || `https://picsum.photos/seed/event-${Math.random()}/800/600`,
        gallery: newEventGallery,
        category: newEventCategory,
        date: new Date().toISOString().split('T')[0]
      };

      const updatedContent = {
        ...localContent,
        events: [newEvent, ...localContent.events]
      };
      
      setLocalContent(updatedContent);
      setNewEventTitle('');
      setNewEventDesc('');
      setNewEventImage('');
      setNewEventGallery([]);
      setNewEventCategory('thursday');
      
      // Auto-save to database immediately with fresh content
      onSave(localTeachers, internalSchedules, updatedContent, true);
    } else {
      alert("⚠️ يرجى كتابة عنوان للفعالية أولاً.");
    }
  };

  const removeTeacher = async (id: string) => {
    const updated = localTeachers.filter(x => x.id !== id);
    setLocalTeachers(updated);
    try {
        await deleteDoc(doc(db, 'teachers', id)).catch(err => handleFirestoreError(err, OperationType.DELETE, `teachers/${id}`));
        onSave(updated, internalSchedules, localContent, true);
    } catch (e) {
        console.error("Delete error:", e);
    }
    localStorage.removeItem('QASR_ADMIN_DRAFT');
  };

  const removeEvent = async (id: string) => {
    const updatedContent = {
      ...localContent,
      events: localContent.events.filter(e => e.id !== id)
    };
    setLocalContent(updatedContent);
    try {
        await deleteDoc(doc(db, 'events', id)).catch(err => handleFirestoreError(err, OperationType.DELETE, `events/${id}`));
        onSave(localTeachers, internalSchedules, updatedContent, true);
    } catch (e) {
        console.error("Delete error:", e);
    }
    localStorage.removeItem('QASR_ADMIN_DRAFT');
  };

  const updateNestedContent = (path: string, value: string) => {
    const keys = path.split('.');
    const updated = JSON.parse(JSON.stringify(localContent));
    let current = updated;
    for (let i = 0; i < keys.length - 1; i++) {
      if (!current[keys[i]]) current[keys[i]] = {};
      current = current[keys[i]];
    }
    current[keys[keys.length - 1]] = value;
    setLocalContent(updated);
    
    // Low priority fields don't need immediate DB save to prevent lag, 
    // but we ensure it's saved to draft at least via the useEffect
  };

  const updateTeacher = (id: string, field: keyof Teacher, value: string) => {
    const updated = localTeachers.map(t => t.id === id ? { ...t, [field]: value } : t);
    setLocalTeachers(updated);
    // Silent save on every update
    onSave(updated, internalSchedules, localContent, true);
  };

  if (!isLoggedIn) {
    return (
      <div className="fixed inset-0 bg-indigo-950 flex items-center justify-center p-4 md:p-10 z-[300]">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-amber-500/10 rounded-full blur-[120px] -mr-40 -mt-40"></div>
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] -ml-40 -mb-40"></div>
        </div>
        
        <div className="bg-white w-full max-w-lg rounded-[2.5rem] md:rounded-[4rem] shadow-2xl overflow-hidden relative z-10 animate-in zoom-in-95 duration-500">
          <div className="bg-indigo-900 text-white p-8 md:p-16 text-center relative overflow-hidden">
            <div className="relative z-10">
              <div className="w-16 h-16 md:w-24 md:h-24 bg-amber-500 text-indigo-950 rounded-2xl md:rounded-[2.5rem] flex items-center justify-center mx-auto mb-6 md:mb-10 shadow-2xl transform rotate-3">
                <Shield className="w-8 h-8 md:w-14 md:h-14" />
              </div>
              <h2 className="text-2xl md:text-5xl font-black mb-3 md:mb-5 tracking-tight">بوابة الإدارة</h2>
              <div className="flex flex-col items-center justify-center gap-1 text-indigo-200/60 font-black">
                 <span className="text-xl md:text-3xl text-white">مدرسة قصر المعرفة</span>
                 <div className="flex items-center gap-2 text-[10px] md:text-sm uppercase tracking-widest">
                   <School className="w-3 h-3 md:w-5 md:h-5" /> الابتدائية المختلطة
                 </div>
              </div>
            </div>
          </div>
          
          <form onSubmit={handleLogin} className="p-8 md:p-16 space-y-6 md:space-y-10 group">
            {loginError && (
              <div className="bg-red-50 text-red-600 p-4 md:p-6 rounded-2xl md:rounded-3xl text-[10px] md:text-sm font-black border border-red-100 flex items-center gap-3 animate-shake">
                <AlertTriangle className="w-5 h-5 md:w-7 md:h-7 shrink-0" /> {loginError}
              </div>
            )}
            
            <div className="space-y-6 md:space-y-8">
              <div className="space-y-2">
                <label className="block text-[10px] md:text-[11px] font-black text-indigo-900/30 uppercase tracking-[0.25em] px-2">هوية المشرف</label>
                <div className="relative">
                   <User className="absolute right-4 md:right-6 top-1/2 -translate-y-1/2 w-5 h-5 md:w-7 md:h-7 text-gray-300 pointer-events-none group-focus-within:text-amber-500 transition-colors" />
                   <input 
                    ref={userRef}
                    type="text" 
                    value={loginUser} 
                    onChange={e => setLoginUser(e.target.value)} 
                    className="w-full border-2 border-gray-50 bg-gray-50/20 rounded-xl md:rounded-2xl pr-14 md:pr-16 pl-6 py-4 md:py-6 focus:border-amber-500 focus:bg-white outline-none transition-all font-black text-indigo-950 placeholder:text-gray-200 text-sm md:text-xl shadow-inner"
                    placeholder="اسم المستخدم"
                    required
                    autoComplete="username"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="block text-[10px] md:text-[11px] font-black text-indigo-900/30 uppercase tracking-[0.25em] px-2">مفتاح الدخول</label>
                <div className="relative">
                   <Lock className="absolute right-4 md:right-6 top-1/2 -translate-y-1/2 w-5 h-5 md:w-7 md:h-7 text-gray-300 pointer-events-none group-focus-within:text-amber-500 transition-colors" />
                   <input 
                    type="password" 
                    value={loginPass} 
                    onChange={e => setLoginPass(e.target.value)} 
                    className="w-full border-2 border-gray-50 bg-gray-50/20 rounded-xl md:rounded-2xl pr-14 md:pr-16 pl-6 py-4 md:py-6 focus:border-amber-500 focus:bg-white outline-none transition-all font-black text-indigo-950 placeholder:text-gray-200 text-sm md:text-xl shadow-inner"
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>
            </div>
            
            <div className="flex flex-col gap-4 pt-4">
              <button 
                type="submit" 
                disabled={isLoggingIn}
                className="w-full bg-indigo-900 text-white py-5 md:py-8 rounded-2xl md:rounded-3xl font-black shadow-2xl shadow-indigo-900/20 hover:bg-black hover:scale-[1.02] transition-all active:scale-95 flex items-center justify-center gap-3 text-lg md:text-2xl disabled:opacity-50"
              >
                {isLoggingIn ? 'جاري التحقق...' : 'دخول المشرف'} <ChevronLeft className="w-6 h-6 md:w-10 md:h-10" />
              </button>
              <button 
                type="button" 
                onClick={onClose} 
                className="w-full py-2 font-bold text-gray-400 hover:text-red-500 text-[10px] md:text-sm uppercase tracking-widest transition-colors"
              >
                إلغاء محاولة الدخول
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'general', label: 'الإعدادات', icon: Settings },
    { id: 'stats', label: 'الإحصائيات', icon: BarChart3 },
    { id: 'teachers', label: 'الكادر', icon: Users },
    { id: 'inspiration', label: 'التميز', icon: Palette },
    { id: 'schedules', label: 'الجداول', icon: Calendar },
    { id: 'events', label: 'المناسبات', icon: ImageIcon },
    { id: 'buttons', label: 'النصوص', icon: Type },
  ] as const;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-[200] flex items-center justify-center p-0 md:p-4 lg:p-8">
      <div className="bg-white w-full max-w-7xl h-full md:h-[95vh] md:rounded-[3rem] shadow-2xl overflow-hidden flex flex-col md:border border-white/20">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-950 via-indigo-900 to-indigo-950 text-white p-5 md:p-10 flex justify-between items-center shrink-0">
            <div className="flex items-center gap-4 md:gap-6">
              <div className="w-12 h-12 md:w-20 md:h-20 bg-amber-500 rounded-2xl md:rounded-[2rem] flex items-center justify-center shadow-lg transform -rotate-3 border-4 border-white/10">
                  <LayoutDashboard className="w-7 h-7 md:w-12 md:h-12 text-indigo-950" />
              </div>
              <div>
                <h2 className="text-xl md:text-4xl font-black tracking-tight flex items-center gap-3">
                  لوحة التحكم
                </h2>
                <div className="flex items-center gap-2 text-indigo-300 text-[10px] md:text-sm font-bold mt-2">
                  <School className="w-4 h-4" /> {localContent.schoolName}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {isDraftAvailable && (
                <button 
                  onClick={applyDraft}
                  className="bg-amber-500 text-indigo-950 px-4 py-2 rounded-xl text-xs font-black animate-pulse shadow-lg hover:animate-none"
                >
                  استعادة المسودة ⚠️
                </button>
              )}
              <button 
                onClick={handleLogout}
                className="bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white px-4 py-2 rounded-xl text-xs font-black transition-all border border-red-500/20"
              >
                تسجيل الخروج
              </button>
              <button onClick={handleManualClose} className="w-10 h-10 md:w-16 md:h-16 bg-white/5 hover:bg-red-500 rounded-2xl md:rounded-3xl flex items-center justify-center transition-all group">
                <X className="w-5 h-5 md:w-8 md:h-8 group-hover:rotate-90 transition-transform" />
              </button>
            </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex bg-white border-b overflow-x-auto scrollbar-hide shrink-0 sticky top-0 z-50 px-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
                <button 
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)} 
                    className={`flex flex-col md:flex-row items-center gap-1 md:gap-3 px-4 md:px-10 py-3 md:py-5 font-black transition-all whitespace-nowrap relative min-w-[80px] md:min-w-[140px] flex-1 justify-center ${
                        activeTab === tab.id 
                        ? 'text-indigo-900 bg-indigo-50/50' 
                        : 'text-indigo-900/40 hover:text-indigo-600 hover:bg-gray-50'
                    }`}
                >
                    <Icon className={`w-5 h-5 md:w-6 md:h-6 transition-transform ${activeTab === tab.id ? 'text-amber-500 scale-110' : ''}`} />
                    <span className="text-[10px] md:text-base font-black">{tab.label}</span>
                    {activeTab === tab.id && (
                        <div className="absolute bottom-0 left-2 right-2 h-1 bg-amber-500 rounded-t-full shadow-[0_-4px_10px_rgba(245,158,11,0.3)]"></div>
                    )}
                </button>
            )
          })}
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-10 lg:p-12 bg-[#f8fafc]">
          <div className="max-w-5xl mx-auto space-y-6 md:space-y-12 pb-24 md:pb-0">
            {activeTab === 'general' && (
                <div className="space-y-6 md:space-y-10 animate-in fade-in slide-in-from-bottom-5 duration-500">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
                        <div className="bg-white p-6 md:p-8 rounded-[2rem] md:rounded-[3rem] border border-indigo-50 shadow-xl shadow-indigo-500/5 space-y-6">
                            <h3 className="font-black text-lg md:text-xl text-indigo-950 border-b border-indigo-50 pb-4 flex items-center gap-3">
                                <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center">
                                    <Shield className="w-5 h-5 text-indigo-500" />
                                </div>
                                الإعدادات والأمان
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-5">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mr-1">المستخدم</label>
                                    <input type="text" value={localContent.adminUsername} onChange={e => updateNestedContent('adminUsername', e.target.value)} className="w-full border-2 border-gray-50 bg-gray-50/30 rounded-xl md:rounded-2xl px-5 py-3 md:py-4 focus:border-indigo-500 focus:bg-white outline-none font-bold text-indigo-900 transition-all" />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mr-1">كلمة المرور</label>
                                    <input type="text" value={localContent.adminPassword} onChange={e => updateNestedContent('adminPassword', e.target.value)} className="w-full border-2 border-gray-50 bg-gray-50/30 rounded-xl md:rounded-2xl px-5 py-3 md:py-4 focus:border-indigo-500 focus:bg-white outline-none font-bold text-indigo-900 transition-all" />
                                </div>
                            </div>
                            <div className="space-y-4 pt-2">
                                <div className="flex flex-col md:flex-row gap-4 md:items-end">
                                    <div className="space-y-1.5 flex-1">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mr-1">اسم المدرسة</label>
                                        <input value={localContent.schoolName} onChange={e => updateNestedContent('schoolName', e.target.value)} className="w-full border-2 border-gray-50 bg-gray-50/30 rounded-xl md:rounded-2xl px-5 py-3 md:py-4 focus:border-indigo-500 focus:bg-white outline-none font-bold text-indigo-900 transition-all" />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mr-1">شعار المدرسة</label>
                                        <div className="flex items-center gap-3">
                                            <label className="w-12 h-12 md:w-16 md:h-16 bg-gray-50 hover:bg-indigo-50 border-2 border-dashed border-gray-200 rounded-xl flex items-center justify-center cursor-pointer transition-colors group">
                                                <Upload className="w-5 h-5 text-gray-400 group-hover:text-indigo-500" />
                                                <input type="file" accept="image/*" className="hidden" onChange={e => handleFileUpload(e, (base64) => setLocalContent({...localContent, schoolLogo: base64}))} />
                                            </label>
                                            {localContent.schoolLogo && (
                                                <div className="relative group/logo">
                                                    <div className="w-12 h-12 md:w-16 md:h-16 rounded-xl overflow-hidden border-2 border-white shadow-sm">
                                                        <img src={localContent.schoolLogo} className="w-full h-full object-cover" />
                                                    </div>
                                                    <button 
                                                        onClick={() => setLocalContent({...localContent, schoolLogo: undefined})}
                                                        className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full shadow-lg opacity-0 group-hover/logo:opacity-100 transition-opacity"
                                                    >
                                                        <X className="w-3 h-3" />
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-5">
                                    <div className="space-y-4">
                                        <label className="text-[10px] font-black text-indigo-900/40 uppercase block mr-1">الصورة الرئيسية (Hero Image)</label>
                                        <div className="flex items-center gap-4">
                                            <label className="flex-1 bg-gray-50 hover:bg-indigo-50 border-2 border-dashed border-gray-200 rounded-xl p-4 text-indigo-600 text-xs font-black cursor-pointer transition-all flex items-center justify-center gap-2">
                                                <Upload className="w-5 h-5" /> <span>تغيير الصورة</span>
                                                <input type="file" accept="image/*" className="hidden" onChange={e => handleFileUpload(e, (base64) => setLocalContent({...localContent, hero: {...localContent.hero, heroImage: base64}}))} />
                                            </label>
                                            {localContent.hero.heroImage && (
                                                <div className="relative group/hero-main">
                                                    <div className="w-16 h-16 rounded-xl overflow-hidden border-2 border-white shadow-md">
                                                        <img src={localContent.hero.heroImage} className="w-full h-full object-cover" />
                                                    </div>
                                                    <button 
                                                        onClick={() => setLocalContent({...localContent, hero: {...localContent.hero, heroImage: undefined}})}
                                                        className="absolute -top-2 -right-2 bg-red-500 text-white p-1.5 rounded-lg shadow-lg opacity-0 group-hover/hero-main:opacity-100 transition-opacity"
                                                        title="حذف الصورة"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mr-1">نص العنوان (Hero Title)</label>
                                        <input value={localContent.hero.title} onChange={e => updateNestedContent('hero.title', e.target.value)} className="w-full border-2 border-gray-50 bg-gray-50/30 rounded-xl md:rounded-2xl px-5 py-3 md:py-4 focus:border-indigo-500 focus:bg-white outline-none font-bold text-indigo-900 transition-all" />
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-5">
                                    <div>
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mr-1">السنة الدراسية</label>
                                        <input value={localContent.academicYear} onChange={e => updateNestedContent('academicYear', e.target.value)} className="w-full border-2 border-gray-50 bg-gray-50/30 rounded-xl md:rounded-2xl px-5 py-3 md:py-4 focus:border-indigo-500 focus:bg-white outline-none font-bold text-indigo-900 transition-all" />
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mr-1">اسم المدير</label>
                                        <input value={localContent.directorName} onChange={e => updateNestedContent('directorName', e.target.value)} className="w-full border-2 border-gray-50 bg-gray-50/30 rounded-xl md:rounded-2xl px-5 py-3 md:py-4 focus:border-indigo-500 focus:bg-white outline-none font-bold text-indigo-900 transition-all" />
                                    </div>
                                </div>
                                <div className="space-y-4 pt-2">
                                    <label className="text-[10px] font-black text-indigo-900/40 uppercase block mr-1">صورة المدير</label>
                                    <div className="flex items-center gap-4">
                                        <label className="flex-1 bg-gray-50 hover:bg-gray-100 border-2 border-dashed border-gray-200 rounded-xl p-4 text-indigo-600 text-xs font-black cursor-pointer transition-all flex items-center justify-center gap-2">
                                            <Upload className="w-5 h-5" /> <span>{localContent.directorImage ? 'تغيير الصورة' : 'رفع صورة'}</span>
                                            <input type="file" accept="image/*" className="hidden" onChange={e => handleFileUpload(e, (base64) => setLocalContent({...localContent, directorImage: base64}))} />
                                        </label>
                                        {localContent.directorImage && (
                                            <div className="relative group/director">
                                                <div className="w-16 h-16 rounded-xl overflow-hidden border-2 border-white shadow-md">
                                                    <img src={localContent.directorImage} className="w-full h-full object-cover" />
                                                </div>
                                                <button 
                                                    onClick={() => setLocalContent({...localContent, directorImage: undefined})}
                                                    className="absolute -top-2 -right-2 bg-red-500 text-white p-1.5 rounded-lg shadow-lg opacity-0 group-hover/director:opacity-100 transition-opacity"
                                                    title="حذف الصورة"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mr-1 flex items-center gap-1.5"><ExternalLink className="w-3 h-3" /> قناة التليجرام</label>
                                    <input value={localContent.telegramLink} onChange={e => updateNestedContent('telegramLink', e.target.value)} className="w-full border-2 border-gray-50 bg-gray-50/30 rounded-xl md:rounded-2xl px-5 py-3 md:py-4 focus:border-indigo-500 focus:bg-white outline-none font-bold text-indigo-900 transition-all" dir="ltr" />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mr-1 flex items-center gap-1.5"><ExternalLink className="w-3 h-3" /> رابط الواتساب</label>
                                    <input value={localContent.whatsappLink || ''} onChange={e => updateNestedContent('whatsappLink', e.target.value)} className="w-full border-2 border-gray-50 bg-gray-50/30 rounded-xl md:rounded-2xl px-5 py-3 md:py-4 focus:border-indigo-500 focus:bg-white outline-none font-bold text-indigo-900 transition-all" dir="ltr" />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mr-1 flex items-center gap-1.5"><Phone className="w-3 h-3" /> رقم المدير على الواتساب</label>
                                    <input value={localContent.directorPhone || ''} onChange={e => updateNestedContent('directorPhone', e.target.value)} className="w-full border-2 border-gray-50 bg-gray-50/30 rounded-xl md:rounded-2xl px-5 py-3 md:py-4 focus:border-indigo-500 focus:bg-white outline-none font-bold text-indigo-900 transition-all" dir="ltr" />
                                </div>
                            </div>
                        </div>

                        <div className="bg-white p-6 md:p-8 rounded-[2rem] md:rounded-[3rem] border border-amber-50 shadow-xl shadow-amber-500/5 space-y-6">
                            <h3 className="font-black text-lg md:text-xl text-indigo-950 border-b border-indigo-50 pb-4 flex items-center gap-3">
                                <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center">
                                    <ImageIcon className="w-5 h-5 text-amber-500" />
                                </div>
                                واجهة المدرسة الرئيسية
                            </h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-[10px] font-black text-gray-400 uppercase mr-1">عنوان الترحيب</label>
                                    <input value={localContent.hero.title} onChange={e => updateNestedContent('hero.title', e.target.value)} className="w-full border-2 border-gray-50 bg-gray-50/30 rounded-xl md:rounded-2xl px-5 py-3 md:py-4 focus:border-indigo-500 focus:bg-white outline-none font-black text-indigo-950 transition-all" />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-gray-400 uppercase mr-1">الوصف المختصر</label>
                                    <textarea value={localContent.hero.description} onChange={e => updateNestedContent('hero.description', e.target.value)} className="w-full border-2 border-gray-50 bg-gray-50/30 rounded-xl md:rounded-2xl px-5 py-3 md:py-4 focus:border-indigo-500 focus:bg-white outline-none font-bold text-gray-600 transition-all min-h-[100px] resize-none leading-relaxed" />
                                </div>
                                <div className="space-y-4 pt-2">
                                    <label className="text-[10px] font-black text-indigo-900/40 uppercase block mr-1">صورة الخلفية الرئيسية</label>
                                    <div className="flex flex-col sm:flex-row items-center gap-4 md:gap-6">
                                        <label className="w-full sm:flex-1 bg-indigo-50/30 hover:bg-indigo-50 border-2 border-dashed border-indigo-200 rounded-2xl md:rounded-[2rem] p-6 md:p-8 text-indigo-600 text-sm font-black cursor-pointer transition-all flex flex-col items-center justify-center gap-3 group">
                                            <Upload className="w-8 h-8 group-hover:-translate-y-1 transition-transform" />
                                            <span>{localContent.hero.heroImage ? 'تغيير الصورة' : 'رفع صورة'}</span>
                                            <input type="file" accept="image/*" className="hidden" 
                                                onChange={e => handleFileUpload(e, (base64) => {
                                                    const updated = { ...localContent };
                                                    updated.hero = { ...updated.hero, heroImage: base64 };
                                                    setLocalContent(updated);
                                                })} 
                                            />
                                        </label>
                                        {localContent.hero.heroImage && (
                                            <div className="relative group/hero-preview">
                                                <div className="w-24 h-24 md:w-32 md:h-32 rounded-[2rem] md:rounded-3xl overflow-hidden border-4 border-white shadow-xl flex-shrink-0 rotate-2 group-hover:rotate-0 transition-transform">
                                                    <img src={localContent.hero.heroImage} alt="Hero Preview" className="w-full h-full object-cover" />
                                                </div>
                                                <button 
                                                    onClick={() => {
                                                        const updated = { ...localContent };
                                                        updated.hero = { ...updated.hero, heroImage: undefined };
                                                        setLocalContent(updated);
                                                    }}
                                                    className="absolute -top-2 -right-2 bg-red-500 text-white p-2 rounded-xl shadow-xl hover:bg-red-600 transition-all flex items-center justify-center group-hover:scale-110"
                                                    title="حذف الصورة"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="space-y-4 pt-4 border-t border-indigo-50">
                                    <label className="text-[10px] font-black text-indigo-900/40 uppercase block mr-1">معرض الصور المنزلقة (Hero Gallery)</label>
                                    <div className="flex flex-wrap gap-3">
                                        {localContent.hero.heroImages?.map((img, idx) => (
                                            <div key={idx} className="relative w-24 h-24 rounded-2xl overflow-hidden shadow-lg group/hero-img border-2 border-white">
                                                <img src={img} className="w-full h-full object-cover" />
                                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/hero-img:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                                                    <label className="cursor-pointer bg-white/20 hover:bg-white/40 p-1.5 rounded-lg transition-colors">
                                                        <Edit2 className="w-4 h-4 text-white" />
                                                        <input type="file" accept="image/*" className="hidden" onChange={e => handleFileUpload(e, (base64) => {
                                                            const updated = {...localContent};
                                                            updated.hero.heroImages = updated.hero.heroImages?.map((item, i) => i === idx ? base64 : item);
                                                            setLocalContent(updated);
                                                        })} />
                                                    </label>
                                                    <button 
                                                        onClick={() => {
                                                            const updated = {...localContent};
                                                            updated.hero.heroImages = updated.hero.heroImages?.filter((_, i) => i !== idx);
                                                            setLocalContent(updated);
                                                        }}
                                                        className="bg-red-500/80 hover:bg-red-500 p-1.5 rounded-lg transition-colors"
                                                    >
                                                        <X className="w-4 h-4 text-white" />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                        <label className="w-24 h-24 bg-gray-50 hover:bg-indigo-50 border-2 border-dashed border-gray-200 rounded-2xl flex items-center justify-center cursor-pointer transition-colors group">
                                            <Plus className="w-10 h-10 text-gray-300 group-hover:text-indigo-400" />
                                            <input type="file" accept="image/*" className="hidden" onChange={e => handleFileUpload(e, (base64) => {
                                                const updated = {...localContent};
                                                updated.hero.heroImages = [...(updated.hero.heroImages || []), base64];
                                                setLocalContent(updated);
                                            })} />
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}


            {activeTab === 'teachers' && (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-5 duration-500">
                    <div className="bg-indigo-950 p-6 md:p-10 rounded-[2rem] md:rounded-[3.5rem] shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-64 h-64 bg-amber-500/10 rounded-full -ml-32 -mt-32 blur-3xl"></div>
                        <h3 className="font-black text-white text-xl md:text-3xl mb-6 md:mb-10 flex items-center gap-4 relative z-10">
                            <Plus className="w-8 h-8 md:w-10 md:h-10 bg-amber-500 text-indigo-950 rounded-xl md:rounded-2xl p-1.5 md:p-2 shadow-lg" />
                            إضافة كادر تعليمي جديد
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 relative z-10">
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-black text-indigo-200/50 uppercase px-1">الاسم الثلاثي</label>
                                <input value={newTeacherName} onChange={e => setNewTeacherName(e.target.value)} className="w-full bg-white/5 border-2 border-white/10 rounded-xl md:rounded-2xl px-5 py-3 md:py-4 text-white font-bold outline-none focus:border-amber-500 focus:bg-white/10 transition-all text-sm md:text-base" placeholder="الاسم..." />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-black text-indigo-200/50 uppercase px-1">المادة</label>
                                <input value={newTeacherSubject} onChange={e => setNewTeacherSubject(e.target.value)} className="w-full bg-white/5 border-2 border-white/10 rounded-xl md:rounded-2xl px-5 py-3 md:py-4 text-white font-bold outline-none focus:border-amber-500 focus:bg-white/10 transition-all text-sm md:text-base" placeholder="المادة..." />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-black text-indigo-200/50 uppercase px-1">التخصص</label>
                                <input value={newTeacherSpecialty} onChange={e => setNewTeacherSpecialty(e.target.value)} className="w-full bg-white/5 border-2 border-white/10 rounded-xl md:rounded-2xl px-5 py-3 md:py-4 text-white font-bold outline-none focus:border-amber-500 focus:bg-white/10 transition-all text-sm md:text-base" placeholder="التخصص..." />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-black text-indigo-200/50 uppercase px-1">صورة المعلمة</label>
                                <label className="flex w-full bg-white/5 hover:bg-white/10 border-2 border-dashed border-white/20 rounded-xl md:rounded-2xl py-3 md:py-4 px-4 text-white/80 text-xs font-black cursor-pointer transition-all items-center justify-center gap-3">
                                    <Upload className="w-5 h-5" /> <span>{newTeacherImage ? 'تم الاختيار' : 'رفع صورة'}</span>
                                    <input type="file" accept="image/*" className="hidden" onChange={e => handleFileUpload(e, setNewTeacherImage)} />
                                </label>
                            </div>
                        </div>
                        <div className="mt-4 md:mt-8 space-y-1.5 relative z-10">
                            <label className="text-[10px] font-black text-indigo-200/50 uppercase px-1">الحصص والصفوف المسؤولة عنها</label>
                            <input value={newTeacherClasses} onChange={e => setNewTeacherClasses(e.target.value)} className="w-full bg-white/5 border-2 border-white/10 rounded-xl md:rounded-2xl px-6 py-4 md:py-5 text-white font-bold outline-none focus:border-amber-500 focus:bg-white/10 transition-all text-sm md:text-base" placeholder="مثال: الصف الأول أ، الحصة الثالثة..." />
                        </div>
                        <button onClick={addTeacher} className="w-full mt-6 md:mt-10 bg-amber-500 text-indigo-950 py-4 md:py-6 rounded-2xl md:rounded-[2rem] font-black text-lg md:text-xl hover:bg-amber-400 active:scale-95 transition-all shadow-xl flex items-center justify-center gap-3">
                           إضافة الكادر للقائمة <ChevronLeft className="w-6 h-6 md:w-8 md:h-8" />
                        </button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                        {localTeachers.map(t => (
                            <div key={t.id} className="bg-white p-5 md:p-8 rounded-[2rem] md:rounded-[3rem] border border-indigo-50 shadow-xl relative overflow-hidden group hover:shadow-indigo-500/10 transition-all">
                                <button 
                                    onClick={() => {
                                        if(confirm('هل أنت متأكد من حذف هذه المعلمة من الكادر؟')) {
                                            removeTeacher(t.id);
                                        }
                                    }} 
                                    className="absolute left-4 top-4 md:left-6 md:top-6 w-10 h-10 md:w-12 md:h-12 bg-red-50 text-red-500 rounded-xl md:rounded-2xl flex items-center justify-center hover:bg-red-500 hover:text-white transition-all shadow-sm z-10"
                                >
                                    <Trash2 className="w-5 h-5 md:w-6 md:h-6" />
                                </button>
                                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 md:gap-8">
                                    <div className="relative shrink-0 group/teacher-img">
                                        <div className="w-24 h-24 md:w-28 md:h-28 bg-gray-100 rounded-[2rem] overflow-hidden shadow-lg border-4 border-white rotate-2 transition-transform group-hover:rotate-0">
                                            <img src={t.image} alt={t.name} className="w-full h-full object-cover" />
                                        </div>
                                        <div className="absolute -bottom-1 -right-1 flex gap-1 z-20">
                                            <label className="w-8 h-8 md:w-10 md:h-10 bg-white shadow-xl rounded-xl flex items-center justify-center cursor-pointer hover:bg-indigo-50 border border-gray-100 transition-colors">
                                                <RefreshCw className="w-4 h-4 md:w-5 md:h-5 text-indigo-500" />
                                                <input type="file" accept="image/*" className="hidden" onChange={e => handleFileUpload(e, (base64) => updateTeacher(t.id, 'image', base64))} />
                                            </label>
                                            <button 
                                                onClick={() => updateTeacher(t.id, 'image', `https://picsum.photos/seed/${Math.random()}/200`)}
                                                className="w-8 h-8 md:w-10 md:h-10 bg-white shadow-xl rounded-xl flex items-center justify-center hover:bg-red-50 border border-gray-100 transition-colors text-red-500"
                                                title="إعادة تعيين الصورة"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="flex-1 w-full space-y-4">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div>
                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mr-1 text-center sm:text-right">الاسم</label>
                                                <input value={t.name} onChange={e => updateTeacher(t.id, 'name', e.target.value)} className="w-full border-b-2 border-indigo-50 py-1 text-base md:text-lg font-black text-indigo-950 focus:border-amber-500 outline-none text-center sm:text-right" />
                                            </div>
                                            <div>
                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mr-1 text-center sm:text-right">المادة</label>
                                                <input value={t.subject} onChange={e => updateTeacher(t.id, 'subject', e.target.value)} className="w-full border-b-2 border-indigo-50 py-1 text-base md:text-lg font-bold text-amber-600 focus:border-amber-500 outline-none text-center sm:text-right" />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mr-1 text-center sm:text-right">تخصص المعلمة</label>
                                            <input value={t.specialty} onChange={e => updateTeacher(t.id, 'specialty', e.target.value)} className="w-full border-b-2 border-indigo-50 py-1 text-xs md:text-sm text-gray-600 focus:border-amber-500 outline-none text-center sm:text-right" />
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mr-1 text-center sm:text-right">تفاصيل الحصص</label>
                                            <input value={t.classesInfo} onChange={e => updateTeacher(t.id, 'classesInfo', e.target.value)} className="w-full border-b-2 border-indigo-50 py-1 text-xs md:text-sm text-indigo-500 font-bold focus:border-amber-500 outline-none text-center sm:text-right" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'inspiration' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-10 animate-in fade-in slide-in-from-bottom-5 duration-500 pb-20">
                    {Object.entries(localContent.inspiration).map(([key, item]) => (
                        <div key={key} className="bg-white p-6 md:p-10 rounded-[2.5rem] md:rounded-[3.5rem] border border-indigo-50 shadow-xl space-y-6">
                            <div className="flex items-center gap-4 border-b border-gray-50 pb-4">
                                <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
                                    <Palette className="w-6 h-6" />
                                </div>
                                <h3 className="font-black text-xl text-indigo-950 uppercase tracking-widest">{key === 'student' ? 'المتفوقين' : key === 'schoolYear' ? 'الموسم الدراسي' : key === 'management' ? 'الإرشاد' : 'كلمة الإدارة'}</h3>
                            </div>
                            
                            <div className="space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">العنوان</label>
                                    <input value={item.title} onChange={e => updateNestedContent(`inspiration.${key}.title`, e.target.value)} className="w-full border-2 border-gray-50 bg-gray-50/30 rounded-xl px-4 py-3 focus:border-amber-500 outline-none font-black text-indigo-900" />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">الوصف</label>
                                    <textarea value={item.desc} onChange={e => updateNestedContent(`inspiration.${key}.desc`, e.target.value)} className="w-full border-2 border-gray-50 bg-gray-50/30 rounded-xl px-4 py-3 focus:border-amber-500 outline-none font-bold text-gray-600 min-h-[100px] resize-none" />
                                </div>
                                
                                <div className="space-y-4 pt-2">
                                    <label className="text-[10px] font-black text-indigo-900/40 uppercase block px-1">معرض الصور ({item.images?.length || 0})</label>
                                    <div className="flex flex-wrap gap-2">
                                        {item.images?.map((img, idx) => (
                                            <div key={idx} className="relative w-16 h-16 rounded-xl overflow-hidden border-2 border-white shadow-sm group/insp-img">
                                                <img src={img} className="w-full h-full object-cover" />
                                                <button 
                                                    onClick={() => {
                                                        const updated = {...localContent};
                                                        (updated.inspiration as any)[key].images = (updated.inspiration as any)[key].images.filter((_: any, i: number) => i !== idx);
                                                        setLocalContent(updated);
                                                    }}
                                                    className="absolute top-0 right-0 bg-red-500 text-white p-1 rounded-bl-lg opacity-0 group-hover/insp-img:opacity-100 transition-opacity"
                                                >
                                                    <X className="w-3 h-3" />
                                                </button>
                                            </div>
                                        ))}
                                        <label className="w-16 h-16 bg-gray-50 hover:bg-amber-50 border-2 border-dashed border-gray-200 rounded-xl flex items-center justify-center cursor-pointer transition-colors group">
                                            <Plus className="w-6 h-6 text-gray-300 group-hover:text-amber-500" />
                                            <input type="file" accept="image/*" className="hidden" onChange={e => handleFileUpload(e, (base64) => {
                                                const updated = {...localContent};
                                                (updated.inspiration as any)[key].images = [...((updated.inspiration as any)[key].images || []), base64];
                                                setLocalContent(updated);
                                            })} />
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

             {activeTab === 'schedules' && (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-5 duration-500">
                     <div className="bg-indigo-900 p-6 md:p-14 rounded-[2rem] md:rounded-[4rem] text-white flex flex-col md:flex-row justify-between items-center gap-6 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full -mr-40 -mt-40 blur-3xl"></div>
                        <div className="relative z-10 text-center md:text-right">
                            <h3 className="font-black text-2xl md:text-4xl mb-2 md:mb-4">تعديل الجداول الدراسية</h3>
                            <p className="text-indigo-200 font-bold text-sm md:text-lg">إدارة المواعيد والمواد الدراسية لجميع الشعب</p>
                        </div>
                        <div className="relative z-10 px-6 md:px-10 py-3 md:py-6 bg-white/10 rounded-2xl md:rounded-[2.5rem] border border-white/10 font-black text-xl md:text-3xl shadow-2xl backdrop-blur-xl text-center">
                            {(internalSchedules.length)} شعبة
                        </div>
                    </div>

                    <div className="space-y-12">
                        {internalSchedules.map((grade: GradeSchedule, gIdx: number) => (
                             <div key={grade.grade} className="bg-white rounded-[2rem] md:rounded-[4rem] border border-indigo-50 shadow-xl overflow-hidden flex flex-col relative group">
                                <div className="absolute top-0 left-0 w-16 h-16 md:w-24 md:h-24 bg-indigo-50 rounded-br-[2rem] md:rounded-br-[4rem] flex items-center justify-center font-black text-xl md:text-3xl text-indigo-900 pointer-events-none group-hover:bg-amber-500 group-hover:text-indigo-950 transition-colors">
                                    {grade.grade[0]}
                                </div>
                                <div className="px-6 md:px-14 py-6 md:py-10 border-b border-indigo-50 flex flex-col md:flex-row justify-between items-center gap-4">
                                    <h3 className="font-black text-xl md:text-3xl text-indigo-950 pr-12 md:pr-0">{grade.grade}</h3>
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                        <span className="text-[10px] font-black text-indigo-900/40 uppercase tracking-widest">تحديث تلقائي مفعل</span>
                                    </div>
                                </div>
                                <div className="p-4 md:p-12 overflow-x-auto scrollbar-hide">
                                    <table className="w-full text-center border-separate border-spacing-2 md:border-spacing-4 min-w-[800px]">
                                        <thead>
                                            <tr className="text-gray-400 font-black text-[10px] md:text-xs uppercase tracking-widest">
                                                <th className="p-4 md:p-6 bg-gray-50/50 rounded-2xl md:rounded-3xl w-24 md:w-28">اليوم</th>
                                                {[1, 2, 3, 4, 5, 6].map(n => (
                                                    <th key={n} className="p-4 md:p-6 bg-indigo-50/30 rounded-2xl md:rounded-[2rem] w-32 md:w-40">
                                                        <div className="text-indigo-900 text-sm md:text-lg mb-2">الحصة {n}</div>
                                                        <input 
                                                            value={grade.schedules[0].classes[n-1].time} 
                                                            onChange={e => {
                                                                const updated = [...internalSchedules];
                                                                updated[gIdx].schedules.forEach((day: any) => {
                                                                    day.classes[n-1].time = e.target.value;
                                                                });
                                                                setInternalSchedules([...updated]);
                                                            }}
                                                            className="w-full bg-white border border-indigo-100 rounded-lg md:rounded-xl px-2 py-2 text-[10px] md:text-sm text-center font-black focus:border-amber-500 outline-none shadow-sm"
                                                            placeholder="00:00"
                                                        />
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="before:block before:h-4 md:before:h-8">
                                            {grade.schedules.map((day, dIdx) => (
                                                <tr key={day.day}>
                                                    <td className="p-4 md:p-6 font-black bg-indigo-950 text-white rounded-xl md:rounded-[2rem] text-sm md:text-lg shadow-xl shadow-indigo-900/10">{day.day}</td>
                                                    {day.classes.map((cls, cIdx) => (
                                                        <td key={cIdx} className="p-2 md:p-4 bg-white border-2 border-gray-50 rounded-2xl md:rounded-[2.5rem] shadow-sm hover:border-amber-500 transition-all hover:shadow-lg ">
                                                            <div className="space-y-2 md:space-y-4 py-1">
                                                                <input 
                                                                    value={cls.subject} 
                                                                    onChange={e => {
                                                                        const updated = [...internalSchedules];
                                                                        updated[gIdx].schedules[dIdx].classes[cIdx].subject = e.target.value;
                                                                        setInternalSchedules([...updated]);
                                                                        // Save immediately
                                                                        onSave(localTeachers, [...updated], localContent, true);
                                                                    }}
                                                                    className="w-full bg-transparent text-center font-black text-sm md:text-xl text-indigo-950 placeholder:text-gray-200 outline-none" 
                                                                    placeholder="المادة"
                                                                />
                                                                <div className="h-0.5 bg-gray-100 w-10 md:w-16 mx-auto rounded-full"></div>
                                                                <div className="flex items-center gap-1 md:gap-2 justify-center px-1">
                                                                    <User className="w-3 h-3 text-amber-500 shrink-0" />
                                                                    <input 
                                                                        value={cls.teacher || ''} 
                                                                        onChange={e => {
                                                                            const updated = [...internalSchedules];
                                                                            updated[gIdx].schedules[dIdx].classes[cIdx].teacher = e.target.value;
                                                                            setInternalSchedules([...updated]);
                                                                            // Save immediately
                                                                            onSave(localTeachers, [...updated], localContent, true);
                                                                        }}
                                                                        className="w-full bg-transparent text-center font-bold text-gray-400 placeholder:text-gray-200 outline-none text-[9px] md:text-[11px]" 
                                                                        placeholder="اسم المعلمة"
                                                                    />
                                                                </div>
                                                            </div>
                                                        </td>
                                                    ))}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            
            {activeTab === 'events' && (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-5 duration-500">
                     <div className="bg-indigo-950 p-6 md:p-10 rounded-[2rem] md:rounded-[3.5rem] shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
                        <h3 className="font-black text-white text-xl md:text-3xl mb-6 md:mb-10 flex items-center gap-4 relative z-10">
                            <Plus className="w-8 h-8 md:w-10 md:h-10 bg-amber-500 text-indigo-950 rounded-xl p-1.5 shadow-lg" />
                            إدارة فعاليات المدرسة
                        </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 relative z-10">
                                <div className="space-y-4 md:space-y-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-indigo-200/50 uppercase px-1">عنوان الفعالية</label>
                                        <input value={newEventTitle} onChange={e => setNewEventTitle(e.target.value)} className="w-full bg-white/5 border-2 border-white/10 rounded-xl md:rounded-2xl px-5 md:px-6 py-4 md:py-5 text-white font-black text-lg md:text-xl outline-none focus:border-amber-500 focus:bg-white/10 transition-all placeholder:text-white/20" placeholder="مثال: حفل المتفوقين..." />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-indigo-200/50 uppercase px-1">تصنيف الفعالية</label>
                                        <div className="grid grid-cols-2 gap-3">
                                            <button 
                                                onClick={() => setNewEventCategory('thursday')}
                                                className={`py-4 rounded-xl font-black text-xs md:text-sm transition-all border-2 ${newEventCategory === 'thursday' ? 'bg-amber-500 text-indigo-950 border-amber-500 shadow-xl scale-105' : 'bg-white/5 text-white/50 border-white/10 hover:bg-white/10'}`}
                                            >
                                                فعالية الخميس
                                            </button>
                                            <button 
                                                onClick={() => setNewEventCategory('stars')}
                                                className={`py-4 rounded-xl font-black text-xs md:text-sm transition-all border-2 ${newEventCategory === 'stars' ? 'bg-rose-500 text-white border-rose-500 shadow-xl scale-105' : 'bg-white/5 text-white/50 border-white/10 hover:bg-white/10'}`}
                                            >
                                                المتفوقين
                                            </button>
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-indigo-200/50 uppercase px-1">تفاصيل إضافية (اختياري)</label>
                                        <textarea value={newEventDesc} onChange={e => setNewEventDesc(e.target.value)} className="w-full bg-white/5 border-2 border-white/10 rounded-xl md:rounded-2xl px-5 md:px-6 py-4 text-white font-medium outline-none focus:border-amber-500 focus:bg-white/10 transition-all placeholder:text-white/20 min-h-[100px] resize-none leading-relaxed text-sm" placeholder="أضف ملاحظات إذا رغبت..." />
                                    </div>
                                </div>
                                <div className="space-y-4 md:space-y-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-indigo-200/50 uppercase px-1">غلاف الفعالية</label>
                                        <div className="relative group/main-upload">
                                            <label className="w-full h-[220px] md:h-[300px] bg-white/5 hover:bg-white/10 border-4 border-dashed border-white/10 rounded-[2rem] flex flex-col items-center justify-center gap-4 cursor-pointer transition-all overflow-hidden relative">
                                                {newEventImage ? (
                                                    <img src={newEventImage} className="w-full h-full object-cover" />
                                                ) : (
                                                    <>
                                                        <Upload className="w-10 h-10 text-white/20" />
                                                        <div className="text-center">
                                                            <span className="block font-black text-white text-sm">انقر لرفع الغلاف</span>
                                                        </div>
                                                    </>
                                                )}
                                                <input type="file" accept="image/*" className="hidden" onChange={e => handleFileUpload(e, setNewEventImage)} />
                                            </label>
                                            {newEventImage && (
                                                <button 
                                                    onClick={(e) => { e.preventDefault(); setNewEventImage(''); }}
                                                    className="absolute top-4 left-4 bg-red-500 text-white p-3 rounded-2xl shadow-2xl hover:scale-110 active:scale-95 transition-all z-20"
                                                    title="حذف الصورة"
                                                >
                                                    <Trash2 className="w-5 h-5" />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-indigo-200/50 uppercase px-1">صور مساعدة ({newEventGallery.length})</label>
                                        <div className="flex flex-wrap gap-2">
                                            {newEventGallery.map((img, idx) => (
                                                <div key={idx} className="relative w-16 h-16 rounded-xl overflow-hidden group/gal-item">
                                                    <img src={img} className="w-full h-full object-cover" />
                                                    <button onClick={() => setNewEventGallery(newEventGallery.filter((_, i) => i !== idx))} className="absolute inset-0 bg-red-500/80 text-white flex items-center justify-center opacity-0 group-hover/gal-item:opacity-100 transition-opacity">
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            ))}
                                            <label className="w-16 h-16 bg-white/5 hover:bg-white/10 border-2 border-dashed border-white/20 rounded-xl flex items-center justify-center cursor-pointer transition-colors">
                                                <Plus className="w-6 h-6 text-white/40" />
                                                <input type="file" accept="image/*" className="hidden" onChange={e => handleFileUpload(e, (base64) => setNewEventGallery([...newEventGallery, base64]))} />
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        <button onClick={addEvent} className="w-full mt-8 md:mt-12 bg-amber-500 text-indigo-950 py-5 md:py-7 rounded-2xl md:rounded-[2.5rem] font-black text-lg md:text-2xl hover:bg-amber-400 active:scale-95 transition-all shadow-2xl flex items-center justify-center gap-3 md:gap-4">
                            <Plus className="w-8 h-8 md:w-10 md:h-10" /> نشر وتوثيق الفعالية المختارة
                        </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                        {localContent.events.map(event => (
                            <div key={event.id} className="bg-white rounded-[2rem] md:rounded-[3rem] border border-indigo-50 shadow-xl overflow-hidden flex flex-col group hover:shadow-indigo-500/10 transition-all h-full">
                                <div className="h-48 md:h-64 relative overflow-hidden">
                                    <div className="absolute inset-0 bg-indigo-950"></div>
                                    <img src={event.image} alt={event.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 opacity-90 group-hover:opacity-100" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent p-4 md:p-6 flex flex-col justify-between items-start opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button 
                                            onClick={() => {
                                                if(confirm('هل أنت متأكد من رغبتك في حذف هذه الفعالية نهائياً؟')) {
                                                    removeEvent(event.id);
                                                }
                                            }}
                                            className="self-start w-10 h-10 md:w-12 md:h-12 bg-rose-600 text-white rounded-xl md:rounded-2xl flex items-center justify-center shadow-2xl hover:bg-rose-700 transition-all active:scale-95"
                                            title="حذف الفعالية"
                                        >
                                            <Trash2 className="w-5 h-5 md:w-6 md:h-6" />
                                        </button>
                                        <div className="flex items-center gap-2 mt-auto">
                                            <Calendar className="w-3 h-3 md:w-4 md:h-4 text-amber-500" />
                                            <span className="text-[10px] md:text-sm font-black text-white">{event.date}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="p-6 md:p-10 space-y-4 md:space-y-5 flex-1 flex flex-col">
                                    <input 
                                        value={event.title} 
                                        onChange={e => {
                                            const updated = {...localContent};
                                            updated.events = updated.events.map(ev => ev.id === event.id ? {...ev, title: e.target.value} : ev);
                                            setLocalContent({...updated});
                                        }}
                                        className="w-full font-black text-xl md:text-2xl text-indigo-950 border-none p-0 focus:ring-0 text-right bg-transparent" 
                                    />
                                    <div className="h-px bg-gray-50"></div>
                                    <textarea 
                                        value={event.description || ''} 
                                        placeholder="الوصف (اختياري)..."
                                        onChange={e => {
                                            const updated = {...localContent};
                                            updated.events = updated.events.map(ev => ev.id === event.id ? {...ev, description: e.target.value} : ev);
                                            setLocalContent({...updated});
                                        }}
                                        className="w-full text-sm md:text-base font-medium text-gray-500 border-none p-0 focus:ring-0 resize-none flex-1 min-h-[80px] md:min-h-[120px] leading-relaxed text-right bg-transparent" 
                                    />
                                    <div className="space-y-4 pt-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block px-1">تصنيف الفعالية</label>
                                        <select 
                                            value={event.category || 'thursday'} 
                                            onChange={e => {
                                                const updated = {...localContent};
                                                updated.events = updated.events.map(ev => ev.id === event.id ? {...ev, category: e.target.value as any} : ev);
                                                setLocalContent({...updated});
                                                onSave(localTeachers, internalSchedules, updated, true);
                                            }}
                                            className="w-full bg-indigo-50 border-2 border-indigo-100 rounded-xl px-4 py-2 font-black text-indigo-900 focus:border-amber-500 outline-none transition-all shadow-sm"
                                        >
                                            <option value="thursday">🎉 فعالية يوم الخميس</option>
                                            <option value="stars">⭐ لوحة الأوائل والمتفوقين</option>
                                        </select>
                                    </div>
                                    <div className="relative group/main-event-img">
                                        <label className="w-full bg-indigo-50/50 hover:bg-amber-50 text-indigo-900 rounded-xl md:rounded-2xl p-3 md:p-4 text-[10px] md:text-sm font-black cursor-pointer transition-all flex items-center justify-center gap-2 md:gap-3 mt-4">
                                            <RefreshCw className="w-4 h-4 text-amber-600" /> تغيير صورة الفعالية
                                            <input type="file" accept="image/*" className="hidden" onChange={e => handleFileUpload(e, (base64) => {
                                                const updated = {...localContent};
                                                updated.events = updated.events.map(ev => ev.id === event.id ? {...ev, image: base64} : ev);
                                                setLocalContent({...updated});
                                            })} />
                                        </label>
                                        <button 
                                            onClick={() => {
                                                const updated = {...localContent};
                                                updated.events = updated.events.map(ev => ev.id === event.id ? {...ev, image: `https://picsum.photos/seed/event-${Math.random()}/800/600`} : ev);
                                                setLocalContent({...updated});
                                            }}
                                            className="absolute top-4 left-4 bg-red-500 text-white p-1.5 rounded-lg opacity-0 group-hover/main-event-img:opacity-100 transition-opacity"
                                            title="إعادة تعيين الصورة الافتراضية"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>

                                    <div className="mt-4 space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block px-1">معرض الصور ({event.gallery?.length || 0})</label>
                                        <div className="flex flex-wrap gap-2">
                                            {event.gallery?.map((img, idx) => (
                                                <div key={idx} className="relative w-12 h-12 rounded-lg overflow-hidden group/gallery-item">
                                                    <img src={img} className="w-full h-full object-cover" />
                                                    <button 
                                                        onClick={() => {
                                                            const updated = {...localContent};
                                                            updated.events = updated.events.map(ev => ev.id === event.id ? {...ev, gallery: ev.gallery?.filter((_, i) => i !== idx)} : ev);
                                                            setLocalContent({...updated});
                                                        }}
                                                        className="absolute top-0 right-0 bg-red-500 text-white p-0.5 rounded-bl-md opacity-0 group-hover/gallery-item:opacity-100 transition-opacity"
                                                    >
                                                        <X className="w-2.5 h-2.5" />
                                                    </button>
                                                </div>
                                            ))}
                                            <label className="w-12 h-12 bg-gray-100 border-2 border-dashed border-gray-200 rounded-lg flex items-center justify-center cursor-pointer hover:border-amber-500 transition-colors">
                                                <Plus className="w-4 h-4 text-gray-400" />
                                                <input type="file" accept="image/*" className="hidden" onChange={e => handleFileUpload(e, (base64) => {
                                                    const updated = {...localContent};
                                                    updated.events = updated.events.map(ev => ev.id === event.id ? {...ev, gallery: [...(ev.gallery || []), base64]} : ev);
                                                    setLocalContent({...updated});
                                                })} />
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            
            {activeTab === 'stats' && (
                <div className="max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-5 duration-500">
                    <div className="bg-white p-6 md:p-14 rounded-[2.5rem] md:rounded-[4rem] border border-indigo-50 shadow-xl space-y-8 md:space-y-12">
                        <div className="flex items-center gap-4 md:gap-6 border-b border-indigo-50 pb-6 md:pb-10">
                            <div className="w-12 h-12 md:w-16 md:h-16 bg-amber-50 text-amber-600 rounded-xl md:rounded-[1.5rem] flex items-center justify-center shadow-inner">
                                <BarChart3 className="w-6 h-6 md:w-8 md:h-8" />
                            </div>
                            <div>
                                <h3 className="font-black text-xl md:text-3xl text-indigo-950">إحصائيات وأوقات الموقع</h3>
                                <p className="text-gray-400 font-bold text-[10px] md:text-sm mt-1 uppercase tracking-widest leading-none">تعديل الأرقام المعروضة في الواجهة</p>
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:gap-10">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-indigo-900/40 uppercase tracking-[0.2em] flex items-center gap-2 px-2">
                                    <Users className="w-3 h-3 text-amber-500" /> عدد الطلاب والطالبات
                                </label>
                                <input value={localContent.stats.studentCount} onChange={e => updateNestedContent('stats.studentCount', e.target.value)} className="w-full border-4 border-gray-50 bg-gray-50/20 rounded-2xl md:rounded-3xl px-6 md:px-8 py-4 md:py-6 focus:border-indigo-500 focus:bg-white outline-none font-black text-indigo-900 text-lg md:text-2xl transition-all shadow-inner" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-indigo-900/40 uppercase tracking-[0.2em] flex items-center gap-2 px-2">
                                    <Clock className="w-3 h-3 text-indigo-500" /> وقت الحضور الصباحي
                                </label>
                                <input value={localContent.stats.morningAttendance} onChange={e => updateNestedContent('stats.morningAttendance', e.target.value)} className="w-full border-4 border-gray-50 bg-gray-50/20 rounded-2xl md:rounded-3xl px-6 md:px-8 py-4 md:py-6 focus:border-indigo-500 focus:bg-white outline-none font-black text-indigo-900 text-lg md:text-2xl transition-all shadow-inner" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-indigo-900/40 uppercase tracking-[0.2em] flex items-center gap-2 px-2">
                                    <Clock className="w-3 h-3 text-indigo-500" /> بداية الحصة الأولى
                                </label>
                                <input value={localContent.stats.firstClassTime} onChange={e => updateNestedContent('stats.firstClassTime', e.target.value)} className="w-full border-4 border-gray-50 bg-gray-50/20 rounded-2xl md:rounded-3xl px-6 md:px-8 py-4 md:py-6 focus:border-indigo-500 focus:bg-white outline-none font-black text-indigo-900 text-lg md:text-2xl transition-all shadow-inner" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-indigo-900/40 uppercase tracking-[0.2em] flex items-center gap-2 px-2">
                                    <Clock className="w-3 h-3 text-indigo-500" /> وقت الانصراف
                                </label>
                                <input value={localContent.stats.endTime} onChange={e => updateNestedContent('stats.endTime', e.target.value)} className="w-full border-4 border-gray-50 bg-gray-50/20 rounded-2xl md:rounded-3xl px-6 md:px-8 py-4 md:py-6 focus:border-indigo-500 focus:bg-white outline-none font-black text-indigo-900 text-lg md:text-2xl transition-all shadow-inner" />
                            </div>
                        </div>
                    </div>
                </div>
            )}
            
            {activeTab === 'buttons' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-10 animate-in fade-in slide-in-from-bottom-5 duration-500 pb-20">
                     <div className="bg-white p-6 md:p-14 rounded-[2.5rem] md:rounded-[4rem] border border-indigo-50 shadow-xl space-y-8 md:space-y-12">
                        <div className="flex items-center gap-4 md:gap-5 border-b border-indigo-50 pb-6 md:pb-8">
                            <div className="w-12 md:w-16 h-12 md:h-16 bg-indigo-50 text-indigo-900 rounded-xl md:rounded-[1.5rem] flex items-center justify-center shadow-inner">
                                <Type className="w-6 md:w-9 h-6 md:h-9" />
                            </div>
                            <div>
                                <h3 className="font-black text-xl md:text-3xl text-indigo-950">عناوين القائمة</h3>
                                <p className="text-gray-400 font-bold text-[10px] md:text-sm mt-1 uppercase tracking-widest">شريط التنقل العلوي</p>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 gap-4 md:gap-6">
                            {Object.entries(localContent.navLabels).map(([key, val]) => (
                                <div key={key} className="space-y-1.5">
                                    <label className="text-[9px] md:text-[10px] font-black text-indigo-950/20 uppercase tracking-[0.2em] px-4 font-mono">{key}</label>
                                    <input value={val} onChange={e => updateNestedContent(`navLabels.${key}`, e.target.value)} className="w-full border-2 md:border-4 border-gray-50 bg-gray-50/30 rounded-xl md:rounded-[1.5rem] px-5 md:px-8 py-3 md:py-5 focus:border-indigo-500 focus:bg-white outline-none font-black text-indigo-950 transition-all text-base md:text-xl" />
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white p-6 md:p-14 rounded-[2.5rem] md:rounded-[4rem] border border-indigo-50 shadow-xl space-y-8 md:space-y-12">
                        <div className="flex items-center gap-4 md:gap-5 border-b border-indigo-50 pb-6 md:pb-8">
                            <div className="w-12 md:w-16 h-12 md:h-16 bg-amber-50 text-amber-600 rounded-xl md:rounded-[1.5rem] flex items-center justify-center shadow-inner">
                                <LayoutDashboard className="w-6 md:w-9 h-6 md:h-9" />
                            </div>
                            <div>
                                <h3 className="font-black text-xl md:text-3xl text-indigo-950">نصوص الأزرار</h3>
                                <p className="text-gray-400 font-bold text-[10px] md:text-sm mt-1 uppercase tracking-widest">العناصر التفاعلية للموقع</p>
                            </div>
                        </div>
                        <div className="space-y-6 md:space-y-8">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-indigo-950/20 uppercase px-4">الزر الرئيسي</label>
                                    <input value={localContent.hero.primaryBtn} onChange={e => updateNestedContent(`hero.primaryBtn`, e.target.value)} className="w-full border-2 md:border-4 border-gray-50 bg-gray-50/30 rounded-xl md:rounded-[1.5rem] px-5 md:px-8 py-3 md:py-5 font-black text-indigo-950 outline-none focus:border-indigo-500 focus:bg-white transition-all text-base md:text-xl" />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-indigo-950/20 uppercase px-4">الزر الثانوي</label>
                                    <input value={localContent.hero.secondaryBtn} onChange={e => updateNestedContent(`hero.secondaryBtn`, e.target.value)} className="w-full border-2 md:border-4 border-gray-50 bg-gray-50/30 rounded-xl md:rounded-[1.5rem] px-5 md:px-8 py-3 md:py-5 font-black text-indigo-950 outline-none focus:border-indigo-500 focus:bg-white transition-all text-base md:text-xl" />
                                </div>
                            </div>
                            <div className="pt-6 md:pt-10 border-t border-gray-50 space-y-4 md:space-y-6">
                                <h4 className="text-[10px] md:text-[11px] font-black text-indigo-900/30 uppercase tracking-[0.25em] px-4 mb-4 md:mb-6">أزرار الوصول السريع والفروع</h4>
                                {Object.entries(localContent.quickAccess).map(([key, val]) => (
                                    <div key={key} className="space-y-1.5">
                                        <label className="text-[9px] md:text-[10px] font-black text-indigo-950/20 uppercase px-4 font-mono">{key}</label>
                                        <input value={val} onChange={e => updateNestedContent(`quickAccess.${key}`, e.target.value)} className="w-full border-2 md:border-4 border-gray-50 bg-gray-50/30 rounded-xl md:rounded-[1.5rem] px-5 md:px-8 py-3 md:py-5 focus:border-indigo-500 focus:bg-white outline-none font-black text-indigo-950 transition-all text-base md:text-xl" />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}
          </div>
        </div>

        {/* Action Bar */}
        <div className="p-4 bg-white border-t flex items-center justify-end gap-3 shrink-0 relative z-50">
          <button onClick={onClose} className="px-6 py-2 text-gray-400 font-bold hover:bg-gray-50 rounded-lg transition-all text-xs">خروج</button>
          <button 
            onClick={() => handleSave(true)}
            disabled={isSaving}
            className="bg-emerald-600 text-white px-10 py-2.5 rounded-xl font-black shadow-lg hover:bg-emerald-500 active:scale-95 transition-all text-sm flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {isSaving ? 'جاري الحفظ...' : 'حفظ'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
