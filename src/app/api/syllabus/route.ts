import { NextResponse } from "next/server";
import { getSyllabusProgressFromStore } from "@/lib/firestore-db";
import { db } from "@/db/index";
import { syllabusProgress } from "@/db/schema";
import { eq, asc } from "drizzle-orm";

const MASTER_SYLLABUS = [
  // Physics Class 12
  { subject: "Physics", chapterName: "Rotational Dynamics", classGrade: "Class 12", weightage: "High" },
  { subject: "Physics", chapterName: "Mechanical Properties of Fluids", classGrade: "Class 12", weightage: "Medium" },
  { subject: "Physics", chapterName: "Kinetic Theory of Gases & Radiation", classGrade: "Class 12", weightage: "High" },
  { subject: "Physics", chapterName: "Thermodynamics", classGrade: "Class 12", weightage: "High" },
  { subject: "Physics", chapterName: "Oscillations", classGrade: "Class 12", weightage: "High" },
  { subject: "Physics", chapterName: "Superposition of Waves & Wave Optics", classGrade: "Class 12", weightage: "High" },
  { subject: "Physics", chapterName: "Electrostatics & Current Electricity", classGrade: "Class 12", weightage: "High" },
  { subject: "Physics", chapterName: "Magnetic Fields due to Electric Current", classGrade: "Class 12", weightage: "Medium" },
  { subject: "Physics", chapterName: "Electromagnetic Induction & AC Circuits", classGrade: "Class 12", weightage: "High" },
  { subject: "Physics", chapterName: "Dual Nature of Radiation & Structure of Atoms", classGrade: "Class 12", weightage: "Medium" },
  { subject: "Physics", chapterName: "Semiconductor Devices", classGrade: "Class 12", weightage: "Low" },
  // Physics Class 11
  { subject: "Physics", chapterName: "Motion in a Plane (Vectors & Projectile)", classGrade: "Class 11", weightage: "Medium" },
  { subject: "Physics", chapterName: "Laws of Motion & Friction", classGrade: "Class 11", weightage: "Medium" },
  { subject: "Physics", chapterName: "Gravitation & Thermal Properties", classGrade: "Class 11", weightage: "Medium" },
  { subject: "Physics", chapterName: "Sound & Optics basics", classGrade: "Class 11", weightage: "Low" },
  // Chemistry Class 12
  { subject: "Chemistry", chapterName: "Solid State & Solutions", classGrade: "Class 12", weightage: "High" },
  { subject: "Chemistry", chapterName: "Ionic Equilibria & Chemical Thermodynamics", classGrade: "Class 12", weightage: "High" },
  { subject: "Chemistry", chapterName: "Electrochemistry & Chemical Kinetics", classGrade: "Class 12", weightage: "High" },
  { subject: "Chemistry", chapterName: "Elements of Groups 16, 17 and 18 & Transition Elements", classGrade: "Class 12", weightage: "High" },
  { subject: "Chemistry", chapterName: "Coordination Compounds", classGrade: "Class 12", weightage: "High" },
  { subject: "Chemistry", chapterName: "Halogen Derivatives & Alcohols, Phenols, Ethers", classGrade: "Class 12", weightage: "High" },
  { subject: "Chemistry", chapterName: "Aldehydes, Ketones, Carboxylic Acids & Amines", classGrade: "Class 12", weightage: "High" },
  { subject: "Chemistry", chapterName: "Biomolecules & Polymer Chemistry", classGrade: "Class 12", weightage: "Medium" },
  // Chemistry Class 11
  { subject: "Chemistry", chapterName: "Some Basic Concepts of Chemistry & Mole Concept", classGrade: "Class 11", weightage: "Medium" },
  { subject: "Chemistry", chapterName: "Structure of Atom & Chemical Bonding", classGrade: "Class 11", weightage: "High" },
  { subject: "Chemistry", chapterName: "Redox Reactions & Basic Organic Chemistry", classGrade: "Class 11", weightage: "Medium" },
  // Mathematics Class 12
  { subject: "Mathematics", chapterName: "Mathematical Logic & Matrices", classGrade: "Class 12", weightage: "High" },
  { subject: "Mathematics", chapterName: "Trigonometric Functions & Inverse Trig", classGrade: "Class 12", weightage: "High" },
  { subject: "Mathematics", chapterName: "Pair of Straight Lines & Vectors", classGrade: "Class 12", weightage: "High" },
  { subject: "Mathematics", chapterName: "Line and Plane in 3D Geometry", classGrade: "Class 12", weightage: "High" },
  { subject: "Mathematics", chapterName: "Linear Programming (LPP)", classGrade: "Class 12", weightage: "Low" },
  { subject: "Mathematics", chapterName: "Differentiation & Applications of Derivatives", classGrade: "Class 12", weightage: "High" },
  { subject: "Mathematics", chapterName: "Indefinite & Definite Integration", classGrade: "Class 12", weightage: "High" },
  { subject: "Mathematics", chapterName: "Application of Definite Integral (Area)", classGrade: "Class 12", weightage: "Medium" },
  { subject: "Mathematics", chapterName: "Differential Equations", classGrade: "Class 12", weightage: "High" },
  { subject: "Mathematics", chapterName: "Probability Distribution & Binomial Distribution", classGrade: "Class 12", weightage: "High" },
  // Mathematics Class 11
  { subject: "Mathematics", chapterName: "Trigonometrical Functions & Straight Line", classGrade: "Class 11", weightage: "Medium" },
  { subject: "Mathematics", chapterName: "Circles & Conic Sections (Parabola/Ellipse/Hyperbola)", classGrade: "Class 11", weightage: "Medium" },
  { subject: "Mathematics", chapterName: "Permutations, Combinations & Probability", classGrade: "Class 11", weightage: "High" },
  { subject: "Mathematics", chapterName: "Limits & Continuity", classGrade: "Class 11", weightage: "Medium" },
];

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId") || "user-dropper-1";
    const subject = searchParams.get("subject");
    const classGrade = searchParams.get("classGrade");

    let progress: any[] = await getSyllabusProgressFromStore(userId);

    // Auto-init if empty for this user
    if (progress.length === 0) {
      const initialRows = MASTER_SYLLABUS.map((item) => ({
        userId,
        subject: item.subject,
        chapterName: item.chapterName,
        classGrade: item.classGrade,
        weightage: item.weightage,
        status: "Not Started",
        pyqCount: 0,
        confidenceLevel: 1,
      }));
      await db.insert(syllabusProgress).values(initialRows);
      progress = await getSyllabusProgressFromStore(userId);
    }

    let filtered = progress;
    if (subject && subject !== "All") {
      filtered = filtered.filter((i) => i.subject === subject);
    }
    if (classGrade && classGrade !== "All") {
      filtered = filtered.filter((i) => i.classGrade === classGrade);
    }

    return NextResponse.json({ success: true, data: filtered });
  } catch (error: any) {
    console.error("Error fetching syllabus progress:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
