import React, { useContext, useState, useEffect } from 'react';
import { ThemeContext } from '../App';
import { Navbar } from './Navbar';
import { ImageWithFallback } from './ImageWithFallback';

interface Course {
  id: string;
  title: string;
  description: string;
  image: string;
  duration: string;
  level: string;
  category: string;
  instructor: string;
  lessons: number;
}


const categoryColors: Record<string, string> = {
  'Beginner': 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400',
  'Intermediate': 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400',
  'Advanced': 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400'
};

export const CreatorAcademy: React.FC = () => {
  const { setView, setAuthMode, authUser, setSelectedCourse } = useContext(ThemeContext);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await fetch('/api/courses');
        if (response.ok) {
          const data = await response.json();
          setCourses(data);
        } else {
          setCourses([]);
        }
      } catch (error) {
        console.error('Failed to fetch courses:', error);
        setCourses([]);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  const filteredCourses = filter === 'all' 
    ? courses 
    : courses.filter(c => c.level === filter);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black text-slate-900 dark:text-white">
      <Navbar />
      
      <div className="pt-24 sm:pt-32 pb-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10 sm:mb-16">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider mb-4 sm:mb-6">
              <span className="material-symbols-outlined text-sm">school</span>
              Creator Academy
            </span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black mb-4 sm:mb-6 px-2">
              Level Up Your <span className="bg-gradient-to-r from-burgundy via-sand-gold to-dark-maroon bg-clip-text text-transparent">Creator Skills</span>
            </h1>
            <p className="text-slate-600 dark:text-zinc-400 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed px-2">
              Free courses designed specifically for African content creators. Learn from successful creators and industry experts to grow your influence and income.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-8 sm:mb-12 px-2">
            {['all', 'Beginner', 'Intermediate', 'Advanced'].map((level) => (
              <button 
                key={level}
                onClick={() => setFilter(level)}
                className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all ${
                  filter === level 
                    ? 'bg-primary text-white' 
                    : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-200 dark:hover:bg-zinc-700'
                }`}
              >
                {level === 'all' ? 'All Courses' : level}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 max-w-sm sm:max-w-none mx-auto">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-white dark:bg-surface-card/50 rounded-2xl overflow-hidden border border-slate-200 dark:border-white/5 animate-pulse">
                  <div className="aspect-[4/3] bg-slate-200 dark:bg-zinc-800"></div>
                  <div className="p-4 sm:p-5 space-y-3">
                    <div className="h-6 bg-slate-200 dark:bg-zinc-800 rounded w-3/4"></div>
                    <div className="h-4 bg-slate-200 dark:bg-zinc-800 rounded"></div>
                    <div className="h-4 bg-slate-200 dark:bg-zinc-800 rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="text-center py-20">
              <span className="material-symbols-outlined text-6xl text-slate-300 dark:text-zinc-700 mb-4 block">school</span>
              <h3 className="text-xl font-bold text-slate-600 dark:text-zinc-400 mb-2">No Courses Available</h3>
              <p className="text-slate-500 dark:text-zinc-500">Check back soon for new courses!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 max-w-sm sm:max-w-none mx-auto">
              {filteredCourses.map((course) => (
                <div 
                  key={course.id} 
                  onClick={() => { setSelectedCourse(course.id); setView('course-detail'); }}
                  className="group bg-white dark:bg-surface-card/50 rounded-2xl overflow-hidden border border-slate-200 dark:border-white/5 hover:border-primary/30 dark:hover:border-primary/30 transition-all active:scale-[0.98] hover:shadow-xl hover:shadow-primary/10 sm:hover:-translate-y-1 cursor-pointer"
                >
                  <div className="aspect-[4/3] relative overflow-hidden">
                    <ImageWithFallback 
                      src={course.image} 
                      alt={course.title}
                      fallbackText={course.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${categoryColors[course.level] || 'bg-slate-100 text-slate-600'}`}>
                        {course.level}
                      </span>
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  </div>
                  
                  <div className="p-4 sm:p-5">
                    <h3 className="font-bold text-base sm:text-lg mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                      {course.title}
                    </h3>
                    <p className="text-slate-500 dark:text-zinc-500 text-sm mb-3 sm:mb-4 line-clamp-2">
                      {course.description}
                    </p>
                    
                    <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-zinc-500 mb-3 sm:mb-4">
                      <span className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-sm">schedule</span>
                        {course.duration || 'Self-paced'}
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-sm">play_lesson</span>
                        {course.lessons} lessons
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between pt-3 sm:pt-4 border-t border-slate-100 dark:border-white/5">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary to-dark-maroon flex items-center justify-center text-white text-[10px] font-bold">
                          {(course.instructor || 'CA').split(' ').map(n => n[0]).join('')}
                        </div>
                        <span className="text-xs text-slate-600 dark:text-zinc-400">{course.instructor || 'Content Africa'}</span>
                      </div>
                      {course.category && (
                        <span className="text-xs text-slate-400 dark:text-zinc-600">{course.category}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-12 sm:mt-16 text-center px-2">
            <div className="inline-block w-full sm:w-auto p-6 sm:p-8 md:p-12 rounded-2xl sm:rounded-3xl bg-gradient-to-r from-burgundy/10 to-dark-maroon/10 border border-primary/20">
              <span className="material-symbols-outlined text-3xl sm:text-4xl text-primary mb-3 sm:mb-4 block">rocket_launch</span>
              <h3 className="text-xl sm:text-2xl font-bold mb-2 sm:mb-3">Ready to Start Learning?</h3>
              <p className="text-slate-600 dark:text-zinc-400 mb-5 sm:mb-6 max-w-md text-sm sm:text-base">
                {authUser 
                  ? "Access all courses for free as part of your Content Africa membership."
                  : "Sign up for free to access all courses and start your creator journey today."}
              </p>
              {authUser ? (
                <button 
                  onClick={() => setView('dashboard')}
                  className="w-full sm:w-auto px-6 sm:px-8 py-3.5 sm:py-4 bg-gradient-to-r from-burgundy to-dark-maroon text-champagne rounded-full font-bold hover:from-dark-maroon hover:to-deep-wine active:scale-[0.98] transition-all text-sm sm:text-base"
                >
                  Go to Dashboard
                </button>
              ) : (
                <button 
                  onClick={() => { setAuthMode('signup'); setView('auth'); }}
                  className="w-full sm:w-auto px-6 sm:px-8 py-3.5 sm:py-4 bg-gradient-to-r from-burgundy to-dark-maroon text-champagne rounded-full font-bold hover:from-dark-maroon hover:to-deep-wine active:scale-[0.98] transition-all text-sm sm:text-base"
                >
                  Sign Up Free
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
