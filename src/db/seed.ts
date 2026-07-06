import { db } from "./index";
import { users, studyLogs, revisionItems, mockTests, distractionLogs, syllabusProgress } from "./schema";
import { eq } from "drizzle-orm";

export async function seedDatabase() {
  const existingUsers = await db.select().from(users);
  if (existingUsers.length > 0) {
    return { message: "Database already seeded", count: existingUsers.length };
  }

  const today = new Date().toISOString().split("T")[0];
  
  // Helper for dates relative to today
  const getRelativeDate = (daysDiff: number) => {
    const d = new Date();
    d.setDate(d.getDate() + daysDiff);
    return d.toISOString().split("T")[0];
  };

  const userAarav = {
    id: "user-dropper-1",
    name: "Aarav Deshmukh (Dropper)",
    email: "aarav.cet2027@gmail.com",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80",
    studentType: "dropper",
    targetExamYear: 2027,
    targetCollege: "COEP Tech Pune - CSE (99.85+ %ile)",
    targetPercentile: "99.85",
    dailyTargetHours: 11,
    currentStreak: 14,
    totalStudyHours: 194.5,
    focusScore: 94,
    distractionLockHoursTotal: 68.5,
  };

  const userAnanya = {
    id: "user-fresher-1",
    name: "Ananya Kulkarni (Fresher)",
    email: "ananya.vjti2027@gmail.com",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=300&q=80",
    studentType: "fresher",
    targetExamYear: 2027,
    targetCollege: "VJTI Mumbai - Info Tech (99.20+ %ile)",
    targetPercentile: "99.20",
    dailyTargetHours: 7,
    currentStreak: 9,
    totalStudyHours: 118.0,
    focusScore: 88,
    distractionLockHoursTotal: 34.0,
  };

  await db.insert(users).values([userAarav, userAnanya]);

  // Seed Study Logs for Aarav
  await db.insert(studyLogs).values([
    {
      userId: "user-dropper-1",
      date: today,
      subject: "Mathematics",
      chapter: "Definite Integration & Area",
      classGrade: "Class 12",
      topicStatus: "PYQ Solved",
      durationMinutes: 150,
      pyqSolvedCount: 45,
      focusRating: 5,
      notes: "Solved 2023 & 2024 CET shift questions. Remember King's property formula shortcuts!",
    },
    {
      userId: "user-dropper-1",
      date: today,
      subject: "Physics",
      chapter: "Rotational Dynamics",
      classGrade: "Class 12",
      topicStatus: "Practice",
      durationMinutes: 120,
      pyqSolvedCount: 30,
      focusRating: 5,
      notes: "Banked road angle derivations & radius of gyration variations for cylinders vs spheres.",
    },
    {
      userId: "user-dropper-1",
      date: getRelativeDate(-1),
      subject: "Chemistry",
      chapter: "Chemical Thermodynamics",
      classGrade: "Class 12",
      topicStatus: "Revision",
      durationMinutes: 90,
      pyqSolvedCount: 25,
      focusRating: 4,
      notes: "Work done in isothermal reversible process formula and entropy sign conventions.",
    },
    {
      userId: "user-dropper-1",
      date: getRelativeDate(-1),
      subject: "Mathematics",
      chapter: "Vectors & Three Dimensional Geometry",
      classGrade: "Class 12",
      topicStatus: "PYQ Solved",
      durationMinutes: 180,
      pyqSolvedCount: 55,
      focusRating: 5,
      notes: "High weightage topic! At least 5-6 questions (10-12 marks) guaranteed in CET.",
    },
    {
      userId: "user-dropper-1",
      date: getRelativeDate(-2),
      subject: "Physics",
      chapter: "Electrostatics",
      classGrade: "Class 12",
      topicStatus: "Learning",
      durationMinutes: 135,
      pyqSolvedCount: 20,
      focusRating: 4,
      notes: "Capacitors in series/parallel with dielectric slabs inserted.",
    },
    {
      userId: "user-dropper-1",
      date: getRelativeDate(-3),
      subject: "Physics",
      chapter: "Motion in a Plane (Vectors & Projectile)",
      classGrade: "Class 11",
      topicStatus: "Revision",
      durationMinutes: 75,
      pyqSolvedCount: 15,
      focusRating: 5,
      notes: "Class 11 syllabus (20% weightage). Quick brush up of range & maximum height ratios.",
    },
    // For Ananya (Fresher)
    {
      userId: "user-fresher-1",
      date: today,
      subject: "Mathematics",
      chapter: "Differentiation & Applications",
      classGrade: "Class 12",
      topicStatus: "Practice",
      durationMinutes: 120,
      pyqSolvedCount: 28,
      focusRating: 4,
      notes: "Parametric differentiation and tangents/normals equations.",
    },
    {
      userId: "user-fresher-1",
      date: getRelativeDate(-1),
      subject: "Chemistry",
      chapter: "Electrochemistry",
      classGrade: "Class 12",
      topicStatus: "Learning",
      durationMinutes: 90,
      pyqSolvedCount: 18,
      focusRating: 5,
      notes: "Nernst equation numericals and Kohlrausch law applications.",
    },
  ]);

  // Seed Spaced Repetition Revision Items (1, 3, 7, 21, 30, 45 Days)
  await db.insert(revisionItems).values([
    // Due TODAY for Aarav
    {
      userId: "user-dropper-1",
      subject: "Physics",
      chapter: "Rotational Dynamics",
      topicName: "Parallel & Perpendicular Axis Theorem Derivations + CET Tricks",
      initialStudyDate: getRelativeDate(-3),
      currentIntervalDay: 3, // Currently on Day 3 step!
      nextRevisionDate: today, // DUE TODAY
      status: "pending",
      completedIntervals: "1",
      notes: "Memorize moments of inertia for hollow cylinder vs solid cone.",
    },
    {
      userId: "user-dropper-1",
      subject: "Mathematics",
      chapter: "Differential Equations",
      topicName: "Linear Differential Equations & Integrating Factor (I.F.)",
      initialStudyDate: getRelativeDate(-7),
      currentIntervalDay: 7,
      nextRevisionDate: today, // DUE TODAY
      status: "pending",
      completedIntervals: "1,3",
      notes: "Check variable separable forms from 2023 MHT-CET papers.",
    },
    {
      userId: "user-dropper-1",
      subject: "Chemistry",
      chapter: "Coordination Compounds",
      topicName: "IUPAC Nomenclature & CFT Crystal Field Splitting Energy",
      initialStudyDate: getRelativeDate(-21),
      currentIntervalDay: 21,
      nextRevisionDate: today, // DUE TODAY
      status: "pending",
      completedIntervals: "1,3,7",
      notes: "High yield! 3 marks expected without lengthy calculations.",
    },
    {
      userId: "user-dropper-1",
      subject: "Physics",
      chapter: "Wave Optics",
      topicName: "Young's Double Slit Experiment (YDSE) Fringe Width Numericals",
      initialStudyDate: getRelativeDate(-30),
      currentIntervalDay: 30,
      nextRevisionDate: getRelativeDate(-1), // OVERDUE by 1 day
      status: "overdue",
      completedIntervals: "1,3,7,21",
      notes: "Refractive index shift effect when glass slab is placed in path.",
    },
    {
      userId: "user-dropper-1",
      subject: "Mathematics",
      chapter: "Matrices & Determinants",
      topicName: "Adjoint Method Inverse & Cramer's Rule Shortcuts",
      initialStudyDate: getRelativeDate(-45),
      currentIntervalDay: 45,
      nextRevisionDate: getRelativeDate(2), // Due in 2 days
      status: "pending",
      completedIntervals: "1,3,7,21,30",
      notes: "Final checkpoint of spaced repetition! Once done, it's permanently embedded.",
    },
    // For Ananya
    {
      userId: "user-fresher-1",
      subject: "Physics",
      chapter: "Current Electricity",
      topicName: "Wheatstone Bridge & Potentiometer Applications",
      initialStudyDate: getRelativeDate(-1),
      currentIntervalDay: 1,
      nextRevisionDate: today, // DUE TODAY
      status: "pending",
      completedIntervals: "",
      notes: "Compare internal resistance formula derivations.",
    },
    {
      userId: "user-fresher-1",
      subject: "Chemistry",
      chapter: "Solutions & Colligative Properties",
      topicName: "Van't Hoff Factor & Osmotic Pressure Numericals",
      initialStudyDate: getRelativeDate(-7),
      currentIntervalDay: 7,
      nextRevisionDate: today, // DUE TODAY
      status: "pending",
      completedIntervals: "1,3",
      notes: "Don't forget degree of dissociation (alpha) formulas.",
    },
  ]);

  // Seed Mock Tests (MHT-CET format: PCM 200 marks total, 0 negative marking)
  await db.insert(mockTests).values([
    {
      userId: "user-dropper-1",
      testName: "Target MHT-CET 2027 Full Length PCM #4 (May Shift Simulator)",
      testType: "Full Length (PCM)",
      date: getRelativeDate(-2),
      physicsScore: 44, // out of 50
      chemistryScore: 46, // out of 50
      mathsScore: 88, // out of 100 (44/50 correct)
      totalScore: 178, // out of 200
      percentile: 99.78,
      rank: 31,
      timeTakenMinutes: 168,
      weakChapters: "Probability Distribution, Ionic Equilibria",
      mistakesLog: "Misread sign in integration by parts question. Calculated cell potential at standard state instead of Nernst equation.",
    },
    {
      userId: "user-dropper-1",
      testName: "Target MHT-CET 2027 Full Length PCM #3",
      testType: "Full Length (PCM)",
      date: getRelativeDate(-9),
      physicsScore: 41,
      chemistryScore: 44,
      mathsScore: 82,
      totalScore: 167,
      percentile: 99.45,
      rank: 88,
      timeTakenMinutes: 175,
      weakChapters: "Electrostatics, Line & Plane in 3D",
      mistakesLog: "Got stuck on tricky 3D geometry shortest distance problem for 7 mins.",
    },
    {
      userId: "user-dropper-1",
      testName: "Marvel Sectional Test: Mathematics (Calculus & Algebra)",
      testType: "Sectional Maths",
      date: getRelativeDate(-14),
      physicsScore: 0,
      chemistryScore: 0,
      mathsScore: 92,
      totalScore: 92,
      percentile: 99.89,
      rank: 12,
      timeTakenMinutes: 85,
      weakChapters: "Definite Integral limits substitution",
      mistakesLog: "Excellent speed! Finished 50 questions in 85 minutes with 92% accuracy.",
    },
    // For Ananya
    {
      userId: "user-fresher-1",
      testName: "Vidyaalankar CET 2027 Full Length Mock #1",
      testType: "Full Length (PCM)",
      date: getRelativeDate(-4),
      physicsScore: 36,
      chemistryScore: 42,
      mathsScore: 74,
      totalScore: 152,
      percentile: 98.65,
      rank: 310,
      timeTakenMinutes: 179,
      weakChapters: "Rotational Dynamics, Organic Reactions (Aldehydes)",
      mistakesLog: "Need to improve speed in Mathematics section. Had to guess last 4 questions.",
    },
  ]);

  // Seed Distraction Logs / Focus Lock
  await db.insert(distractionLogs).values([
    {
      userId: "user-dropper-1",
      date: today,
      lockedDurationMinutes: 180,
      appDistractedBy: "None (Successful Detox)",
      status: "completed",
      reflection: "3 Hours uninterrupted Deep Work on Mathematics PYQs! Phone was locked in drawer.",
    },
    {
      userId: "user-dropper-1",
      date: getRelativeDate(-1),
      lockedDurationMinutes: 120,
      appDistractedBy: "None (Successful Detox)",
      status: "completed",
      reflection: "Completed Rotational Dynamics PYQ set without touching WhatsApp.",
    },
    {
      userId: "user-dropper-1",
      date: getRelativeDate(-3),
      lockedDurationMinutes: 90,
      appDistractedBy: "Instagram",
      status: "failed",
      reflection: "Unlocked early after 50 mins to check Reels. Felt guilty. Increasing discipline tomorrow!",
    },
    {
      userId: "user-fresher-1",
      date: today,
      lockedDurationMinutes: 120,
      appDistractedBy: "None (Successful Detox)",
      status: "completed",
      reflection: "Focused study after college hours.",
    },
  ]);

  // Seed Syllabus Progress (MHT-CET Class 11 & Class 12 PCM)
  const syllabusData = [
    // Physics Class 12 (80% Weightage)
    { userId: "user-dropper-1", subject: "Physics", chapterName: "Rotational Dynamics", classGrade: "Class 12", weightage: "High", status: "PYQ Solved", pyqCount: 55, confidenceLevel: 5 },
    { userId: "user-dropper-1", subject: "Physics", chapterName: "Mechanical Properties of Fluids", classGrade: "Class 12", weightage: "Medium", status: "Theory Done", pyqCount: 20, confidenceLevel: 4 },
    { userId: "user-dropper-1", subject: "Physics", chapterName: "Kinetic Theory of Gases & Radiation", classGrade: "Class 12", weightage: "High", status: "Mastered", pyqCount: 60, confidenceLevel: 5 },
    { userId: "user-dropper-1", subject: "Physics", chapterName: "Thermodynamics", classGrade: "Class 12", weightage: "High", status: "Mastered", pyqCount: 50, confidenceLevel: 5 },
    { userId: "user-dropper-1", subject: "Physics", chapterName: "Oscillations & Wave Optics", classGrade: "Class 12", weightage: "High", status: "PYQ Solved", pyqCount: 45, confidenceLevel: 4 },
    { userId: "user-dropper-1", subject: "Physics", chapterName: "Electrostatics & Current Electricity", classGrade: "Class 12", weightage: "High", status: "PYQ Solved", pyqCount: 40, confidenceLevel: 4 },
    // Physics Class 11 (20% Weightage)
    { userId: "user-dropper-1", subject: "Physics", chapterName: "Motion in a Plane (Vectors)", classGrade: "Class 11", weightage: "Medium", status: "Mastered", pyqCount: 30, confidenceLevel: 5 },
    { userId: "user-dropper-1", subject: "Physics", chapterName: "Laws of Motion & Friction", classGrade: "Class 11", weightage: "Medium", status: "Theory Done", pyqCount: 15, confidenceLevel: 3 },
    // Chemistry Class 12
    { userId: "user-dropper-1", subject: "Chemistry", chapterName: "Solid State & Solutions", classGrade: "Class 12", weightage: "High", status: "Mastered", pyqCount: 65, confidenceLevel: 5 },
    { userId: "user-dropper-1", subject: "Chemistry", chapterName: "Ionic Equilibria & Thermodynamics", classGrade: "Class 12", weightage: "High", status: "PYQ Solved", pyqCount: 48, confidenceLevel: 4 },
    { userId: "user-dropper-1", subject: "Chemistry", chapterName: "Electrochemistry & Chemical Kinetics", classGrade: "Class 12", weightage: "High", status: "PYQ Solved", pyqCount: 52, confidenceLevel: 5 },
    { userId: "user-dropper-1", subject: "Chemistry", chapterName: "Coordination Compounds", classGrade: "Class 12", weightage: "High", status: "Theory Done", pyqCount: 25, confidenceLevel: 4 },
    { userId: "user-dropper-1", subject: "Chemistry", chapterName: "Halogen Derivatives & Alcohols", classGrade: "Class 12", weightage: "High", status: "Mastered", pyqCount: 70, confidenceLevel: 5 },
    // Mathematics Class 12
    { userId: "user-dropper-1", subject: "Mathematics", chapterName: "Mathematical Logic & Matrices", classGrade: "Class 12", weightage: "High", status: "Mastered", pyqCount: 80, confidenceLevel: 5 },
    { userId: "user-dropper-1", subject: "Mathematics", chapterName: "Trigonometric Functions", classGrade: "Class 12", weightage: "High", status: "PYQ Solved", pyqCount: 45, confidenceLevel: 4 },
    { userId: "user-dropper-1", subject: "Mathematics", chapterName: "Pair of Straight Lines & Vectors", classGrade: "Class 12", weightage: "High", status: "Mastered", pyqCount: 90, confidenceLevel: 5 },
    { userId: "user-dropper-1", subject: "Mathematics", chapterName: "Line and Plane in 3D", classGrade: "Class 12", weightage: "High", status: "PYQ Solved", pyqCount: 50, confidenceLevel: 4 },
    { userId: "user-dropper-1", subject: "Mathematics", chapterName: "Differentiation & Integration", classGrade: "Class 12", weightage: "High", status: "PYQ Solved", pyqCount: 110, confidenceLevel: 5 },
    { userId: "user-dropper-1", subject: "Mathematics", chapterName: "Differential Equations & Probability", classGrade: "Class 12", weightage: "High", status: "Theory Done", pyqCount: 35, confidenceLevel: 4 },
  ];

  await db.insert(syllabusProgress).values(syllabusData);

  return { message: "Successfully seeded realistic demo data for MHT-CET 2027!", count: 2 };
}
