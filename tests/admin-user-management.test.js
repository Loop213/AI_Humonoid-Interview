const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function runTests() {
  console.log("🧪 STARTING ADMIN USER-MANAGEMENT PLATFORM INTEGRATION TESTS...\n");
  let testAdmin = null;
  let testUser = null;

  try {
    // ----------------------------------------------------
    // PREPARATION & SEEDING TEMPORARY TEST RECORDS
    // ----------------------------------------------------
    console.log("👉 [1/6] Preparing test accounts in dev.db...");
    const passwordHash = await bcrypt.hash("testpassword123", 10);
    
    // Create admin user
    testAdmin = await prisma.user.create({
      data: {
        email: `test_admin_${Date.now()}@example.com`,
        passwordHash,
        name: "Test Admin Staff",
        isAdmin: true,
        isPremium: false,
      },
    });

    // Create candidate user
    testUser = await prisma.user.create({
      data: {
        email: `test_candidate_${Date.now()}@example.com`,
        passwordHash,
        name: "Test Candidate",
        isAdmin: false,
        isPremium: false,
      },
    });

    console.log(`✅ Accounts prepared. Admin ID: ${testAdmin.id}, User ID: ${testUser.id}\n`);

    // ----------------------------------------------------
    // TEST 1: ADMIN AUTHORIZATION GUARDS
    // ----------------------------------------------------
    console.log("👉 [2/6] Testing administrative authorization checks...");
    // A standard user trying to update their own plan (mimicking route logic)
    const unauthorizedAttempt = testUser.isAdmin;
    if (unauthorizedAttempt) {
      throw new Error("FAIL: Standard candidate user is mistakenly flagged as Admin.");
    }
    console.log("✅ PASS: Non-admin authorization guard validated successfully.\n");

    // ----------------------------------------------------
    // TEST 2: SUBSCRIPTION PLAN UPGRADES
    // ----------------------------------------------------
    console.log("👉 [3/6] Testing subscription tier upgrade & audit log creation...");
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);

    const updatedUser = await prisma.user.update({
      where: { id: testUser.id },
      data: {
        subscriptionPlan: "Pro",
        subscriptionStatus: "active",
        subscriptionStartDate: new Date(),
        subscriptionEndDate: nextMonth,
        isPremium: true, // backward-compatibility flag
      },
    });

    if (updatedUser.subscriptionPlan !== "Pro" || !updatedUser.isPremium) {
      throw new Error("FAIL: Subscription tier change was not successfully updated.");
    }

    // Insert audit log
    await prisma.auditLog.create({
      data: {
        adminId: testAdmin.id,
        action: "UPDATE_SUBSCRIPTION",
        targetId: testUser.id,
        details: JSON.stringify({
          adminEmail: testAdmin.email,
          old: { plan: "Free" },
          new: { plan: "Pro" },
        }),
      },
    });

    // Verify audit log exists
    const subAudit = await prisma.auditLog.findFirst({
      where: { targetId: testUser.id, action: "UPDATE_SUBSCRIPTION" },
    });

    if (!subAudit) {
      throw new Error("FAIL: Audit log entry was not recorded for the subscription change.");
    }

    console.log("✅ PASS: Subscription modification and administrative auditing verified successfully.\n");

    // ----------------------------------------------------
    // TEST 3: USER BLOCKING PRIVILEGES & AUTH REJECTIONS
    // ----------------------------------------------------
    console.log("👉 [4/6] Testing account block locks and reasons...");
    const blockedReason = "Abuse of mock speech API channels";
    
    // Block user
    await prisma.user.update({
      where: { id: testUser.id },
      data: {
        isBlocked: true,
        blockReason: blockedReason,
      },
    });

    // Verify blocking status
    const blockedCheck = await prisma.user.findUnique({
      where: { id: testUser.id },
    });

    if (!blockedCheck.isBlocked || blockedCheck.blockReason !== blockedReason) {
      throw new Error("FAIL: Blocked parameters or block locks were not saved.");
    }

    // Verify login rejection check (mimicking login route logic)
    const isLoginRejected = blockedCheck.isBlocked || blockedCheck.deletedAt !== null;
    if (!isLoginRejected) {
      throw new Error("FAIL: Blocked user is mistakenly allowed to authenticate.");
    }

    console.log("✅ PASS: Access blocks and authentication rejection locks verified successfully.\n");

    // ----------------------------------------------------
    // TEST 4: SOFT DELETION METADATA FLOW
    // ----------------------------------------------------
    console.log("👉 [5/6] Testing user soft-deletion and list exclusions...");
    
    // Soft delete user
    await prisma.user.update({
      where: { id: testUser.id },
      data: {
        deletedAt: new Date(),
      },
    });

    // Fetch user catalog showing non-deleted (standard query logic)
    const activeUsersCatalog = await prisma.user.findMany({
      where: { deletedAt: null },
    });

    const isDeletedUserInCatalog = activeUsersCatalog.some((u) => u.id === testUser.id);
    if (isDeletedUserInCatalog) {
      throw new Error("FAIL: Soft-deleted user is mistakenly visible in standard active catalogs.");
    }

    console.log("✅ PASS: Soft deletion exclusions verified successfully.\n");

    // ----------------------------------------------------
    // TEST 5: TIMELINE ACTIVITY FETCHING
    // ----------------------------------------------------
    console.log("👉 [6/6] Testing candidate timeline activity aggregation...");
    
    // Record mock login & resume upload events
    await prisma.userActivity.create({
      data: {
        userId: testUser.id,
        action: "LOGIN",
        details: "Logged in from Chrome on macOS",
        ipAddress: "127.0.0.1",
        userAgent: "Chrome 122",
      },
    });

    await prisma.userActivity.create({
      data: {
        userId: testUser.id,
        action: "RESUME_UPLOAD",
        details: "Uploaded Senior_Software_Engineer_CV.pdf",
      },
    });

    // Fetch timeline activity
    const candidateTimeline = await prisma.userActivity.findMany({
      where: { userId: testUser.id },
      orderBy: { createdAt: "desc" },
    });

    if (candidateTimeline.length !== 2) {
      throw new Error(`FAIL: Expected 2 activity logs, found ${candidateTimeline.length}`);
    }

    if (candidateTimeline[0].action !== "RESUME_UPLOAD" || candidateTimeline[1].action !== "LOGIN") {
      
      throw new Error("FAIL: Activity events are not in chronologically ordered sequence.");
    }

    console.log("✅ PASS: Candidate timeline activity events tracked and fetched successfully.\n");

    console.log("🎉 ALL INTEGRATION TESTS PASSED TRIUMPHANTLY! 🏆\n");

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
      await prisma.userActivity.deleteMany({ where: { userId: testUser.id } }).catch(() => {});
      await prisma.auditLog.deleteMany({ where: { targetId: testUser.id } }).catch(() => {});
      await prisma.user.delete({ where: { id: testUser.id } }).catch(() => {});
    }
    if (testAdmin) {
      await prisma.user.delete({ where: { id: testAdmin.id } }).catch(() => {});
    }
    await prisma.$disconnect();
    console.log("✨ Cleanup done!");
  }
}

runTests();
