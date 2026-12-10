import { kvGet, kvListPut, kvListRemove, kvUpdate } from '@/lib/kv-store';
import { defineCollection } from '@/lib/records';

// Live classes attached to a lesson. A student's live-class step is done once an
// admin or mentor marks them as attended.
export type LiveClass = {
  id: string;
  courseId: string; courseTitle: string;
  moduleId: string; moduleTitle: string;
  lessonId: string; lessonTitle: string;
  title: string;
  description: string;
  startsAt: string; // ISO
  durationMinutes: number;
  joinUrl: string;
  recordingUrl: string;
  attendees: string[]; // student ids
  published: boolean;
  createdAt: string;
  updatedAt: string;
};

const KEY = 'live-classes';
const uid = () => `live-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const clean = (value: unknown, max: number) => String(value ?? '').trim().slice(0, max);

/**
 * Joining students are saved one row each, so a whole class joining in the same minute never
 * saves over each other. A class's attendees are its saved `attendees` (set by staff, and
 * everything recorded before rows) plus these rows.
 */
type Attendance = { id: string; liveId: string; studentId: string; courseId: string; at: string };
const attendance = defineCollection<Attendance>({
  name: 'live-attendance', blobKey: 'live-attendance', order: 'oldest-first',
  studentId: (row) => row.studentId, courseId: (row) => row.courseId, ref: (row) => row.liveId,
});
const attendanceId = (liveId: string, studentId: string) => `${liveId}:${studentId}`;

async function savedClasses(): Promise<LiveClass[]> {
  const list = await kvGet<LiveClass[]>(KEY, []);
  return Array.isArray(list) ? list : [];
}

export async function listLiveClasses(): Promise<LiveClass[]> {
  const [list, rows] = await Promise.all([savedClasses(), attendance.list()]);
  const joined = new Map<string, string[]>();
  for (const row of rows) joined.set(row.liveId, [...(joined.get(row.liveId) || []), row.studentId]);
  return list
    .map((item) => (joined.has(item.id) ? { ...item, attendees: Array.from(new Set([...(item.attendees || []), ...joined.get(item.id)!])) } : item))
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

export async function liveClassesForLesson(courseId: string, lessonId: string) {
  return (await listLiveClasses()).filter((item) => item.published && item.courseId === courseId && item.lessonId === lessonId);
}

export async function saveLiveClass(input: Partial<LiveClass>): Promise<LiveClass> {
  if (!input.courseId || !input.moduleId || !input.lessonId) throw new Error('Choose the course, module and lesson for this live class.');
  const title = clean(input.title, 160);
  if (!title) throw new Error('Give the live class a title.');
  const start = new Date(String(input.startsAt || ''));
  if (Number.isNaN(start.getTime())) throw new Error('Choose the date and time of the class.');
  const joinUrl = clean(input.joinUrl, 500);
  if (joinUrl && !/^https:\/\//i.test(joinUrl)) throw new Error('The meeting link must start with https://');
  const recordingUrl = clean(input.recordingUrl, 500);
  const newId = uid();
  return kvListPut<LiveClass>(KEY, input.id, (existing) => {
    const now = new Date().toISOString();
    return {
      id: existing?.id || newId,
      courseId: String(input.courseId), courseTitle: clean(input.courseTitle, 200),
      moduleId: String(input.moduleId), moduleTitle: clean(input.moduleTitle, 200),
      lessonId: String(input.lessonId), lessonTitle: clean(input.lessonTitle, 200),
      title,
      description: clean(input.description, 2000),
      startsAt: start.toISOString(),
      durationMinutes: Math.min(600, Math.max(10, Math.round(Number(input.durationMinutes) || 60))),
      joinUrl,
      recordingUrl: recordingUrl && /^https:\/\//i.test(recordingUrl) ? recordingUrl : '',
      attendees: existing?.attendees || [],
      published: Boolean(input.published),
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
  }, 'end');
}

export async function deleteLiveClass(id: string) {
  await kvListRemove<LiveClass>(KEY, (item) => item.id === id);
  await Promise.all((await attendance.findByRef(id)).map((row) => attendance.remove(row.id)));
}

export async function setAttendance(id: string, studentIds: string[]) {
  const unique = Array.from(new Set(studentIds.map(String)));
  let found = false;
  await kvUpdate<LiveClass[]>(KEY, [], (list) => {
    found = (list || []).some((item) => item.id === id);
    return found ? list.map((item) => (item.id === id ? { ...item, attendees: unique, updatedAt: new Date().toISOString() } : item)) : undefined;
  });
  if (!found) throw new Error('Live class not found.');
  // Rows of students the staff took off the list go too.
  const keep = new Set(unique);
  await Promise.all((await attendance.findByRef(id)).filter((row) => !keep.has(row.studentId)).map((row) => attendance.remove(row.id)));
}

/** A student joins a live class: attendance is recorded the moment they join, within the class schedule. */
export async function recordJoin(id: string, studentId: string, now = Date.now()) {
  const live = (await savedClasses()).find((item) => item.id === id);
  if (!live || !live.published) throw new Error('Live class not found.');
  const start = new Date(live.startsAt).getTime();
  if (now < start - JOIN_EARLY_MS) throw new Error('This class has not opened yet. You can join 15 minutes before it starts.');
  if (now > start + live.durationMinutes * 60000) throw new Error('This class has ended.');
  if (!(live.attendees || []).includes(studentId)) {
    await attendance.update(attendanceId(id, studentId), (row) => row || { id: attendanceId(id, studentId), liveId: id, studentId, courseId: live.courseId, at: new Date(now).toISOString() });
  }
  return live;
}

export const JOIN_EARLY_MS = 15 * 60000;
