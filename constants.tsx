
import { Teacher, GradeSchedule, SiteContent } from './types';

export const INITIAL_SITE_CONTENT: SiteContent = {
  adminUsername: "admin",
  adminPassword: "admin",
  schoolName: "مدرسة قصر المعرفة",
  schoolLogo: "https://images.unsplash.com/photo-1546410531-bb4caa1b424d?auto=format&fit=crop&q=80&w=200",
  academicYear: "2024 - 2025",
  directorName: "أ. محمد العتيبي",
  directorPhone: "+964000000000",
  telegramLink: "https://t.me/qasr_almariifa",
  whatsappLink: "https://wa.me/964000000000",
  events: [
    {
      id: '1',
      title: 'حفل تكريم المتفوقين',
      description: 'تكريم كوكبة من طلابنا المتميزين الذين حققوا أعلى الدرجات في الفصل الدراسي الأول.',
      image: 'https://picsum.photos/seed/event1/800/600',
      category: 'stars',
      date: '2024-01-15'
    },
    {
      id: '2',
      title: 'فعاليات يوم الخميس المفتوح',
      description: 'أنشطة رياضية وثقافية متنوعة شارك فيها جميع الطلاب والمعلمين في جو من البهجة.',
      image: 'https://picsum.photos/seed/event2/800/600',
      category: 'thursday',
      gallery: [
        'https://picsum.photos/seed/event2b/800/600',
        'https://picsum.photos/seed/event2c/800/600',
        'https://picsum.photos/seed/event2d/800/600'
      ],
      date: '2024-02-01'
    }
  ],
  navLabels: {
    home: "الرئيسية",
    admin: "الإدارة",
    teachers: "المعلمين والمعلمات",
    schedules: "الجداول",
    stats: "أوقات الدوام",
    events: "المناسبات والفعاليات"
  },
  hero: {
    title: "نربي الأجيال بروح التميز والمعرفة",
    description: "نحن في مدرسة قصر المعرفة نؤمن بأن كل طفل هو قصة نجاح تبدأ من هنا. نوفر بيئة تعليمية آمنة ومحفزة للإبداع والنمو.",
    primaryBtn: "الجداول الدراسية",
    secondaryBtn: "تعرف على الإدارة",
    heroImage: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=1000",
    heroImages: [
      "https://images.unsplash.com/photo-1577891772449-97b7dadc0ceb?auto=format&fit=crop&q=80&w=1000",
      "https://images.unsplash.com/photo-1509062522246-373b1e702512?auto=format&fit=crop&q=80&w=1000"
    ]
  },
  stats: {
    studentCount: "450+ طالب وطالبة",
    morningAttendance: "7:15 صباحاً",
    firstClassTime: "7:30 صباحاً",
    endTime: "1:00 ظهراً"
  },
  inspiration: {
    student: {
      title: "طلابنا.. بناة المستقبل",
      desc: "طلابنا هم سنابل المعرفة التي تنمو في حقولنا، في عيونهم نرى بريق الأمل، وبسواعدهم نخطُّ حكاية التفوق.",
      images: [
        "https://picsum.photos/seed/stud1/400/400",
        "https://picsum.photos/seed/stud2/400/400",
        "https://picsum.photos/seed/stud3/400/400"
      ]
    },
    schoolYear: {
      title: "عامٌ من الإنجاز",
      desc: "عامنا الدراسي ليس مجرد أيامٍ تمضي، بل هو رحلةٌ في آفاق الإبداع، محطاتها الجد والاجتهاد.",
      images: [
        "https://picsum.photos/seed/year1/400/400",
        "https://picsum.photos/seed/year2/400/400"
      ]
    },
    management: {
      title: "إدارةٌ تقود التميز",
      desc: "إدارة مدرسة قصر المعرفة هي المحرك الصامت والقلب النابض، تعمل بدقة وتناغم لتوفير بيئة تعليمية مثالية.",
      images: [
        "https://picsum.photos/seed/mgmt1/400/400"
      ]
    },
    director: {
      title: "القائد والقدوة",
      desc: "مديرنا هو ربّان السفينة الذي يقودنا نحو شواطئ التميز برؤية ثاقبة، يزرع الطموح في نفوسنا.",
      images: [
        "https://picsum.photos/seed/dir1/400/400"
      ]
    }
  },
  quickAccess: {
    schedules: "الجداول",
    teachers: "المعلمات",
    circulars: "التعاميم",
    contact: "اتصل بنا"
  },
  theme: 'gold'
};

export const INITIAL_TEACHERS: Teacher[] = [
  { id: '1', name: 'سارة الأحمد', subject: 'اللغة العربية', specialty: 'تأسيس لغوي', classesInfo: 'الصف الأول أ، الصف الثاني ب', image: 'https://picsum.photos/seed/t1/200' },
  { id: '2', name: 'نورة السعيد', subject: 'الرياضيات', specialty: 'حساب ذهني', classesInfo: 'الصف الثالث أ، الصف الرابع أ', image: 'https://picsum.photos/seed/t2/200' },
  { id: '3', name: 'فاطمة العلي', subject: 'العلوم', specialty: 'تجارب علمية', classesInfo: 'الصف الخامس ب، الصف السادس أ', image: 'https://picsum.photos/seed/t3/200' },
  { id: '4', name: 'ريم المنصور', subject: 'اللغة الإنجليزية', specialty: 'محادثة', classesInfo: 'جميع المراحل العليا', image: 'https://picsum.photos/seed/t4/200' },
];

const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];
const SUBJECTS = ['لغة عربية', 'رياضيات', 'علوم', 'إنجليزي', 'تربية إسلامية'];
const GRADES = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس'];
const SECTIONS = ['أ', 'ب'];

export const INITIAL_SCHEDULES: GradeSchedule[] = [];

GRADES.forEach(gradeName => {
  SECTIONS.forEach(section => {
    INITIAL_SCHEDULES.push({
      grade: `الصف ${gradeName} (${section})`,
      schedules: DAYS.map(day => ({
        day,
        classes: Array.from({ length: 6 }, (_, p) => ({
          period: p + 1,
          time: `${7 + p}:30 - ${8 + p}:15`,
          subject: SUBJECTS[Math.floor(Math.random() * SUBJECTS.length)],
          teacher: INITIAL_TEACHERS[Math.floor(Math.random() * INITIAL_TEACHERS.length)].name
        }))
      }))
    });
  });
});
