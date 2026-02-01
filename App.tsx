
import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Hero from './components/Hero';
import Dashboard from './components/Dashboard';
import AdminPanel from './components/AdminPanel';
import LoginModal from './components/LoginModal';
import RegisterModal from './components/RegisterModal';
import Gallery from './components/Gallery';
import About from './components/About';
import { AppRoute, User, Course, SiteSettings, LiveSession, ExamYearStars } from './types';
import { getSettings, getCourses } from './services/dbService';
import { Radio, Crown, Loader2, PlayCircle, BookOpen, UserPlus, Info } from 'lucide-react';

const App: React.FC = () => {
  const [currentRoute, setCurrentRoute] = useState<AppRoute>(AppRoute.Home);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [activeLiveSession, setActiveLiveSession] = useState<LiveSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadAppData = async () => {
      try {
        const [settings, fetchedCourses] = await Promise.all([
          getSettings(),
          getCourses()
        ]);
        setSiteSettings(settings);
        setCourses(fetchedCourses);
        
        // Check for live sessions
        const now = new Date();
        const currentLive = settings.liveSessions?.find(s => {
          const start = new Date(s.startTime);
          const end = new Date(start.getTime() + s.durationMinutes * 60000);
          return now >= start && now <= end;
        });
        setActiveLiveSession(currentLive || null);
      } catch (err) {
        console.error("Cloud data fetch failed:", err);
      } finally {
        setIsLoading(false);
      }
    };

    loadAppData();

    // Context menu protection
    const handleContextMenu = (e: MouseEvent) => e.preventDefault();
    document.addEventListener('contextmenu', handleContextMenu);
    
    // Auth restoration
    const saved = localStorage.getItem('apiwada_user');
    if (saved) setCurrentUser(JSON.parse(saved));

    return () => document.removeEventListener('contextmenu', handleContextMenu);
  }, []);

  if (isLoading || !siteSettings) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center space-y-4 bg-slate-50">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
        <p className="font-black text-slate-800 animate-pulse">Synchronizing Data...</p>
      </div>
    );
  }

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('apiwada_user');
    setCurrentRoute(AppRoute.Home);
  };

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('apiwada_user', JSON.stringify(user));
    setShowLogin(false);
    setShowRegister(false);
    setCurrentRoute(AppRoute.Profile);
  };

  const renderContent = () => {
    switch (currentRoute) {
      case AppRoute.Admin:
        return currentUser?.role === 'admin' ? <AdminPanel currentUser={currentUser} /> : <Hero settings={siteSettings} onRegisterClick={() => setShowRegister(true)} onExploreClick={() => setCurrentRoute(AppRoute.Courses)} />;
      case AppRoute.Profile:
        // Fix: Added courses prop to Dashboard
        return currentUser ? <Dashboard user={currentUser} onLogout={handleLogout} courses={courses} /> : <Hero settings={siteSettings} onRegisterClick={() => setShowRegister(true)} onExploreClick={() => setCurrentRoute(AppRoute.Courses)} />;
      case AppRoute.Gallery:
        return <Gallery images={siteSettings.galleryImages} />;
      case AppRoute.About:
        return <About />;
      case AppRoute.Courses:
        return (
          <div className="max-w-7xl mx-auto px-4 py-12 space-y-12">
            <h2 className="text-4xl font-black text-slate-900 flex items-center gap-4"><BookOpen className="text-blue-600 w-10 h-10" /> Available Modules</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {courses.map(course => (
                <div key={course.id} className="bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden shadow-lg group hover:shadow-blue-200/50 transition-all hover:-translate-y-2">
                  <div className="h-48 overflow-hidden relative">
                    <img src={course.thumbnail} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                    <div className="absolute top-4 right-4 bg-blue-600 text-white px-4 py-1.5 rounded-full font-black text-sm">Rs. {course.price}</div>
                  </div>
                  <div className="p-8 space-y-4">
                    <h3 className="text-xl font-black text-slate-800">{course.title}</h3>
                    <p className="text-slate-500 text-sm font-medium line-clamp-2">{course.description}</p>
                    <button onClick={() => currentUser ? setCurrentRoute(AppRoute.Profile) : setShowLogin(true)} className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black shadow-md hover:bg-blue-600 transition-colors flex items-center justify-center gap-2">Enroll Now <PlayCircle className="w-5 h-5"/></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      default:
        return (
          <>
            <Hero settings={siteSettings} onRegisterClick={() => setShowRegister(true)} onExploreClick={() => document.getElementById('tutorials')?.scrollIntoView({ behavior: 'smooth' })} />
            
            {activeLiveSession && (
              <section className="max-w-7xl mx-auto px-4 mt-10">
                <div className="bg-red-600 text-white p-8 rounded-[2.5rem] flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl animate-pulse">
                  <div className="flex items-center gap-6 text-center md:text-left">
                    <div className="bg-white/20 p-4 rounded-2xl"><Radio className="w-10 h-10 animate-ping" /></div>
                    <div>
                      <h3 className="text-2xl font-black">{activeLiveSession.title}</h3>
                      <p className="font-bold opacity-80">Happening Live for {activeLiveSession.examYear} Batch</p>
                    </div>
                  </div>
                  <a href={`https://youtube.com/live/${activeLiveSession.youtubeId}`} target="_blank" className="bg-white text-red-600 px-8 py-4 rounded-2xl font-black shadow-lg hover:scale-105 transition-transform flex items-center gap-2">Watch Live Now <PlayCircle className="w-5 h-5" /></a>
                </div>
              </section>
            )}

            <section id="tutorials" className="max-w-7xl mx-auto px-4 py-20 space-y-12">
              <div className="text-center space-y-2">
                 <h2 className="text-4xl font-black text-slate-900 flex items-center justify-center gap-3"><PlayCircle className="text-blue-600" /> Free Tutorials</h2>
                 <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Learn the basics for free</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {siteSettings.freeVideos.map((v, i) => (
                  <div key={i} className="bg-white rounded-[2rem] border overflow-hidden shadow-md group">
                    <div className="aspect-video">
                      <iframe src={`https://www.youtube.com/embed/${v.id}`} className="w-full h-full" />
                    </div>
                    <div className="p-6">
                      <h4 className="font-black text-slate-800">{v.title}</h4>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Golden Stars Section */}
            <section className="bg-slate-50 py-20 px-4">
               <div className="max-w-7xl mx-auto space-y-16">
                 <div className="text-center space-y-4">
                    <div className="flex justify-center"><Crown className="w-12 h-12 text-yellow-500 fill-yellow-500 animate-bounce" /></div>
                    <h2 className="text-5xl font-black text-slate-900">Monthly <span className="text-yellow-600">Golden Stars</span></h2>
                 </div>
                 {siteSettings.topStars.map(yearGroup => (
                   yearGroup.students.length > 0 && (
                     <div key={yearGroup.year} className="space-y-8">
                        <div className="text-center font-black text-slate-400 uppercase tracking-[0.3em]">{yearGroup.year} Batch</div>
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                          {yearGroup.students.map((st, i) => (
                            <div key={i} className={`p-6 rounded-[2rem] border text-center space-y-2 shadow-sm ${i === 0 ? 'bg-yellow-400 border-yellow-500 text-white' : 'bg-white'}`}>
                               <div className="font-black text-lg">#{st.rank}</div>
                               <div className={`font-black truncate ${i === 0 ? 'text-white' : 'text-slate-800'}`}>{st.name}</div>
                               <div className={`text-[10px] font-bold ${i === 0 ? 'text-white/80' : 'text-slate-400'}`}>{st.index}</div>
                            </div>
                          ))}
                        </div>
                     </div>
                   )
                 ))}
               </div>
            </section>
          </>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col physics-gradient">
      <Navbar 
        currentRoute={currentRoute} 
        setRoute={setCurrentRoute} 
        currentUser={currentUser} 
        onLoginClick={() => setShowLogin(true)} 
        onLogout={handleLogout}
        logoUrl={siteSettings.logoUrl}
      />
      
      <main className="flex-1">
        {renderContent()}
      </main>

      <Footer />

      {showLogin && <LoginModal onClose={() => setShowLogin(false)} onSuccess={handleLoginSuccess} />}
      {showRegister && <RegisterModal onClose={() => setShowRegister(false)} onSuccess={handleLoginSuccess} />}
    </div>
  );
};

export default App;
