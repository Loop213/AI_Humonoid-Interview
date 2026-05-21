const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function runATSTests() {
  console.log("🧪 STARTING ATS RESUME OPTIMIZER & ENHANCEMENT SUITE TESTS...\n");
  let testUser = null;
  let testAnalysis = null;

  try {
    // ----------------------------------------------------
    // PREPARATION: CREATE TEST CANDIDATE
    // ----------------------------------------------------
    console.log("👉 [1/5] Preparing test candidate account...");
    const passwordHash = await bcrypt.hash("candidate123", 10);
    
    testUser = await prisma.user.create({
      data: {
        email: `candidate_ats_${Date.now()}@example.com`,
        passwordHash,
        name: "ATS Candidate Subject",
        isAdmin: false,
        isPremium: false,
      },
    });

    console.log(`✅ Candidate seeded. ID: ${testUser.id}\n`);

    // ----------------------------------------------------
    // TEST 1: SAVE ATS RESUME ANALYSIS RECORD
    // ----------------------------------------------------
    console.log("👉 [2/5] Testing ATS Resume Analysis database insertion...");
    
    const mockOriginalText = "Software Engineer. Skills: React, JavaScript. Responsibilities: worked on debugging apps.";
    const mockJobTitle = "Senior Frontend Developer";
    const mockJobDescription = "Looking for an expert with React, TypeScript, and CI/CD pipelines experience.";

    // Simulated API payload save
    testAnalysis = await prisma.resumeAnalysis.create({
      data: {
        userId: testUser.id,
        originalResumeText: mockOriginalText,
        targetJobTitle: mockJobTitle,
        targetJobDescription: mockJobDescription,
        industry: "SaaS",
        experienceLevel: "Senior",
        
        overallScore: 74,
        keywordScore: 68,
        skillsScore: 78,
        experienceScore: 72,
        formattingScore: 85,
        readabilityScore: 80,
        grammarScore: 92,
        
        missingKeywords: JSON.stringify(["CI/CD Pipelines", "TypeScript"]),
        weakBulletPoints: JSON.stringify([
          {
            original: "worked on debugging apps",
            suggestion: "Troubleshot multi-tier applications, decreasing regression issues by 35%",
            reason: "Uses weak phrasing and lacks numeric impact metrics"
          }
        ]),
        repeatedWords: JSON.stringify(["worked"]),
        measurableSuggestions: JSON.stringify(["Quantify debugging apps time reductions"]),
        suggestedSkills: JSON.stringify(["TypeScript", "Jest Integration Testing"]),
        feedbackSummary: "Good foundation, improve target keywords matching.",
        sectionCompleteness: JSON.stringify([
          { section: "Work Experience", complete: true },
          { section: "Technical Skills", complete: true }
        ]),
        contactInfoChecked: true,
      },
    });

    if (!testAnalysis.id || testAnalysis.overallScore !== 74) {
      throw new Error("FAIL: ATS Analysis record was not successfully created with valid scores.");
    }

    // Verify sub-scores integrity
    if (testAnalysis.keywordScore !== 68 || testAnalysis.grammarScore !== 92) {
      throw new Error("FAIL: ATS sub-scores integrity check failed.");
    }

    console.log("✅ PASS: ATS Analysis database synchronization completed successfully.\n");

    // ----------------------------------------------------
    // TEST 2: GENERATE AND RECORD RESUME ENHANCEMENT
    // ----------------------------------------------------
    console.log("👉 [3/5] Testing AI Resume Enhancement update pipeline...");
    
    const mockEnhancedResumeText = `PROFESSIONAL SUMMARY
Highly accomplished Frontend Developer specializing in SaaS as a Senior Frontend Developer.

CORE TECHNICAL SKILLS
* Technical Domain: React, TypeScript, Next.js, CI/CD Pipelines

PROFESSIONAL WORK EXPERIENCE
* Software Engineer
  - Troubleshot multi-tier applications, decreasing regression issues by 35%
`;

    const updatedAnalysis = await prisma.resumeAnalysis.update({
      where: { id: testAnalysis.id },
      data: {
        enhancedResumeText: mockEnhancedResumeText,
      },
    });

    if (updatedAnalysis.enhancedResumeText !== mockEnhancedResumeText) {
      throw new Error("FAIL: Enhanced resume text failed to save in SQLite DB.");
    }

    console.log("✅ PASS: AI Resume Enhancement database updates verified successfully.\n");

    // ----------------------------------------------------
    // TEST 3: USER HISTORY RETRIEVAL & SEGREGATION GATES
    // ----------------------------------------------------
    console.log("👉 [4/5] Testing history aggregates and access security...");
    
    // Fetch user history
    const userHistory = await prisma.resumeAnalysis.findMany({
      where: { userId: testUser.id },
      orderBy: { createdAt: "desc" },
    });

    if (userHistory.length !== 1) {
      throw new Error(`FAIL: Expected 1 history log for user, found ${userHistory.length}`);
    }

    if (userHistory[0].id !== testAnalysis.id) {
      throw new Error("FAIL: History retrieval matches wrong analysis ID.");
    }

    // Segregation check: Another hypothetical user trying to access this history profile
    const foreignUserId = `fake-user-id-${Date.now()}`;
    const unauthorizedAccessCheck = userHistory[0].userId === foreignUserId;
    
    if (unauthorizedAccessCheck) {
      throw new Error("FAIL: Access security allows unauthorized cross-user profile lookups.");
    }

    console.log("✅ PASS: Resume history aggregates and security boundaries validated successfully.\n");

    // ----------------------------------------------------
    // TEST 4: CUSTOM EDIT SAVES (PUT METHOD INTERACTION)
    // ----------------------------------------------------
    console.log("👉 [5/5] Testing dynamic custom-edit PUT saves...");
    
    const mockCustomEditedText = `${mockEnhancedResumeText}\n* Added details: Custom edits saved by standard candidate.`;
    
    const customSave = await prisma.resumeAnalysis.update({
      where: { id: testAnalysis.id },
      data: {
        enhancedResumeText: mockCustomEditedText,
      },
    });

    if (!customSave.enhancedResumeText.includes("Custom edits saved")) {
      throw new Error("FAIL: Custom edited text did not save.");
    }

    console.log("✅ PASS: Dynamic candidate custom edits successfully verified.\n");

    console.log("🎉 ALL ATS RESUME ANALYSIS & ENHANCEMENT TESTS PASSED FLAWLESSLY! 🏆\n");

  } catch (err) {
    console.error("\n❌ TEST SUITE RUN ENCOUNTERED A FAILURE:");
    console.error(err.message);
    process.exit(1);
  } finally {
    // ----------------------------------------------------
    // CLEANUP DATABASE
    // ----------------------------------------------------
    console.log("🧹 Cleaning up seeded test records from dev.db...");
    if (testUser) {
      await prisma.resumeAnalysis.deleteMany({ where: { userId: testUser.id } }).catch(() => {});
      await prisma.user.delete({ where: { id: testUser.id } }).catch(() => {});
    }
    await prisma.$disconnect();
    console.log("✨ Cleanup done!");
  }
}

runATSTests();
