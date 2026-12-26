'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import FloatingNavbar from '@/components/english/FloatingNavbar';
import EnglishFooter from '@/components/english/EnglishFooter';
import VideoPlayer from '@/components/player/VideoPlayer';
import InstructorAvatar from '@/components/courses/InstructorAvatar';
import CheckoutModal from '@/components/checkout/CheckoutModal';
import { getCourseById } from '@/lib/course-client';
import { getFallbackCourseData } from '@/lib/progress';
import { featuredCourses } from '@/lib/data';
import { applyCourseEdit, loadCourseEdits } from '@/lib/course-edits-client';
import { instructorLabel, takaFromUsd } from '@/lib/utils';
import { coursePoints } from '@/lib/course-overview';
import CourseDiscussionTab from '@/components/course/CourseDiscussionTab';
import CourseReviews from '@/components/course/CourseReviews';
import type { CourseSchema, LessonSchema } from '@/types/course';
import {
  Star,
  Clock,
  BookOpen,
  Users,
  CheckCircle,
  PlayCircle,
  ChevronDown,
  ChevronUp,
  Sparkles,
  ArrowLeft,
  Globe,
  FileCheck,
  Check,
  MessagesSquare,
  Eye,
} from 'lucide-react';

export default function CourseDetailsPage() {
  const params = useParams();
  const courseId = (params?.id as string) || '1';

  const [course, setCourse] = useState<CourseSchema | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'curriculum' | 'discussion' | 'reviews'>('overview');
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [activeVideoUrl, setActiveVideoUrl] = useState<string | undefined>(undefined);
  const [lessonVideos, setLessonVideos] = useState<Record<string, string>>({});
  const [activeLessonTitle, setActiveLessonTitle] = useState<string>('Introduction & Course Orientation');
  const [openModules, setOpenModules] = useState<Record<string, boolean>>({ 'mod-1': true, 'mod-0': true });
  // A signed-in student who already has this course goes straight to the classroom.
  const [enrolled, setEnrolled] = useState(false);
  useEffect(() => {
    fetch('/api/student/enrollments', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setEnrolled(Array.isArray(data?.courseIds) && data.courseIds.map(String).includes(String(courseId))))
      .catch(() => setEnrolled(false));
  }, [courseId]);
  const [mentor, setMentor] = useState<{ id: string; name: string; bio: string; university: string; degree: string } | null>(null);

  useEffect(() => {
    fetch(`/api/instructor/card?courseId=${encodeURIComponent(courseId)}`, { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => setMentor(data.mentor || null))
      .catch(() => setMentor(null));
  }, [courseId]);

  useEffect(() => {
    async function loadCourse() {
      setLoading(true);
      if (!courseId) return;

      try {
        // Wait for the saved course, however slow the server is. Only the built-in
        // courses have a stand-in; any other unknown id shows "Course Not Found".
        const [found, edits] = await Promise.all([getCourseById(courseId), loadCourseEdits()]);
        const builtIn = featuredCourses.some((item) => item.id === courseId || item.slug === courseId);
        const fetched = found?.modules ? found : builtIn ? getFallbackCourseData(courseId) : found;

        setCourse(null);
        if (fetched) {
          const edit = edits[courseId];
          const priced = applyCourseEdit(fetched, edit);
          setCourse(priced);
          setLessonVideos(edit?.videos || {});
          const first = priced.modules?.[0]?.lessons?.[0];
          if (first) {
            setActiveVideoUrl(edit?.videos?.[first.id] || first.videoUrl);
            setActiveLessonTitle(first.title);
          }
        }
      } finally {
        setLoading(false);
      }
    }

    loadCourse();
  }, [courseId]);

  const toggleModule = (modId: string) => {
    setOpenModules((prev) => ({ ...prev, [modId]: !prev[modId] }));
  };

  const handleSelectLesson = (lesson: LessonSchema) => {
    setActiveLessonTitle(lesson.title);
    const saved = lessonVideos[lesson.id] || lesson.videoUrl;
    if (saved) setActiveVideoUrl(saved);
  };

  const handleOpenCheckout = () => {
    setShowCheckoutModal(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#111827] flex items-center justify-center p-4">
        <div className="flex items-center gap-3 bg-white border border-slate-200 px-6 py-4 rounded-2xl shadow-xl">
          <div className="w-5 h-5 border-2 border-[#111827] border-t-transparent rounded-full animate-spin" />
          <span className="font-semibold text-[#111827]">Loading Course Details…</span>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#111827] flex flex-col justify-between">
        <FloatingNavbar />
        <main className="max-w-4xl mx-auto px-4 py-36 text-center space-y-4">
          <h1 className="text-2xl font-bold font-display text-[#111827]">Course Not Found</h1>
          <p className="text-sm text-slate-600">The requested course might have been updated or moved.</p>
          <Link
            href="/courses"
            className="inline-block bg-[#FACC15] text-[#111827] font-bold text-xs px-6 py-3 rounded-xl shadow"
          >
            Explore All Courses
          </Link>
        </main>
        <EnglishFooter />
      </div>
    );
  }

  const modules = course.modules || [];
  let totalLessons = 0;
  modules.forEach((m) => {
    totalLessons += m.lessons?.length || 0;
  });

  const overview = {
    outcomes: coursePoints(course, 'outcomes'),
    prerequisites: coursePoints(course, 'prerequisites'),
    audience: coursePoints(course, 'audience'),
  };
  const hasOverview = overview.outcomes.length + overview.prerequisites.length + overview.audience.length > 0;

  const discount =
    course.originalPrice && course.price
      ? Math.round(((course.originalPrice - course.price) / course.originalPrice) * 100)
      : 0;

  return (
    <div className="min-h-screen bg-slate-50 text-[#111827] flex flex-col justify-between selection:bg-[#FACC15] selection:text-[#111827]">
      <FloatingNavbar />

      {/* ── HERO BANNER HEADER ── */}
      <section className="bg-gradient-to-b from-[#FACC15] via-[#FACC15] to-[#EAB308] pt-28 pb-6 sm:pt-32 sm:pb-12 lg:pt-36 px-4 sm:px-6 lg:px-8 text-[#111827]">
        <div className="max-w-7xl mx-auto space-y-3 sm:space-y-4">
          <div>
            <Link
              href="/courses"
              className="inline-flex min-h-10 items-center gap-2 text-xs font-extrabold text-[#111827]/80 hover:text-[#111827] transition-colors bg-black/5 px-4 py-1.5 rounded-full md:min-h-0 md:px-3"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to All Courses</span>
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <span className="bg-[#111827] text-white text-xs font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
              {course.category || 'Course'}
            </span>
            <span className="bg-white text-[#111827] text-xs font-extrabold px-3 py-1 rounded-full">
              {course.type || 'Live'}
            </span>
            <span className="bg-black/10 text-[#111827] text-xs font-extrabold px-3 py-1 rounded-full flex items-center gap-1">
              <CheckCircle className="w-3.5 h-3.5" /> Certificate of Completion
            </span>
          </div>

          <h1 className="font-display font-extrabold text-2xl sm:text-4xl lg:text-5xl text-[#111827] tracking-tight leading-tight max-w-4xl">
            {course.title}
          </h1>

          <p className="text-[13px] sm:text-base text-[#111827]/90 leading-relaxed max-w-3xl font-medium">
            {course.description}
          </p>

          {((course.reviewCount || 0) > 0 || (course.studentCount || 0) > 0) && (
            <div className="flex flex-wrap items-center gap-6 pt-2 text-xs text-[#111827]/80 font-semibold">
              {(course.reviewCount || 0) > 0 && (
                <div className="flex items-center gap-1.5 text-[#111827] font-bold">
                  <Star className="w-4 h-4 fill-[#111827]" />
                  <span className="text-sm">{course.rating}</span>
                  <span className="text-[#111827]/70 font-normal">({course.reviewCount?.toLocaleString()} reviews)</span>
                </div>
              )}
              {(course.studentCount || 0) > 0 && (
                <div className="flex items-center gap-1.5">
                  <Users className="w-4 h-4" />
                  <span>{course.studentCount?.toLocaleString()} Students Enrolled</span>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ── MAIN 2-COLUMN CONTENT ── */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 w-full flex-1 space-y-5 sm:py-10 sm:space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-8 items-start">
          {/* Left Column (7 Cols): Tabs & Curriculum */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-6">
            {/* Instructor Details Card */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-4 shadow-sm sm:p-6">
              <div className="flex items-center gap-4">
                <InstructorAvatar instructorId={mentor?.id || course.instructorId} name={mentor?.name || course.instructorName} />
                <div>
                  <div className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Instructor</div>
                  <div className="font-display font-bold text-base text-[#111827]">{mentor?.name || instructorLabel(course.instructorName, 'Lead Academic Faculty')}</div>
                  {mentor?.bio ? <p className="mt-1 text-xs leading-relaxed text-slate-600">{mentor.bio}</p> : !mentor && <div className="text-xs text-slate-500">Career Bridge.Studio Faculty</div>}
                </div>
              </div>
              {(mentor?.university || mentor?.degree) && (
                <div className="mt-4 border-t border-slate-100 pt-4">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Education</div>
                  {mentor.degree && <p className="mt-1 text-sm font-semibold text-[#111827]">{mentor.degree}</p>}
                  {mentor.university && <p className="text-sm text-slate-600">{mentor.university}</p>}
                </div>
              )}
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-3.5 sm:p-8 space-y-4 sm:space-y-8 shadow-sm">
              <div className="grid grid-cols-2 gap-1.5 border-b border-slate-100 pb-3 sm:flex sm:flex-wrap sm:items-center sm:gap-2 sm:pb-4">
                {[
                  { key: 'overview', label: 'Overview & Outcomes', icon: BookOpen },
                  { key: 'curriculum', label: `Curriculum (${modules.length} Module${modules.length === 1 ? '' : 's'})`, icon: FileCheck },
                  { key: 'discussion', label: 'Discussion', icon: MessagesSquare },
                  { key: 'reviews', label: 'Reviews', icon: Star },
                ].map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    onClick={() => setActiveTab(key as any)}
                    className={`flex min-h-10 items-center justify-center gap-1.5 px-2 py-2 rounded-2xl text-[11px] font-bold transition-all sm:justify-start sm:whitespace-nowrap sm:rounded-full sm:px-3 sm:py-2.5 sm:text-xs ${
                      activeTab === key
                        ? 'bg-[#FACC15] text-[#111827] shadow-md shadow-[#FACC15]/20'
                        : 'text-slate-600 hover:text-[#111827] bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              {/* TAB 1: OVERVIEW */}
              {activeTab === 'overview' && (
                hasOverview ? (
                <div className="space-y-5 sm:space-y-8">
                  {overview.outcomes.length > 0 && <div className="space-y-4">
                    <h3 className="font-display font-bold text-xl text-[#111827] flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-amber-500" />
                      <span>What You Will Learn</span>
                    </h3>

                    <div className="grid grid-cols-2 gap-2 max-[359px]:grid-cols-1 sm:gap-4">
                      {overview.outcomes.map((item, idx) => (
                        <div
                          key={idx}
                          className="bg-slate-50 border border-slate-200/80 rounded-2xl p-2.5 flex items-start gap-1.5 text-xs sm:p-4 sm:gap-3 sm:text-sm text-slate-700 font-medium"
                        >
                          <CheckCircle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5 sm:h-5 sm:w-5" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>}

                  {/* Prerequisites */}
                  <div className="grid grid-cols-2 gap-2 max-[359px]:grid-cols-1 pt-4 border-t border-slate-100 text-xs sm:gap-6 sm:text-sm">
                    {overview.prerequisites.length > 0 && <div className="space-y-2 bg-slate-50 p-3 rounded-2xl border border-slate-200/80 sm:space-y-3 sm:p-6">
                      <h4 className="font-display font-bold text-[#111827] text-sm sm:text-base">Course Prerequisites</h4>
                      <ul className="space-y-2 text-slate-600 list-disc list-inside">
                        {overview.prerequisites.map((item) => <li key={item}>{item}</li>)}
                      </ul>
                    </div>}

                    {overview.audience.length > 0 && <div className="space-y-2 bg-slate-50 p-3 rounded-2xl border border-slate-200/80 sm:space-y-3 sm:p-6">
                      <h4 className="font-display font-bold text-[#111827] text-sm sm:text-base">Who is This Course For?</h4>
                      <ul className="space-y-2 text-slate-600 list-disc list-inside">
                        {overview.audience.map((item) => <li key={item}>{item}</li>)}
                      </ul>
                    </div>}
                  </div>
                </div>
                ) : (
                  <p className="text-sm text-slate-600 leading-relaxed">{course.description}</p>
                )
              )}

              {/* TAB 2: CURRICULUM */}
              {activeTab === 'curriculum' && (
                <div className="space-y-4">
                  <div className="pb-2">
                    <h3 className="font-display font-bold text-lg text-[#111827]">Curriculum Breakdown</h3>
                    <p className="text-xs text-slate-500">
                      {`${modules.length} Module${modules.length === 1 ? '' : 's'} • ${totalLessons} Lecture${totalLessons === 1 ? '' : 's'}${course.duration ? ` • Total Duration: ${course.duration}` : ''}`}
                    </p>
                  </div>

                  <div className="space-y-3">
                    {modules.map((mod) => {
                      const isOpen = openModules[mod.id] !== false;

                      return (
                        <div
                          key={mod.id}
                          className="bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden shadow-sm"
                        >
                          <button
                            onClick={() => toggleModule(mod.id)}
                            className="w-full p-4 sm:p-5 flex items-center justify-between text-left hover:bg-slate-100 transition-colors gap-4"
                          >
                            <div className="space-y-1">
                              <div className="font-display font-bold text-[#111827] text-sm sm:text-base">
                                {mod.title}
                              </div>
                              <div className="text-xs text-slate-500">
                                {`${mod.lessons?.length || 0} Lectures`}
                              </div>
                            </div>

                            <div className="p-1.5 rounded-lg text-slate-500 bg-white border border-slate-200">
                              {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            </div>
                          </button>

                          {isOpen && (
                            <div className="border-t border-slate-200 bg-white divide-y divide-slate-100">
                              {mod.lessons?.map((les) => (
                                <div
                                  key={les.id}
                                  onClick={() => handleSelectLesson(les)}
                                  className="p-4 flex items-center justify-between gap-4 text-xs sm:text-sm hover:bg-amber-50/50 transition-colors cursor-pointer text-slate-700"
                                >
                                  <div className="flex items-center gap-3">
                                    <PlayCircle className="w-4 h-4 text-amber-500 flex-shrink-0" />
                                    <span className="font-medium text-[#111827]">{les.title}</span>
                                  </div>
                                  {les.duration && <span className="text-xs text-slate-400 font-mono">{les.duration}</span>}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === 'discussion' && <CourseDiscussionTab courseId={courseId} />}
              {activeTab === 'reviews' && <CourseReviews courseId={courseId} />}
            </div>
          </div>

          {/* Right Video Preview & Sticky Enrollment Card (5 Cols) */}
          <div className="order-first lg:order-none lg:col-span-5 bg-white rounded-3xl border border-slate-200/80 p-3.5 sm:p-7 shadow-xl space-y-4 sm:space-y-6 lg:sticky lg:top-28">
            {/* Trailer Video Player */}
            <div className="relative aspect-video rounded-2xl overflow-hidden bg-black border border-slate-200 shadow-inner">
              {/* Uploaded class videos are for enrolled students only, so the public page shows a lock card. */}
              <VideoPlayer
                videoUrl={activeVideoUrl?.startsWith('r2:') ? undefined : activeVideoUrl}
                emptyMessage={activeVideoUrl?.startsWith('r2:') ? 'Enroll to watch this lesson' : undefined}
                poster={course.thumbnail}
                title={activeLessonTitle}
                isEnrolled={true}
              />
            </div>

            {/* Price & CTA */}
            <div className="space-y-4">
              <div className="flex items-baseline justify-between">
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Enrollment Fee</div>
                  {course.price === 0 ? (
                    <span className="font-display font-black text-3xl text-emerald-600">FREE</span>
                  ) : (
                    <div className="flex items-baseline gap-2">
                      <span className="font-display font-black text-3xl text-[#111827]">{takaFromUsd(course.price)}</span>
                      {course.originalPrice && (
                        <span className="text-sm text-slate-400 line-through">{takaFromUsd(course.originalPrice)}</span>
                      )}
                    </div>
                  )}
                </div>

                {discount > 0 && (
                  <span className="bg-rose-50 text-rose-600 border border-rose-200 text-xs font-extrabold px-3 py-1 rounded-full">
                    {`Save ${discount}% Today`}
                  </span>
                )}
              </div>

              <div className="space-y-2">
                {enrolled ? (
                <Link
                  href={`/student/learn/${encodeURIComponent(courseId)}`}
                  className="w-full bg-[#111827] hover:bg-[#1f2937] text-[#FACC15] font-extrabold text-sm py-4 px-6 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg"
                >
                  <PlayCircle className="w-5 h-5 fill-current" />
                  <span>Go to Classroom</span>
                </Link>
                ) : (
                <button
                  onClick={handleOpenCheckout}
                  className="w-full bg-[#FACC15] hover:bg-[#eab308] text-[#111827] font-extrabold text-sm py-4 px-6 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-[#FACC15]/25"
                >
                  <PlayCircle className="w-5 h-5 fill-current" />
                  <span>Enroll Now</span>
                </button>
                )}
                {!enrolled && (
                  <Link
                    href={`/courses/${encodeURIComponent(courseId)}/preview`}
                    className="w-full border-2 border-[#111827] text-[#111827] hover:bg-[#111827] hover:text-white font-extrabold text-sm py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2 transition-colors"
                  >
                    <Eye className="w-5 h-5" />
                    <span>Preview Classroom Environment</span>
                  </Link>
                )}
              </div>

              {/* Perks Checklist */}
              <div className="space-y-2.5 pt-3 border-t border-slate-100 text-xs text-slate-700 font-medium">
                {totalLessons > 0 && <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-amber-500 stroke-[3]" />
                  <span>{totalLessons === 1 ? 'Instant Lifetime Access to 1 Lecture' : `Instant Lifetime Access to All ${totalLessons} Lectures`}</span>
                </div>}
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-amber-500 stroke-[3]" />
                  <span>Downloadable Study Notes & Practice Files</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-amber-500 stroke-[3]" />
                  <span>Career Bridge.Studio Certificate of Completion</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-amber-500 stroke-[3]" />
                  <Link href="/refund" className="hover:underline">7-Day Refund Policy</Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* ── CHECKOUT MODAL ── */}
      {showCheckoutModal && (
        <CheckoutModal
          isOpen={showCheckoutModal}
          onClose={() => setShowCheckoutModal(false)}
          course={course}
        />
      )}

      <EnglishFooter />
    </div>
  );
}
