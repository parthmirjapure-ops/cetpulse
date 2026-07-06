import { pgTable, serial, text, integer, real, timestamp } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  avatar: text("avatar").notNull(),
  studentType: text("student_type").notNull(),
  targetExamYear: integer("target_exam_year").default(2027).notNull(),
  targetExamDateTime: text("target_exam_date_time").default("2027-05-10T09:00").notNull(),
  targetCollege: text("target_college").notNull(),
  targetPercentile: text("target_percentile").notNull(),
  dailyTargetHours: integer("daily_target_hours").notNull(),
  currentStreak: integer("current_streak").default(0).notNull(),
  totalStudyHours: real("total_study_hours").default(0).notNull(),
  focusScore: integer("focus_score").default(0).notNull(),
  distractionLockHoursTotal: real("distraction_lock_hours_total").default(0).notNull(),
  partnerId: text("partner_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const studyLogs = pgTable("study_logs", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  date: text("date").notNull(),
  subject: text("subject").notNull(),
  chapter: text("chapter").notNull(),
  classGrade: text("class_grade").notNull(),
  topicStatus: text("topic_status").notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
  pyqSolvedCount: integer("pyq_solved_count").default(0).notNull(),
  focusRating: integer("focus_rating").default(5).notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const revisionItems = pgTable("revision_items", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  subject: text("subject").notNull(),
  chapter: text("chapter").notNull(),
  topicName: text("topic_name").notNull(),
  // Flashcard content
  formula: text("formula").default("").notNull(),          // LaTeX or plain formula
  keyPoints: text("key_points").default("").notNull(),      // bullet notes shown on flip
  // Scheduling
  initialStudyDate: text("initial_study_date").notNull(),
  currentIntervalDay: integer("current_interval_day").default(1).notNull(),
  nextRevisionDate: text("next_revision_date").notNull(),
  status: text("status").default("pending").notNull(),      // 'pending' | 'completed' | 'overdue'
  completedIntervals: text("completed_intervals").default("").notNull(),
  // Self-rating after each review
  selfRating: text("self_rating").default("not_rated").notNull(), // 'easy' | 'medium' | 'hard' | 'forgot' | 'not_rated'
  memoryStrength: integer("memory_strength").default(0).notNull(), // 0-100 calculated from interval progress
  reviewCount: integer("review_count").default(0).notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const mockTests = pgTable("mock_tests", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  testName: text("test_name").notNull(),
  testType: text("test_type").notNull(),
  date: text("date").notNull(),
  physicsScore: integer("physics_score").default(0).notNull(),
  chemistryScore: integer("chemistry_score").default(0).notNull(),
  mathsScore: integer("maths_score").default(0).notNull(),
  totalScore: integer("total_score").default(0).notNull(),
  percentile: real("percentile").default(0).notNull(),
  rank: integer("rank").default(0).notNull(),
  timeTakenMinutes: integer("time_taken_minutes").default(180).notNull(),
  weakChapters: text("weak_chapters").default("").notNull(),
  mistakesLog: text("mistakes_log"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const distractionLogs = pgTable("distraction_logs", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  date: text("date").notNull(),
  lockedDurationMinutes: integer("locked_duration_minutes").notNull(),
  appDistractedBy: text("app_distracted_by").notNull(),
  status: text("status").default("completed").notNull(),
  reflection: text("reflection"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const syllabusProgress = pgTable("syllabus_progress", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  subject: text("subject").notNull(),
  chapterName: text("chapter_name").notNull(),
  classGrade: text("class_grade").notNull(),
  weightage: text("weightage").notNull(),
  status: text("status").default("Not Started").notNull(),
  pyqCount: integer("pyq_count").default(0).notNull(),
  confidenceLevel: integer("confidence_level").default(1).notNull(),
});

export const customFlashcards = pgTable("custom_flashcards", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  subject: text("subject").notNull(),
  chapter: text("chapter").notNull(),
  question: text("question").notNull(),
  formula: text("formula").notNull(),
  explanation: text("explanation").notNull(),
  tip: text("tip").default("").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Quick notes / formula bank per chapter (new)
export const chapterNotes = pgTable("chapter_notes", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  subject: text("subject").notNull(),
  chapter: text("chapter").notNull(),
  classGrade: text("class_grade").default("Class 12").notNull(),
  content: text("content").notNull(), // markdown-style notes
  pinned: integer("pinned").default(0).notNull(), // 0 = false, 1 = true
  color: text("color").default("indigo").notNull(), // accent color label
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Daily study planner sessions (new)
export const plannerSessions = pgTable("planner_sessions", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  date: text("date").notNull(),
  subject: text("subject").notNull(),
  chapter: text("chapter").notNull(),
  plannedMinutes: integer("planned_minutes").default(60).notNull(),
  actualMinutes: integer("actual_minutes").default(0).notNull(),
  startTime: text("start_time").default("09:00").notNull(), // HH:MM
  status: text("status").default("planned").notNull(), // 'planned' | 'done' | 'skipped'
  sessionType: text("session_type").default("Study").notNull(), // 'Study' | 'Revision' | 'PYQ Practice' | 'Mock Test'
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
