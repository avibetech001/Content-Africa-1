import React, { useContext, useState, useEffect } from 'react';
import { ThemeContext } from '../App';

interface Lesson {
  id: string;
  courseId: string;
  title: string;
  description: string;
  content: string;
  videoUrl: string;
  duration: string;
  orderIndex: string;
}

interface LessonViewerProps {
  lessonId: string;
  courseId: string;
}

export const LessonViewer: React.FC<LessonViewerProps> = ({ lessonId, courseId }) => {
  const { setView, setSelectedCourse, setSelectedLesson, authUser } = useContext(ThemeContext);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [allLessons, setAllLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [showSidebar, setShowSidebar] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [lessonRes, courseRes] = await Promise.all([
          fetch(`/api/lessons/${lessonId}`),
          fetch(`/api/courses/${courseId}`)
        ]);

        if (lessonRes.ok) {
          const lessonData = await lessonRes.json();
          setLesson(lessonData);
        }

        if (courseRes.ok) {
          const courseData = await courseRes.json();
          setAllLessons(courseData.lessonsList || []);
        }

        if (authUser) {
          const progressRes = await fetch(`/api/courses/${courseId}/progress`, {
            credentials: 'include'
          });
          if (progressRes.ok) {
            const progressData = await progressRes.json();
            setCompletedLessons(progressData.completedLessons || []);
            setIsCompleted(progressData.completedLessons?.includes(lessonId) || false);
          }
        }
      } catch (error) {
        console.error('Failed to fetch lesson:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [lessonId, courseId, authUser]);

  const handleComplete = async () => {
    if (!authUser) return;
    
    setCompleting(true);
    try {
      const response = await fetch(`/api/lessons/${lessonId}/complete`, {
        method: 'POST',
        credentials: 'include'
      });
      if (response.ok) {
        setIsCompleted(true);
        setCompletedLessons(prev => [...prev, lessonId]);
      }
    } catch (error) {
      console.error('Failed to complete lesson:', error);
    } finally {
      setCompleting(false);
    }
  };

  const navigateToLesson = (id: string) => {
    setSelectedLesson(id);
    setShowSidebar(false);
  };

  const currentIndex = allLessons.findIndex(l => l.id === lessonId);
  const prevLesson = currentIndex > 0 ? allLessons[currentIndex - 1] : null;
  const nextLesson = currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1] : null;

  const handleBack = () => {
    setSelectedCourse(courseId);
    setView('course-detail');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-black flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-black text-slate-900 dark:text-white flex flex-col items-center justify-center p-6">
        <span className="material-symbols-outlined text-6xl text-slate-300 dark:text-zinc-700 mb-4">error</span>
        <h2 className="text-2xl font-bold mb-2">Lesson Not Found</h2>
        <button onClick={handleBack} className="px-6 py-3 bg-primary text-white rounded-xl font-bold mt-4">
          Back to Course
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black text-slate-900 dark:text-white">
      <header className="fixed top-0 left-0 right-0 h-16 bg-white/90 dark:bg-surface-card/90 backdrop-blur-md border-b border-slate-200 dark:border-white/5 z-50 flex items-center px-4 lg:px-6">
        <button 
          onClick={handleBack}
          className="flex items-center gap-2 text-slate-600 dark:text-zinc-400 hover:text-primary transition-colors mr-4"
        >
          <span className="material-symbols-outlined">arrow_back</span>
          <span className="hidden sm:inline">Back to Course</span>
        </button>
        
        <div className="flex-1 min-w-0">
          <h1 className="font-bold text-sm lg:text-base truncate">{lesson.title}</h1>
        </div>

        <button
          onClick={() => setShowSidebar(!showSidebar)}
          className="lg:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
        >
          <span className="material-symbols-outlined">menu</span>
        </button>

        <div className="hidden lg:flex items-center gap-2 ml-4">
          {prevLesson && (
            <button 
              onClick={() => navigateToLesson(prevLesson.id)}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 transition-colors text-slate-600 dark:text-zinc-400"
              title="Previous lesson"
            >
              <span className="material-symbols-outlined">chevron_left</span>
            </button>
          )}
          <span className="text-sm text-slate-500 dark:text-zinc-500">
            {currentIndex + 1} / {allLessons.length}
          </span>
          {nextLesson && (
            <button 
              onClick={() => navigateToLesson(nextLesson.id)}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 transition-colors text-slate-600 dark:text-zinc-400"
              title="Next lesson"
            >
              <span className="material-symbols-outlined">chevron_right</span>
            </button>
          )}
        </div>
      </header>

      {showSidebar && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setShowSidebar(false)}
        ></div>
      )}

      <aside className={`fixed top-16 right-0 bottom-0 w-80 bg-white dark:bg-surface-card border-l border-slate-200 dark:border-white/5 z-40 transform transition-transform duration-300 ${
        showSidebar ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
      }`}>
        <div className="p-4 border-b border-slate-100 dark:border-white/5">
          <h2 className="font-bold text-sm uppercase tracking-wider text-slate-500 dark:text-zinc-500">Course Content</h2>
        </div>
        <div className="overflow-y-auto h-[calc(100vh-8rem)]">
          {allLessons.map((l, index) => {
            const isActive = l.id === lesson?.id;
            const isLessonCompleted = completedLessons.includes(l.id);
            return (
              <button
                key={l.id}
                onClick={() => navigateToLesson(l.id)}
                className={`w-full p-4 flex items-center gap-3 text-left border-b border-slate-100 dark:border-white/5 transition-colors ${
                  isActive 
                    ? 'bg-primary/10 border-l-2 border-l-primary' 
                    : 'hover:bg-slate-50 dark:hover:bg-white/5'
                }`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-sm font-bold ${
                  isLessonCompleted
                    ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400'
                    : isActive
                    ? 'bg-primary text-white'
                    : 'bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-zinc-400'
                }`}>
                  {isLessonCompleted ? (
                    <span className="material-symbols-outlined text-lg">check</span>
                  ) : (
                    index + 1
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium truncate ${isActive ? 'text-primary' : 'text-slate-700 dark:text-zinc-300'}`}>
                    {l.title}
                  </p>
                  {l.duration && (
                    <p className="text-xs text-slate-400 dark:text-zinc-500">{l.duration}</p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      <main className="pt-16 pb-24 lg:pb-8 lg:pr-80">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          {lesson.videoUrl && (
            <div className="aspect-video bg-black rounded-2xl overflow-hidden mb-8">
              <iframe
                src={lesson.videoUrl}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>
          )}

          <div className="bg-white dark:bg-surface-card/50 rounded-2xl border border-slate-200 dark:border-white/5 p-4 sm:p-6 lg:p-8">
            <div className="flex items-start justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
              <div>
                <span className="text-xs font-bold text-primary uppercase tracking-wider">
                  Lesson {currentIndex + 1}
                </span>
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-black mt-1">{lesson.title}</h1>
              </div>
              {isCompleted && (
                <div className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 shrink-0">
                  <span className="material-symbols-outlined text-base sm:text-lg">check_circle</span>
                  <span className="text-xs sm:text-sm font-medium hidden sm:inline">Completed</span>
                </div>
              )}
            </div>

            {lesson.description && (
              <p className="text-slate-600 dark:text-zinc-400 text-base sm:text-lg mb-4 sm:mb-6">{lesson.description}</p>
            )}

            {lesson.content && (
              <div 
                className="prose prose-sm sm:prose dark:prose-invert max-w-none prose-headings:font-bold prose-p:text-slate-600 dark:prose-p:text-zinc-400 prose-a:text-primary"
                dangerouslySetInnerHTML={{ __html: lesson.content.replace(/\n/g, '<br/>') }}
              />
            )}

            <div className="hidden sm:flex mt-8 pt-6 border-t border-slate-100 dark:border-white/10 flex-col sm:flex-row items-center gap-4">
              {!isCompleted && authUser && (
                <button
                  onClick={handleComplete}
                  disabled={completing}
                  className="w-full sm:w-auto px-6 py-3 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-600 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {completing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Completing...
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined">check_circle</span>
                      Mark as Complete
                    </>
                  )}
                </button>
              )}

              <div className="flex gap-3 w-full sm:w-auto sm:ml-auto">
                {prevLesson && (
                  <button
                    onClick={() => navigateToLesson(prevLesson.id)}
                    className="flex-1 sm:flex-none px-5 py-3 border border-slate-200 dark:border-white/10 rounded-xl font-bold hover:bg-slate-50 dark:hover:bg-white/5 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                  >
                    <span className="material-symbols-outlined">chevron_left</span>
                    Previous
                  </button>
                )}
                {nextLesson && (
                  <button
                    onClick={() => navigateToLesson(nextLesson.id)}
                    className="flex-1 sm:flex-none px-5 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                  >
                    Next
                    <span className="material-symbols-outlined">chevron_right</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <nav className="sm:hidden fixed bottom-0 left-0 right-0 h-20 bg-white/95 dark:bg-surface-card/95 backdrop-blur-md border-t border-slate-200 dark:border-white/5 z-50 flex items-center justify-between px-4 safe-area-pb">
        <button
          onClick={() => prevLesson && navigateToLesson(prevLesson.id)}
          disabled={!prevLesson}
          className="flex flex-col items-center gap-1 p-2 min-w-[60px] text-slate-500 dark:text-zinc-400 disabled:opacity-30 active:scale-95 transition-all"
        >
          <span className="material-symbols-outlined text-2xl">chevron_left</span>
          <span className="text-xs font-medium">Previous</span>
        </button>

        {!isCompleted && authUser ? (
          <button
            onClick={handleComplete}
            disabled={completing}
            className="flex-1 max-w-[180px] mx-4 py-3 bg-emerald-500 text-white rounded-xl font-bold active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {completing ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <>
                <span className="material-symbols-outlined">check_circle</span>
                <span className="text-sm">Complete</span>
              </>
            )}
          </button>
        ) : (
          <div className="flex-1 max-w-[180px] mx-4 py-3 flex items-center justify-center gap-2 text-slate-500 dark:text-zinc-400">
            <span className="text-sm font-medium">{currentIndex + 1} / {allLessons.length}</span>
          </div>
        )}

        <button
          onClick={() => nextLesson && navigateToLesson(nextLesson.id)}
          disabled={!nextLesson}
          className="flex flex-col items-center gap-1 p-2 min-w-[60px] text-slate-500 dark:text-zinc-400 disabled:opacity-30 active:scale-95 transition-all"
        >
          <span className="material-symbols-outlined text-2xl">chevron_right</span>
          <span className="text-xs font-medium">Next</span>
        </button>
      </nav>
    </div>
  );
};
