
import { User, SiteSettings, Course } from '../types';
import { INITIAL_INDEX_NUMBER, MOCK_COURSES } from '../constants';

// Firebase is loaded via script tag in index.html (compat version)
declare const firebase: any;

const firebaseConfig = {
  apiKey: "AIzaSyD_hDpsNq60hwsEYGIAWFkn7LgLYPoD2D8",
  authDomain: "apiwada.firebaseapp.com",
  projectId: "apiwada",
  storageBucket: "apiwada.firebasestorage.app",
  messagingSenderId: "1077007378629",
  appId: "1:1077007378629:web:c1f9be4b951770b29ee8ac",
  measurementId: "G-71ZETYBFM0"
};

// Initialize Firebase
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}
const firestore = firebase.firestore();

const COLLECTIONS = {
  SETTINGS: 'site_settings',
  COURSES: 'courses',
  USERS: 'users'
};

const SETTINGS_DOC_ID = 'global';

// --- SETTINGS ---
export const getSettings = async (): Promise<SiteSettings> => {
  try {
    const doc = await firestore.collection(COLLECTIONS.SETTINGS).doc(SETTINGS_DOC_ID).get();
    if (doc.exists) return doc.data() as SiteSettings;
    
    const defaultSettings: SiteSettings = {
      freeVideos: [{ id: 'dQw4w9WgXcQ', title: 'Introduction to Mechanics' }],
      galleryImages: [],
      contactEmail: 'rasumotivation.contact@gmail.com',
      contactPhone: '071 019 5000',
      bankDetails: 'Bank: BOC, Colombo',
      heroBadge: 'The best physics class in Srilanka',
      heroTitle: 'Remember the goal and never give up',
      heroSubtitle: 'Premium Physics coaching by Niroshan Jayathunge.',
      heroTutorImage: '',
      heroStats: [
        { label: 'Active Students', value: '12k+' },
        { label: 'Island Ranks', value: '250+' },
        { label: 'Experience', value: '15+ Years' },
        { label: 'Courses', value: '50+' },
      ],
      topStars: [
        { year: '2026', students: [] },
        { year: '2027', students: [] },
        { year: '2028', students: [] },
        { year: '2029', students: [] }
      ],
      liveSessions: []
    };
    await firestore.collection(COLLECTIONS.SETTINGS).doc(SETTINGS_DOC_ID).set(defaultSettings);
    return defaultSettings;
  } catch (e) {
    console.error("Firestore settings error:", e);
    throw e;
  }
};

export const saveSettings = async (settings: SiteSettings) => {
  await firestore.collection(COLLECTIONS.SETTINGS).doc(SETTINGS_DOC_ID).set(settings);
};

// --- COURSES ---
export const getCourses = async (): Promise<Course[]> => {
  const snapshot = await firestore.collection(COLLECTIONS.COURSES).get();
  const courses = snapshot.docs.map((doc: any) => doc.data() as Course);
  if (courses.length === 0) {
    for (const c of MOCK_COURSES) {
      await firestore.collection(COLLECTIONS.COURSES).doc(c.id).set(c);
    }
    return MOCK_COURSES;
  }
  return courses;
};

export const saveCourses = async (courses: Course[]) => {
  const batch = firestore.batch();
  for (const c of courses) {
    const ref = firestore.collection(COLLECTIONS.COURSES).doc(c.id);
    batch.set(ref, c);
  }
  await batch.commit();
};

// --- USERS ---
export const registerUser = async (userData: Omit<User, 'indexNumber' | 'role' | 'activeCourses' | 'marks' | 'watchTime'>): Promise<User> => {
  const snapshot = await firestore.collection(COLLECTIONS.USERS).get();
  const nextIndex = INITIAL_INDEX_NUMBER + snapshot.size;
  
  const newUser: User = {
    ...userData,
    indexNumber: nextIndex.toString(),
    role: 'student',
    activeCourses: [],
    marks: [],
    watchTime: {}
  };
  
  await firestore.collection(COLLECTIONS.USERS).doc(newUser.indexNumber).set(newUser);
  return newUser;
};

export const getUserByContact = async (contact: string): Promise<User | undefined> => {
  const snapshot = await firestore.collection(COLLECTIONS.USERS).where('contact', '==', contact).get();
  if (snapshot.empty) return undefined;
  return snapshot.docs[0].data() as User;
};

export const getAllStudents = async (): Promise<User[]> => {
  const snapshot = await firestore.collection(COLLECTIONS.USERS).where('role', '==', 'student').get();
  return snapshot.docs.map((doc: any) => doc.data() as User);
};

export const updateUser = async (updatedUser: User) => {
  await firestore.collection(COLLECTIONS.USERS).doc(updatedUser.indexNumber).set(updatedUser);
};

export const exportStudentsToCSV = async () => {
  const students = await getAllStudents();
  const headers = ['Index', 'Name', 'Exam Year', 'School', 'Contact'];
  const rows = students.map(u => [u.indexNumber, u.name, u.examYear, u.school, u.contact]);
  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `apiwada_students_${new Date().toISOString().split('T')[0]}.csv`;
  link.click();
};
