import React, { useContext } from 'react';
import { ThemeContext } from '../App';
import { Navbar } from './Navbar';

const courses = [
  {
    id: 1,
    title: "Content Creation Fundamentals",
    description: "Master the basics of creating engaging content that resonates with your audience and attracts brand partnerships.",
    category: "Beginner",
    duration: "4 hours",
    lessons: 12,
    image: "https://ui-avatars.com/api/?name=Content+Creation&background=7e1122&color=F2E5C6&size=400&bold=true&format=svg",
    instructor: "Amara Okafor",
    rating: 4.9
  },
  {
    id: 2,
    title: "Growing Your Social Media Presence",
    description: "Learn proven strategies to grow your following organically on Instagram, TikTok, YouTube and more.",
    category: "Intermediate",
    duration: "6 hours",
    lessons: 18,
    image: "https://ui-avatars.com/api/?name=Social+Media&background=560B18&color=F2E5C6&size=400&bold=true&format=svg",
    instructor: "Kofi Mensah",
    rating: 4.8
  },
  {
    id: 3,
    title: "Negotiating Brand Deals",
    description: "Understand your worth and learn how to negotiate fair compensation with brands for sponsored content.",
    category: "Advanced",
    duration: "3 hours",
    lessons: 8,
    image: "https://ui-avatars.com/api/?name=Brand+Deals&background=8B1E2F&color=F2E5C6&size=400&bold=true&format=svg",
    instructor: "Zainab Aliyu",
    rating: 4.9
  },
  {
    id: 4,
    title: "Video Editing Masterclass",
    description: "Transform your raw footage into polished, professional videos that captivate your audience.",
    category: "Intermediate",
    duration: "8 hours",
    lessons: 24,
    image: "https://ui-avatars.com/api/?name=Video+Editing&background=5C0F1B&color=F2E5C6&size=400&bold=true&format=svg",
    instructor: "David Asante",
    rating: 4.7
  },
  {
    id: 5,
    title: "Building Your Personal Brand",
    description: "Create a memorable personal brand that sets you apart and attracts your ideal audience and partnerships.",
    category: "Beginner",
    duration: "5 hours",
    lessons: 15,
    image: "https://ui-avatars.com/api/?name=Personal+Brand&background=7e1122&color=F2E5C6&size=400&bold=true&format=svg",
    instructor: "Nala Styles",
    rating: 4.8
  },
  {
    id: 6,
    title: "Photography for Creators",
    description: "Learn to take stunning photos with any camera, from smartphone basics to professional techniques.",
    category: "Beginner",
    duration: "4 hours",
    lessons: 10,
    image: "https://ui-avatars.com/api/?name=Photography&background=560B18&color=F2E5C6&size=400&bold=true&format=svg",
    instructor: "Amara Okafor",
    rating: 4.6
  },
  {
    id: 7,
    title: "Understanding Analytics & Metrics",
    description: "Decode your social media analytics to understand what works and optimize your content strategy.",
    category: "Intermediate",
    duration: "3 hours",
    lessons: 9,
    image: "https://ui-avatars.com/api/?name=Analytics&background=8B1E2F&color=F2E5C6&size=400&bold=true&format=svg",
    instructor: "Kofi Mensah",
    rating: 4.7
  },
  {
    id: 8,
    title: "Monetization Strategies",
    description: "Explore multiple income streams beyond brand deals: affiliate marketing, digital products, and more.",
    category: "Advanced",
    duration: "5 hours",
    lessons: 14,
    image: "https://ui-avatars.com/api/?name=Monetization&background=5C0F1B&color=F2E5C6&size=400&bold=true&format=svg",
    instructor: "Zainab Aliyu",
    rating: 4.9
  }
];

const categoryColors: Record<string, string> = {
  'Beginner': 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400',
  'Intermediate': 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400',
  'Advanced': 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400'
};

export const CreatorAcademy: React.FC = () => {
  const { setView, setAuthMode, authUser } = useContext(ThemeContext);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black text-slate-900 dark:text-white">
      <Navbar />
      
      <div className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider mb-6">
              <span className="material-symbols-outlined text-sm">school</span>
              Creator Academy
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black mb-6">
              Level Up Your <span className="bg-gradient-to-r from-burgundy via-sand-gold to-dark-maroon bg-clip-text text-transparent">Creator Skills</span>
            </h1>
            <p className="text-slate-600 dark:text-zinc-400 text-lg max-w-2xl mx-auto leading-relaxed">
              Free courses designed specifically for African content creators. Learn from successful creators and industry experts to grow your influence and income.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3 mb-12">
            <button className="px-5 py-2.5 rounded-full bg-primary text-white text-sm font-bold">All Courses</button>
            <button className="px-5 py-2.5 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 text-sm font-medium hover:bg-slate-200 dark:hover:bg-zinc-700 transition-all">Beginner</button>
            <button className="px-5 py-2.5 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 text-sm font-medium hover:bg-slate-200 dark:hover:bg-zinc-700 transition-all">Intermediate</button>
            <button className="px-5 py-2.5 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 text-sm font-medium hover:bg-slate-200 dark:hover:bg-zinc-700 transition-all">Advanced</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {courses.map((course) => (
              <div 
                key={course.id} 
                className="group bg-white dark:bg-surface-card/50 rounded-2xl overflow-hidden border border-slate-200 dark:border-white/5 hover:border-primary/30 dark:hover:border-primary/30 transition-all hover:shadow-xl hover:shadow-primary/10 hover:-translate-y-1"
              >
                <div className="aspect-[4/3] relative overflow-hidden">
                  <img 
                    src={course.image} 
                    alt={course.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${categoryColors[course.category]}`}>
                      {course.category}
                    </span>
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                </div>
                
                <div className="p-5">
                  <h3 className="font-bold text-lg mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                    {course.title}
                  </h3>
                  <p className="text-slate-500 dark:text-zinc-500 text-sm mb-4 line-clamp-2">
                    {course.description}
                  </p>
                  
                  <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-zinc-500 mb-4">
                    <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-sm">schedule</span>
                      {course.duration}
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-sm">play_lesson</span>
                      {course.lessons} lessons
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-white/5">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary to-dark-maroon flex items-center justify-center text-white text-[10px] font-bold">
                        {course.instructor.split(' ').map(n => n[0]).join('')}
                      </div>
                      <span className="text-xs text-slate-600 dark:text-zinc-400">{course.instructor}</span>
                    </div>
                    <div className="flex items-center gap-1 text-amber-500">
                      <span className="material-symbols-outlined text-sm">star</span>
                      <span className="text-xs font-bold">{course.rating}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-16 text-center">
            <div className="inline-block p-8 md:p-12 rounded-3xl bg-gradient-to-r from-burgundy/10 to-dark-maroon/10 border border-primary/20">
              <span className="material-symbols-outlined text-4xl text-primary mb-4 block">rocket_launch</span>
              <h3 className="text-2xl font-bold mb-3">Ready to Start Learning?</h3>
              <p className="text-slate-600 dark:text-zinc-400 mb-6 max-w-md">
                {authUser 
                  ? "Access all courses for free as part of your Content Africa membership."
                  : "Sign up for free to access all courses and start your creator journey today."}
              </p>
              {authUser ? (
                <button 
                  onClick={() => setView('dashboard')}
                  className="px-8 py-4 bg-gradient-to-r from-burgundy to-dark-maroon text-champagne rounded-full font-bold hover:from-dark-maroon hover:to-deep-wine transition-all"
                >
                  Go to Dashboard
                </button>
              ) : (
                <button 
                  onClick={() => { setAuthMode('signup'); setView('auth'); }}
                  className="px-8 py-4 bg-gradient-to-r from-burgundy to-dark-maroon text-champagne rounded-full font-bold hover:from-dark-maroon hover:to-deep-wine transition-all"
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
