
export interface Teacher {
  id: string;
  name: string;
  subject: string;
  specialty: string;
  classesInfo: string;
  image: string;
}

export interface ScheduleEntry {
  period: number;
  time: string;
  subject: string;
  teacher?: string;
}

export interface DaySchedule {
  day: string;
  classes: ScheduleEntry[];
}

export interface GradeSchedule {
  grade: string;
  schedules: DaySchedule[];
}

export interface SchoolEvent {
  id: string;
  title: string;
  description?: string;
  image: string;
  gallery?: string[];
  date?: string;
  category?: 'thursday' | 'stars';
}

export interface SiteContent {
  adminUsername: string;
  adminPassword: string;
  schoolName: string;
  schoolLogo?: string;
  academicYear: string;
  directorName: string;
  directorImage?: string;
  directorPhone?: string;
  telegramLink: string;
  whatsappLink?: string;
  events: SchoolEvent[];
  navLabels: {
    home: string;
    admin: string;
    teachers: string;
    schedules: string;
    stats: string;
    events: string;
  };
  hero: {
    title: string;
    description: string;
    primaryBtn: string;
    secondaryBtn: string;
    heroImage?: string;
    heroImages?: string[];
  };
  stats: {
    studentCount: string;
    morningAttendance: string;
    firstClassTime: string;
    endTime: string;
  };
  inspiration: {
    student: { title: string; desc: string; images?: string[] };
    schoolYear: { title: string; desc: string; images?: string[] };
    management: { title: string; desc: string; images?: string[] };
    director: { title: string; desc: string; images?: string[] };
  };
  quickAccess: {
    schedules: string;
    teachers: string;
    circulars: string;
    contact: string;
  };
  theme?: 'gold' | 'red' | 'black' | 'turquoise';
}
