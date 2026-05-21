import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { jwtVerify } from "jose";

const prisma = new PrismaClient();
const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "interview-copilot-secret-key-2026"
);

// Helper to authenticate user from token cookie
async function getAuthUser(req: Request) {
  try {
    const cookies = req.headers.get("cookie") || "";
    const tokenMatch = cookies.match(/token=([^;]+)/);
    if (!tokenMatch) return null;

    const token = tokenMatch[1];
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as { id: string; email: string };
  } catch (err) {
    return null;
  }
}

// Helper to calculate profile completion score and suggestions
export function calculateProfileScore(profile: any) {
  let score = 0;
  const missing: string[] = [];
  const suggestions: string[] = [];

  // 1. Basic Info (30% max, 5% each)
  const basicFields = [
    { key: "fullName", name: "Full Name", sugg: "Add your full name for professional branding" },
    { key: "phone", name: "Phone Number", sugg: "Add your phone number for contact requests" },
    { key: "location", name: "Location", sugg: "Specify your city or remote preference location" },
    { key: "linkedinUrl", name: "LinkedIn URL", sugg: "Link your LinkedIn profile for recruiter references" },
    { key: "githubUrl", name: "GitHub/Portfolio URL", sugg: "Showcase your code repositories with GitHub or portfolio links" }
  ];

  let basicCount = 0;
  basicFields.forEach(f => {
    if (profile[f.key] && profile[f.key].trim() !== "") {
      basicCount++;
    } else {
      missing.push(f.name);
      suggestions.push(f.sugg);
    }
  });
  score += basicCount * 6; // Up to 30%

  // 2. Career Details (20% max, ~3% each)
  const careerFields = [
    { key: "targetJobTitle", name: "Target Job Title", sugg: "Define your Target Job Title to customize AI coaching" },
    { key: "currentJobTitle", name: "Current Job Title", sugg: "Specify your current title to highlight experience gaps" },
    { key: "experienceLevel", name: "Experience Level", sugg: "Set your experience level (Entry, Mid, Senior)" },
    { key: "yearsOfExperience", name: "Years of Experience", sugg: "Add total years of experience to qualify role suggestions" },
    { key: "industry", name: "Industry/Domain", sugg: "Add target industry (e.g. SaaS, Fintech)" },
    { key: "preferredJobType", name: "Preferred Job Type", sugg: "Specify job type preferences (Full-time, remote)" }
  ];

  let careerCount = 0;
  careerFields.forEach(f => {
    if (profile[f.key] !== undefined && profile[f.key] !== null && String(profile[f.key]).trim() !== "") {
      careerCount++;
    } else {
      missing.push(f.name);
      suggestions.push(f.sugg);
    }
  });
  score += Math.min(20, careerCount * 3.5); // Up to 20%

  // 3. Skills and Expertise (15% max, 5% each list)
  const skillsLists = [
    { key: "technicalSkills", name: "Technical Skills", sugg: "Add technical skills to populate ATS match checklists" },
    { key: "softSkills", name: "Soft Skills", sugg: "Include core soft skills for behavioral question generation" },
    { key: "toolsTechnologies", name: "Tools & Technologies", sugg: "Specify core tools and libraries you use" }
  ];

  skillsLists.forEach(l => {
    try {
      const parsed = l.key && profile[l.key] ? JSON.parse(profile[l.key]) : [];
      if (Array.isArray(parsed) && parsed.length > 0) {
        score += 5;
      } else {
        missing.push(l.name);
        suggestions.push(l.sugg);
      }
    } catch (e) {
      missing.push(l.name);
      suggestions.push(l.sugg);
    }
  });

  // 4. Complex collections (Education 15%, Experience 10%, Projects 10%)
  // Education
  try {
    const edu = profile.education ? JSON.parse(profile.education) : [];
    if (Array.isArray(edu) && edu.length > 0) {
      score += 15;
    } else {
      missing.push("Education History");
      suggestions.push("Add at least one college degree or certification track");
    }
  } catch (e) {
    missing.push("Education History");
  }

  // Work Experience
  try {
    const exp = profile.workExperience ? JSON.parse(profile.workExperience) : [];
    if (Array.isArray(exp) && exp.length > 0) {
      score += 10;
    } else {
      missing.push("Work Experience");
      suggestions.push("Add at least one professional work experience record");
    }
  } catch (e) {
    missing.push("Work Experience");
  }

  // Projects
  try {
    const projs = profile.projects ? JSON.parse(profile.projects) : [];
    if (Array.isArray(projs) && projs.length > 0) {
      score += 10;
    } else {
      missing.push("Project Portfolio");
      suggestions.push("Describe a technical project with tech stack to align CV keywords");
    }
  } catch (e) {
    missing.push("Project Portfolio");
  }

  // Cap score to 100
  return {
    score: Math.min(100, Math.round(score)),
    missing,
    suggestions
  };
}

// GET profile
export async function GET(req: Request) {
  const auth = await getAuthUser(req);
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
  }

  try {
    let profile = await prisma.userProfile.findUnique({
      where: { userId: auth.id }
    });

    // Auto initialize if missing
    if (!profile) {
      profile = await prisma.userProfile.create({
        data: {
          userId: auth.id,
          email: auth.email,
          fullName: "",
          technicalSkills: JSON.stringify([]),
          softSkills: JSON.stringify([]),
          toolsTechnologies: JSON.stringify([]),
          certifications: JSON.stringify([]),
          languages: JSON.stringify([]),
          education: JSON.stringify([]),
          workExperience: JSON.stringify([]),
          projects: JSON.stringify([]),
          targetCompanies: JSON.stringify([]),
          targetRoles: JSON.stringify([]),
          prepFocusAreas: JSON.stringify([])
        }
      });
    }

    const details = calculateProfileScore(profile);

    return NextResponse.json({
      success: true,
      profile,
      completion: details
    });

  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST/PUT save profile details
export async function POST(req: Request) {
  const auth = await getAuthUser(req);
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
  }

  try {
    const body = await req.json();
    
    // Form URL validations
    const urlRegex = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([\/\w .-]*)*\/?$/i;
    if (body.linkedinUrl && body.linkedinUrl.trim() !== "" && !urlRegex.test(body.linkedinUrl)) {
      return NextResponse.json({ error: "Invalid LinkedIn URL format." }, { status: 400 });
    }
    if (body.githubUrl && body.githubUrl.trim() !== "" && !urlRegex.test(body.githubUrl)) {
      return NextResponse.json({ error: "Invalid GitHub/Portfolio URL format." }, { status: 400 });
    }

    // Sanitize locations, integers
    const years = body.yearsOfExperience ? parseInt(String(body.yearsOfExperience), 10) : null;

    const updated = await prisma.userProfile.upsert({
      where: { userId: auth.id },
      create: {
        userId: auth.id,
        fullName: body.fullName || "",
        email: body.email || auth.email,
        phone: body.phone || "",
        location: body.location || "",
        linkedinUrl: body.linkedinUrl || "",
        githubUrl: body.githubUrl || "",
        
        targetJobTitle: body.targetJobTitle || "",
        currentJobTitle: body.currentJobTitle || "",
        experienceLevel: body.experienceLevel || "Mid",
        yearsOfExperience: isNaN(years as number) ? null : years,
        industry: body.industry || "",
        preferredJobType: body.preferredJobType || "full-time",
        preferredLocations: body.preferredLocations || "",
        expectedSalary: body.expectedSalary || "",
        
        technicalSkills: Array.isArray(body.technicalSkills) ? JSON.stringify(body.technicalSkills) : (body.technicalSkills || "[]"),
        softSkills: Array.isArray(body.softSkills) ? JSON.stringify(body.softSkills) : (body.softSkills || "[]"),
        toolsTechnologies: Array.isArray(body.toolsTechnologies) ? JSON.stringify(body.toolsTechnologies) : (body.toolsTechnologies || "[]"),
        certifications: Array.isArray(body.certifications) ? JSON.stringify(body.certifications) : (body.certifications || "[]"),
        languages: Array.isArray(body.languages) ? JSON.stringify(body.languages) : (body.languages || "[]"),
        
        education: Array.isArray(body.education) ? JSON.stringify(body.education) : (body.education || "[]"),
        workExperience: Array.isArray(body.workExperience) ? JSON.stringify(body.workExperience) : (body.workExperience || "[]"),
        projects: Array.isArray(body.projects) ? JSON.stringify(body.projects) : (body.projects || "[]"),
        
        targetCompanies: Array.isArray(body.targetCompanies) ? JSON.stringify(body.targetCompanies) : (body.targetCompanies || "[]"),
        targetRoles: Array.isArray(body.targetRoles) ? JSON.stringify(body.targetRoles) : (body.targetRoles || "[]"),
        shortTermGoal: body.shortTermGoal || "",
        longTermGoal: body.longTermGoal || "",
        prepFocusAreas: Array.isArray(body.prepFocusAreas) ? JSON.stringify(body.prepFocusAreas) : (body.prepFocusAreas || "[]")
      },
      update: {
        fullName: body.fullName,
        email: body.email,
        phone: body.phone,
        location: body.location,
        linkedinUrl: body.linkedinUrl,
        githubUrl: body.githubUrl,
        
        targetJobTitle: body.targetJobTitle,
        currentJobTitle: body.currentJobTitle,
        experienceLevel: body.experienceLevel,
        yearsOfExperience: isNaN(years as number) ? null : years,
        industry: body.industry,
        preferredJobType: body.preferredJobType,
        preferredLocations: body.preferredLocations,
        expectedSalary: body.expectedSalary,
        
        technicalSkills: Array.isArray(body.technicalSkills) ? JSON.stringify(body.technicalSkills) : body.technicalSkills,
        softSkills: Array.isArray(body.softSkills) ? JSON.stringify(body.softSkills) : body.softSkills,
        toolsTechnologies: Array.isArray(body.toolsTechnologies) ? JSON.stringify(body.toolsTechnologies) : body.toolsTechnologies,
        certifications: Array.isArray(body.certifications) ? JSON.stringify(body.certifications) : body.certifications,
        languages: Array.isArray(body.languages) ? JSON.stringify(body.languages) : body.languages,
        
        education: Array.isArray(body.education) ? JSON.stringify(body.education) : body.education,
        workExperience: Array.isArray(body.workExperience) ? JSON.stringify(body.workExperience) : body.workExperience,
        projects: Array.isArray(body.projects) ? JSON.stringify(body.projects) : body.projects,
        
        targetCompanies: Array.isArray(body.targetCompanies) ? JSON.stringify(body.targetCompanies) : body.targetCompanies,
        targetRoles: Array.isArray(body.targetRoles) ? JSON.stringify(body.targetRoles) : body.targetRoles,
        shortTermGoal: body.shortTermGoal,
        longTermGoal: body.longTermGoal,
        prepFocusAreas: Array.isArray(body.prepFocusAreas) ? JSON.stringify(body.prepFocusAreas) : body.prepFocusAreas
      }
    });

    const completion = calculateProfileScore(updated);

    return NextResponse.json({
      success: true,
      profile: updated,
      completion
    });

  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
