import React, { useContext, useState, useEffect } from 'react';
import { ThemeContext } from '../App';
import { Navbar } from './Navbar';

interface Lesson {
  id: string;
  title: string;
  description: string;
  duration: string;
  orderIndex: string;
}

interface CourseWithLessons {
  id: string;
  title: string;
  description: string;
  image: string;
  duration: string;
  level: string;
  category: string;
  instructor: string;
  lessons: string;
  lessonsList: Lesson[];
}

interface CourseDetailProps {
  courseId: string;
}

export const CourseDetail: React.FC<CourseDetailProps> = ({ courseId }) => {
  const { setView, authUser, setSelectedLesson, setSelectedCourse } = useContext(ThemeContext);
  const [course, setCourse] = useState<CourseWithLessons | null>(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [progress, setProgress] = useState<{ courseProgress: any; completedLessons: string[] } | null>(null);
  const [isEnrolled, setIsEnrolled] = useState(false);

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const response = await fetch(`/api/courses/${courseId}`);
        if (response.ok) {
          const data = await response.json();
          setCourse(data);
        }
      } catch (error) {
        console.error('Failed to fetch course:', error);
      } finally {
        setLoading(false);
      }
    };

    const fetchProgress = async () => {
      if (!authUser) return;
      try {
        const response = await fetch(`/api/courses/${courseId}/progress`, {
          credentials: 'include'
        });
        if (response.ok) {
          const data = await response.json();
          setProgress(data);
          setIsEnrolled(!!data.courseProgress);
        }
      } catch (error) {
        console.error('Failed to fetch progress:', error);
      }
    };

    fetchCourse();
    fetchProgress();
  }, [courseId, authUser]);

  const handleEnroll = async () => {
    if (!authUser) {
      setView('auth');
      return;
    }

    setEnrolling(true);
    try {
      const response = await fetch(`/api/courses/${courseId}/enroll`, {
        method: 'POST',
        credentials: 'include'
      });
      if (response.ok) {
        setIsEnrolled(true);
        setProgress({ courseProgress: await response.json(), completedLessons: [] });
      }
    } catch (error) {
      console.error('Failed to enroll:', error);
    } finally {
      setEnrolling(false);
    }
  };

  const handleStartLesson = (lesson: Lesson) => {
    if (!isEnrolled && authUser) {
      handleEnroll().then(() => {
        setSelectedLesson(lesson.id);
        setSelectedCourse(courseId);
        setView('lesson');
      });
    } else if (!authUser) {
      setView('auth');
    } else {
      setSelectedLesson(lesson.id);
      setSelectedCourse(courseId);
      setView('lesson');
    }
  };

  const progressPercent = progress?.courseProgress?.progressPercent || 0;
  const completedLessons = progress?.completedLessons || [];

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-black text-slate-900 dark:text-white">
        <Navbar />
        <div className="pt-32 pb-20 px-6">
          <div className="max-w-4xl mx-auto">
            <div className="animate-pulse space-y-6">
              <div className="h-8 bg-slate-200 dark:bg-zinc-800 rounded w-3/4"></div>
              <div className="h-4 bg-slate-200 dark:bg-zinc-800 rounded w-1/2"></div>
              <div className="h-64 bg-slate-200 dark:bg-zinc-800 rounded-2xl"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-black text-slate-900 dark:text-white">
        <Navbar />
        <div className="pt-32 pb-20 px-6 text-center">
          <span className="material-symbols-outlined text-6xl text-slate-300 dark:text-zinc-700 mb-4 block">error</span>
          <h2 className="text-2xl font-bold mb-2">Course Not Found</h2>
          <p className="text-slate-500 dark:text-zinc-400 mb-6">This course may have been removed or is not available.</p>
          <button onClick={() => setView('academy')} className="px-6 py-3 bg-primary text-white rounded-xl font-bold">
            Back to Academy
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black text-slate-900 dark:text-white">
      <Navbar />
      
      <div className="pt-28 pb-20 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <button 
            onClick={() => setView('academy')} 
            className="flex items-center gap-2 text-slate-500 dark:text-zinc-400 hover:text-primary mb-6 transition-colors"
          >
            <span className="material-symbols-outlined text-xl">arrow_back</span>
            Back to Creator Academy
          </button>

          <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
            <div className="lg:col-span-2 space-y-5 sm:space-y-6 order-2 lg:order-1">
              <div>
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-4 ${
                  course.level === 'Beginner' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' :
                  course.level === 'Intermediate' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' :
                  'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400'
                }`}>
                  {course.level}
                </span>
                <h1 className="text-3xl lg:text-4xl font-black mb-4">{course.title}</h1>
                <p className="text-slate-600 dark:text-zinc-400 text-lg leading-relaxed">{course.description}</p>
              </div>

              <div className="flex flex-wrap gap-6 text-sm">
                <div className="flex items-center gap-2 text-slate-500 dark:text-zinc-400">
                  <span className="material-symbols-outlined text-xl">person</span>
                  <span>{course.instructor}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-500 dark:text-zinc-400">
                  <span className="material-symbols-outlined text-xl">schedule</span>
                  <span>{course.duration}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-500 dark:text-zinc-400">
                  <span className="material-symbols-outlined text-xl">play_lesson</span>
                  <span>{course.lessonsList?.length || course.lessons} lessons</span>
                </div>
                <div className="flex items-center gap-2 text-slate-500 dark:text-zinc-400">
                  <span className="material-symbols-outlined text-xl">category</span>
                  <span>{course.category}</span>
                </div>
              </div>

              <div className="bg-white dark:bg-surface-card/50 rounded-2xl border border-slate-200 dark:border-white/5 overflow-hidden">
                <div className="p-5 border-b border-slate-100 dark:border-white/5">
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary">menu_book</span>
                    Course Curriculum
                  </h2>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-white/5">
                  {course.lessonsList && course.lessonsList.length > 0 ? (
                    course.lessonsList.map((lesson, index) => {
                      const isCompleted = completedLessons.includes(lesson.id);
                      return (
                        <div 
                          key={lesson.id}
                          onClick={() => handleStartLesson(lesson)}
                          className="p-4 flex items-center gap-3 sm:gap-4 hover:bg-slate-50 dark:hover:bg-white/5 active:bg-slate-100 dark:active:bg-white/10 cursor-pointer transition-colors group"
                        >
                          <div className={`w-11 h-11 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            isCompleted 
                              ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' 
                              : 'bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-zinc-400 group-hover:bg-primary/10 group-hover:text-primary'
                          }`}>
                            {isCompleted ? (
                              <span className="material-symbols-outlined">check_circle</span>
                            ) : (
                              <span className="font-bold">{index + 1}</span>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-sm sm:text-base text-slate-900 dark:text-white group-hover:text-primary transition-colors line-clamp-1">
                              {lesson.title}
                            </h3>
                            {lesson.description && (
                              <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-500 line-clamp-1">{lesson.description}</p>
                            )}
                          </div>
                          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                            {lesson.duration && (
                              <span className="text-xs text-slate-400 dark:text-zinc-500 hidden sm:block">{lesson.duration}</span>
                            )}
                            <span className="material-symbols-outlined text-xl sm:text-base text-slate-300 dark:text-zinc-600 group-hover:text-primary transition-colors">
                              play_circle
                            </span>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="p-8 text-center">
                      <span className="material-symbols-outlined text-4xl text-slate-300 dark:text-zinc-700 mb-2 block">hourglass_empty</span>
                      <p className="text-slate-500 dark:text-zinc-500">Lessons coming soon!</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="lg:col-span-1 order-1 lg:order-2">
              <div className="lg:sticky lg:top-28 space-y-4 sm:space-y-6">
                <div className="bg-white dark:bg-surface-card/50 rounded-2xl border border-slate-200 dark:border-white/5 p-4 sm:p-6">
                  {isEnrolled && (
                    <div className="mb-6">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-slate-600 dark:text-zinc-400">Your Progress</span>
                        <span className="text-sm font-bold text-primary">{progressPercent}%</span>
                      </div>
                      <div className="h-2 bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-primary to-primary/70 rounded-full transition-all duration-500"
                          style={{ width: `${progressPercent}%` }}
                        ></div>
                      </div>
                      {progress?.courseProgress?.completed && (
                        <div className="mt-3 flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                          <span className="material-symbols-outlined text-lg">verified</span>
                          <span className="text-sm font-medium">Course Completed!</span>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="text-center mb-6">
                    <div className="text-3xl font-black text-primary mb-1">FREE</div>
                    <p className="text-sm text-slate-500 dark:text-zinc-500">Lifetime access</p>
                  </div>

                  {!isEnrolled ? (
                    <button
                      onClick={handleEnroll}
                      disabled={enrolling}
                      className="w-full py-3.5 sm:py-4 bg-primary text-white rounded-xl font-bold text-base sm:text-lg hover:bg-primary/90 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {enrolling ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                          Enrolling...
                        </>
                      ) : (
                        <>
                          <span className="material-symbols-outlined">school</span>
                          {authUser ? 'Start Learning' : 'Sign In to Start'}
                        </>
                      )}
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        const nextLesson = course.lessonsList?.find(l => !completedLessons.includes(l.id)) || course.lessonsList?.[0];
                        if (nextLesson) handleStartLesson(nextLesson);
                      }}
                      className="w-full py-3.5 sm:py-4 bg-primary text-white rounded-xl font-bold text-base sm:text-lg hover:bg-primary/90 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                    >
                      <span className="material-symbols-outlined">play_arrow</span>
                      {progressPercent > 0 ? 'Continue Learning' : 'Start Course'}
                    </button>
                  )}

                  <div className="mt-6 space-y-3">
                    <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-zinc-400">
                      <span className="material-symbols-outlined text-lg text-emerald-500">check_circle</span>
                      Full lifetime access
                    </div>
                    <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-zinc-400">
                      <span className="material-symbols-outlined text-lg text-emerald-500">check_circle</span>
                      Access on mobile and desktop
                    </div>
                    <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-zinc-400">
                      <span className="material-symbols-outlined text-lg text-emerald-500">check_circle</span>
                      Certificate of completion
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
