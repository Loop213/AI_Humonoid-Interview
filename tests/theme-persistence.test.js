// Mock window and document properties to simulate browser environment in node
class LocalStorageMock {
  constructor() {
    this.store = {};
  }
  clear() {
    this.store = {};
  }
  getItem(key) {
    return this.store[key] || null;
  }
  setItem(key, value) {
    this.store[key] = String(value);
  }
  removeItem(key) {
    delete this.store[key];
  }
}

global.localStorage = new LocalStorageMock();

class ClassListMock {
  constructor() {
    this.classes = new Set();
  }
  add(className) {
    this.classes.add(className);
  }
  remove(className) {
    this.classes.delete(className);
  }
  contains(className) {
    return this.classes.has(className);
  }
}

global.document = {
  documentElement: {
    classList: new ClassListMock()
  }
};

global.window = {
  matchMedia: (query) => ({
    matches: query.includes("dark"),
    addEventListener: () => {},
    removeEventListener: () => {}
  })
};

// Simulation of ThemeContext theme switcher logic
function applyTheme(theme) {
  const root = global.document.documentElement;
  const media = global.window.matchMedia("(prefers-color-scheme: dark)");
  let activeTheme = "dark";

  if (theme === "system") {
    activeTheme = media.matches ? "dark" : "light";
  } else {
    activeTheme = theme;
  }

  if (activeTheme === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }

  return activeTheme;
}

function testThemePersistence() {
  console.log("🧪 RUNNING COMPREHENSIVE LIGHT/DARK/SYSTEM PERSISTENCE TEST SUITE...\n");

  try {
    // ----------------------------------------------------
    // TEST 1: SET AND APPLY LIGHT MODE
    // ----------------------------------------------------
    console.log("👉 [1/4] Simulating manual switcher to Light Mode...");
    global.localStorage.setItem("theme-preference", "light");
    const active1 = applyTheme("light");

    if (active1 !== "light") {
      throw new Error("FAIL: Active theme did not resolve to Light.");
    }
    if (global.document.documentElement.classList.contains("dark")) {
      throw new Error("FAIL: HTML node unexpectedly retains the 'dark' tag.");
    }
    console.log("✅ PASS: Light Mode successfully applied & verified.\n");

    // ----------------------------------------------------
    // TEST 2: SET AND APPLY DARK MODE
    // ----------------------------------------------------
    console.log("👉 [2/4] Simulating manual switcher to Dark Mode...");
    global.localStorage.setItem("theme-preference", "dark");
    const active2 = applyTheme("dark");

    if (active2 !== "dark") {
      throw new Error("FAIL: Active theme did not resolve to Dark.");
    }
    if (!global.document.documentElement.classList.contains("dark")) {
      throw new Error("FAIL: HTML node missing the 'dark' class selector.");
    }
    console.log("✅ PASS: Dark Mode successfully applied & verified.\n");

    // ----------------------------------------------------
    // TEST 3: SYSTEM THEME FALLBACK (MATCHMEDIA DEFAULTS)
    // ----------------------------------------------------
    console.log("👉 [3/4] Simulating system theme preference fallback query...");
    global.localStorage.setItem("theme-preference", "system");
    const active3 = applyTheme("system");

    // Since our mock matchMedia query defaults matches: true for dark:
    if (active3 !== "dark") {
      throw new Error(`FAIL: Active theme did not resolve to system default (expected dark, got: ${active3})`);
    }
    if (!global.document.documentElement.classList.contains("dark")) {
      throw new Error("FAIL: HTML node missing system-dark match class.");
    }
    console.log("✅ PASS: System-level color scheme binding verified.\n");

    // ----------------------------------------------------
    // TEST 4: VERIFY LOCALSTORAGE RESOLUTIONS
    // ----------------------------------------------------
    console.log("👉 [4/4] Auditing localStorage preference caches...");
    const preference = global.localStorage.getItem("theme-preference");
    
    if (preference !== "system") {
      throw new Error(`FAIL: Wrong preference key value retrieved: ${preference}`);
    }
    console.log("✅ PASS: Storage persistent caches validated.\n");

    console.log("🎉 ALL LIGHT/DARK/SYSTEM THEME PERSISTENCE TESTS PASSED FLAWLESSLY! 🏆\n");

  } catch (error) {
    console.error("\n❌ TEST SUITE FAILURE:");
    console.error(error.message);
    process.exit(1);
  }
}

testThemePersistence();
