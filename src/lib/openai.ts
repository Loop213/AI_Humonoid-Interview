import OpenAI from "openai";

const apiKey = process.env.OPENAI_API_KEY;

// Create OpenAI instance if API key is present
const openai = apiKey ? new OpenAI({ apiKey }) : null;

if (!openai) {
  console.warn("⚠️ OPENAI_API_KEY is not defined. The app will run in MOCK AI MODE.");
}

export async function parseResumeWithAI(resumeText: string): Promise<any> {
  const prompt = `You are an expert ATS (Applicant Tracking System) and professional CV recruiter.
Analyze the following resume text and extract the structured information in JSON format.
The JSON must have the following keys:
- skills: array of strings (e.g. ["TypeScript", "Next.js", "Docker"])
- experience: array of objects, each with { title: string, company: string, period: string, description: string }
- projects: array of objects, each with { title: string, description: string, technologies: string[] }
- education: array of objects, each with { degree: string, school: string, year: string }
- rolePreferences: array of strings of potential job titles this candidate is qualified for
- careerLevel: string, one of "Junior", "Mid", "Senior", "Lead", "Executive"

Here is the resume text:
"""
${resumeText}
"""

Return ONLY a valid raw JSON object. Do not include markdown code block formatting (like \`\`\`json). Just the raw JSON content.`;

  if (openai) {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const resultText = response.choices[0]?.message?.content || "{}";
      return JSON.parse(resultText);
    } catch (error) {
      console.error("OpenAI parseResumeWithAI error, using fallback mock:", error);
    }
  }

  // Fallback / Mock parser
  console.log("Parsing resume in MOCK AI MODE");
  await new Promise((resolve) => setTimeout(resolve, 1500)); // Simulate AI delay

  // Try to find some skills in the text
  const skillsList = ["React", "Next.js", "TypeScript", "Node.js", "SQL", "Git", "Docker", "Tailwind CSS", "Python", "AWS"];
  const detectedSkills = skillsList.filter((skill) =>
    new RegExp(`\\b${skill}\\b`, "i").test(resumeText)
  );

  return {
    skills: detectedSkills.length > 0 ? detectedSkills : ["React", "TypeScript", "Next.js", "Node.js"],
    experience: [
      {
        title: "Software Engineer",
        company: "InnovateTech Corp",
        period: "2023 - Present",
        description: "Developed and maintained full-stack web applications. Optimized UI performance and led database migration.",
      },
      {
        title: "Junior Developer",
        company: "StartupLab",
        period: "2021 - 2023",
        description: "Implemented front-end interfaces using React and styled components. Collaborated closely with product teams.",
      },
    ],
    projects: [
      {
        title: "E-Commerce Dashboard",
        description: "A fast, modern control panel for e-commerce vendors with real-time sales reporting and inventory alerts.",
        technologies: ["Next.js", "Tailwind CSS", "Prisma"],
      },
    ],
    education: [
      {
        degree: "Bachelor of Science in Computer Science",
        school: "Tech University",
        year: "2021",
      },
    ],
    rolePreferences: ["Frontend Engineer", "Full Stack Developer", "Software Engineer"],
    careerLevel: detectedSkills.length > 5 ? "Mid" : "Junior",
  };
}

export async function generateInterviewQuestionsWithAI(
  skills: string[],
  rolePreference: string,
  careerLevel: string,
  resumeSummaryText: string,
  profileContext?: any
): Promise<Array<{ category: string; questionText: string }>> {
  const prompt = `You are a professional technical interviewer.
Generate a list of 6 interview questions based on the candidate's profile.
Generate exactly 1 question per category. The categories MUST be:
1. "HR questions" (e.g. behavioral, cultural fit, about goals)
2. "Technical questions" (e.g. coding principles, frameworks)
3. "Project-based questions" (asking about a project on their resume or architectural choices)
4. "Role-specific questions" (specific to the role they want: ${rolePreference})
5. "Behavioral questions" (STAR method questions, resolving conflicts, leading projects)
6. "Resume gap or weakness questions" (identifying weaknesses, skill gaps, or resume discrepancies based on their resume)

Profile information:
- Role preference: ${rolePreference}
- Career level: ${careerLevel}
- Key skills: ${skills.join(", ")}
- Resume outline: ${resumeSummaryText.substring(0, 1500)}

${profileContext ? `Additional User Professional Profile Context:
${JSON.stringify(profileContext)}
Use this profile context to:
- Formulate behavioral and HR questions directly matching their stated target companies, projects, work experience, and short-term goals.
- Ask questions that specifically test the technologies in their stated project tech stacks.
- Highlight how their preparation focus areas align with this role.` : ""}

Return a valid JSON array of objects. Each object must have:
- category: string (matching one of the 6 categories exactly)
- questionText: string

Return ONLY the raw JSON array. Do not include markdown code block formatting (like \`\`\`json). Just the raw JSON.`;

  if (openai) {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const resultText = response.choices[0]?.message?.content || "[]";
      // Sometimes it wraps the array inside a key "questions"
      const parsed = JSON.parse(resultText);
      if (Array.isArray(parsed)) return parsed;
      if (parsed.questions && Array.isArray(parsed.questions)) return parsed.questions;
    } catch (error) {
      console.error("OpenAI generateQuestions error, using fallback mock:", error);
    }
  }

  // Fallback / Mock question generator
  console.log("Generating interview questions in MOCK AI MODE");
  await new Promise((resolve) => setTimeout(resolve, 1000));

  return [
    {
      category: "HR questions",
      questionText: `Tell me about yourself. Why are you interested in a ${rolePreference} role, and what are your long-term career goals?`,
    },
    {
      category: "Technical questions",
      questionText: `Explain how React's virtual DOM works, and what benefits Next.js App Router provides over standard SPA routing.`,
    },
    {
      category: "Project-based questions",
      questionText: `In your e-commerce project, how did you handle state management, and what was the main technical challenge you solved?`,
    },
    {
      category: "Role-specific questions",
      questionText: `As a ${careerLevel} ${rolePreference}, how do you approach web accessibility, security, and responsive design?`,
    },
    {
      category: "Behavioral questions",
      questionText: `Describe a situation where you had a disagreement with a team member about a technical decision. How did you resolve it?`,
    },
    {
      category: "Resume gap or weakness questions",
      questionText: `I notice you listed ${skills[0]} but not cloud technologies like AWS or GCP. How do you plan to scale applications without native cloud experience?`,
    },
  ];
}

export async function analyzeAnswerWithAI(
  questionText: string,
  category: string,
  answerText: string
): Promise<any> {
  const prompt = `You are a professional technical interviewer and communications coach.
Evaluate the candidate's answer to the following interview question.

Question: "${questionText}" (Category: ${category})
Candidate's Answer: "${answerText}"

Provide a detailed evaluation in JSON format containing:
- score: a float between 1.0 and 10.0
- strengths: list of strings (what the candidate did well)
- weaknesses: list of strings (what details or concepts were lacking or could be improved)
- improvedAnswer: string (a professional, well-structured, realistic exemplary answer to this question tailored for their profile)
- communicationFeedback: string (feedback on tone, structure, articulation, and clarity)
- confidenceLevel: string (e.g. "High", "Medium", "Low" based on the answer's assertiveness and completeness)
- missingKeywords: list of strings (important technical concepts, keywords, or buzzwords that would strengthen this response)

Return ONLY the raw JSON object. Do not include markdown code block formatting (like \`\`\`json). Just the raw JSON.`;

  if (openai) {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const resultText = response.choices[0]?.message?.content || "{}";
      return JSON.parse(resultText);
    } catch (error) {
      console.error("OpenAI analyzeAnswer error, using fallback mock:", error);
    }
  }

  // Fallback / Mock answer analyzer
  console.log("Analyzing answer in MOCK AI MODE");
  await new Promise((resolve) => setTimeout(resolve, 1000));

  const words = answerText.split(/\s+/).length;
  const score = words < 10 ? 3.5 : words < 30 ? 6.5 : words < 80 ? 8.2 : 9.5;

  return {
    score,
    strengths: words >= 10 ? ["Addresses the main question directly", "Uses some relevant terminology"] : ["Shows willingness to try"],
    weaknesses: words < 50 ? ["Too brief, lacks deep details or concrete projects", "Could use standard framework terms"] : ["Lacks mention of performance metrics or optimization"],
    improvedAnswer: `Indeed, when addressing "${questionText.split(".")[0]}", a structured response using the STAR method works best. For example: "In my previous project, we encountered this exact scenario. I took the initiative to research the underlying architecture, chose a solution based on React hooks and Next.js APIs, implemented it, and improved performance by 35%..."`,
    communicationFeedback: words < 30 ? "Response is too short. Try to formulate full sentences and elaborate on your personal experience." : "Clear communication. Adding specific metrics will elevate your answer.",
    confidenceLevel: words < 30 ? "Low" : "High",
    missingKeywords: ["STAR Method", "Performance optimization", "Scalability", "Best practices"],
  };
}

export async function generatePerformanceReportWithAI(
  resumeParsedData: any,
  questionsAndAnswers: Array<{ question: string; category: string; answer: string; score: number; feedback: any }>
): Promise<any> {
  const prompt = `You are a chief talent officer and technical recruiter.
Create a comprehensive performance report for the candidate based on their resume and their mock interview answers.

Interview context:
Resume summary: ${JSON.stringify(resumeParsedData)}
Interview history: ${JSON.stringify(questionsAndAnswers)}

Generate a detailed report in JSON format containing:
- overallScore: float (average score out of 10)
- categoryScores: object mapping categories (HR, Technical, Project-based, etc.) to floats (out of 10)
- skillGaps: list of strings (technologies or concepts the user struggled with or lacks)
- strengths: list of strings (candidate's key strengths demonstrated in the resume/interview)
- areasToImprove: list of strings (specific recommendations)
- learningTopics: list of objects, each with { topic: string, description: string, resourceUrl: string (mock or helpful resource like MDN) }
- hiringReadiness: string (e.g. "Highly Competitive", "Job Ready", "Needs Improvement", "Entry Level")

Return ONLY the raw JSON object. Do not include markdown code block formatting (like \`\`\`json). Just the raw JSON.`;

  if (openai) {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const resultText = response.choices[0]?.message?.content || "{}";
      return JSON.parse(resultText);
    } catch (error) {
      console.error("OpenAI generatePerformanceReport error, using fallback mock:", error);
    }
  }

  // Fallback / Mock performance report
  console.log("Generating performance report in MOCK AI MODE");
  await new Promise((resolve) => setTimeout(resolve, 1500));

  const averageScore = parseFloat(
    (questionsAndAnswers.reduce((acc, q) => acc + q.score, 0) / (questionsAndAnswers.length || 1)).toFixed(1)
  );

  return {
    overallScore: averageScore || 7.5,
    categoryScores: {
      "HR questions": 8.0,
      "Technical questions": 7.2,
      "Project-based questions": 7.5,
      "Role-specific questions": 7.8,
      "Behavioral questions": 8.2,
      "Resume gap or weakness questions": 6.8,
    },
    skillGaps: ["Cloud Architecture (AWS/GCP)", "System Design at scale", "Automated Testing (Jest/Playwright)"],
    strengths: ["Strong modern JavaScript/React capabilities", "Excellent verbal articulation in behavioral scenarios", "Hands-on experience with Next.js & TypeScript"],
    areasToImprove: ["Elaborate on production metrics and quantifiable impact in project answers", "Study distributed systems concepts", "Familiarize yourself with automated testing pipelines"],
    learningTopics: [
      {
        topic: "Next.js App Router Architecture",
        description: "Deep dive into server components, static site generation, and middleware optimizations.",
        resourceUrl: "https://nextjs.org/docs",
      },
      {
        topic: "AWS Solutions Architect fundamentals",
        description: "Understand EC2, S3, RDS, Lambda and serverless deployments.",
        resourceUrl: "https://aws.amazon.com/training/",
      },
    ],
    hiringReadiness: averageScore >= 8.5 ? "Highly Competitive" : averageScore >= 7.0 ? "Job Ready" : "Needs Improvement",
  };
}

export async function suggestResumeImprovementsWithAI(resumeText: string): Promise<any> {
  const prompt = `You are a professional ATS resume optimizer.
Analyze this candidate's resume and generate actionable, detailed, premium suggestions to upgrade their resume to get hired at top tech companies.

Resume Text:
"""
${resumeText}
"""

Return a JSON object containing:
- summaryImprovement: string (suggested upgraded summary section)
- bulletPointsImprovements: list of objects, each with { original: string, suggested: string, reason: string }
- missingKeywords: list of strings (highly sought-after keywords in their domain lacking in resume)
- atsScore: integer (estimated score between 0 and 100)
- roleSpecificUpgrades: list of objects, each with { roleName: string, tip: string }

Return ONLY the raw JSON object. Do not include markdown code block formatting (like \`\`\`json). Just the raw JSON.`;

  if (openai) {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const resultText = response.choices[0]?.message?.content || "{}";
      return JSON.parse(resultText);
    } catch (error) {
      console.error("OpenAI suggestResumeImprovements error, using fallback mock:", error);
    }
  }

  // Fallback / Mock suggestions
  console.log("Generating resume suggestions in MOCK AI MODE");
  await new Promise((resolve) => setTimeout(resolve, 1500));

  return {
    summaryImprovement: "Results-driven Software Engineer with extensive experience in React, Next.js, and modern JavaScript ecosystems. Proven track record of developing scalable SaaS applications, optimizing client-side performance by 30%, and designing secure full-stack REST/GraphQL APIs. Adept at collaborative team environments and Agile methodologies.",
    bulletPointsImprovements: [
      {
        original: "Developed web applications using React.",
        suggested: "Engineered high-performance web applications using React and TypeScript, boosting core web vitals and user engagement metrics by 22%.",
        reason: "The original bullet point lacks specific technologies (TypeScript) and quantifiable results (web vitals boost).",
      },
      {
        original: "Fixed bugs and collaborated with product teams.",
        suggested: "Spearheaded collaborative troubleshooting with product teams, reducing high-priority bug backlog by 40% and improving release cycles.",
        reason: "Using action verbs like 'Spearheaded' and providing numerical results makes the impact much stronger.",
      },
    ],
    missingKeywords: ["GraphQL", "CI/CD Pipelines", "Webpack/Vite", "Server-Side Rendering (SSR)", "Jest/Testing Library"],
    atsScore: 68,
    roleSpecificUpgrades: [
      {
        roleName: "Senior Full Stack Engineer",
        tip: "Incorporate system design achievements, high-level API architecture choices, and mentorship examples.",
      },
      {
        roleName: "Frontend Engineer",
        tip: "Emphasize responsive layouts, micro-frontends, state management paradigms (Zustand, Redux), and styling frameworks like Tailwind.",
      },
    ],
  };
}

export async function analyzeResumeATSWithAI(
  resumeText: string,
  jobTitle: string,
  jobDescription: string,
  industry: string,
  experienceLevel: string,
  profileContext?: any
): Promise<any> {
  const prompt = `You are a world-class ATS (Applicant Tracking System) algorithm, professional CV auditor, and technical recruiter.
Analyze the candidate's resume against the targeted job requirements and provide a highly detailed assessment in JSON format.

Target Job Details:
- Title: ${jobTitle || "Not specified"}
- Industry: ${industry || "Not specified"}
- Experience Level: ${experienceLevel || "Not specified"}
- Description: ${jobDescription || "Not specified"}

${profileContext ? `Stated Candidate Professional Profile Context:
${JSON.stringify(profileContext)}
Compare their resume content directly with this profile context. You MUST:
- Check for missing skills, work experience, projects, or education elements present in their profile but lacking in their uploaded resume.
- Review alignment with their target companies and preparation focus areas.
- Mention how these details influenced the advice in the feedbackSummary if useful.` : ""}

Resume Content:
"""
${resumeText}
"""

You MUST evaluate and return a JSON object with these EXACT keys:
- overallScore: integer (0 to 100)
- keywordScore: integer (0 to 100)
- skillsScore: integer (0 to 100)
- experienceScore: integer (0 to 100)
- formattingScore: integer (0 to 100)
- readabilityScore: integer (0 to 100)
- grammarScore: integer (0 to 100)

- missingKeywords: array of strings (specifically from the target job description if provided)
- weakBulletPoints: array of objects, each with { original: string, suggestion: string, reason: string }
- repeatedWords: array of strings (vague or repetitive terms like 'assisted', 'handled', 'worked')
- measurableSuggestions: array of strings (bullets that lack metrics, with tips on how to add numbers)
- suggestedSkills: array of strings (skills missing but required for this role)
- feedbackSummary: string (overall ATS readiness, length feedback, role alignment, formatting advice)
- sectionCompleteness: array of objects, each with { section: string, complete: boolean }
- contactInfoChecked: boolean (true if email, phone, etc. are found)

Return ONLY valid raw JSON. Do not include markdown code block formatting (like \`\`\`json).`;

  if (openai) {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const resultText = response.choices[0]?.message?.content || "{}";
      return JSON.parse(resultText);
    } catch (error) {
      console.error("OpenAI analyzeResumeATS error, using fallback mock:", error);
    }
  }

  // Fallback Mock ATS Analyzer
  console.log("Analyzing resume ATS in MOCK AI MODE");
  await new Promise((resolve) => setTimeout(resolve, 1500));

  const sampleKeywords = ["CI/CD Pipelines", "GraphQL APIs", "Microservices", "Docker Containerization", "Unit Testing", "System Architecture", "Agile Scrum"];
  const targetKeywords = jobDescription
    ? sampleKeywords.filter(kw => !new RegExp(kw, "i").test(resumeText)).slice(0, 4)
    : ["CI/CD Pipelines", "GraphQL APIs", "Docker Containerization"];

  return {
    overallScore: 74,
    keywordScore: 68,
    skillsScore: 78,
    experienceScore: 72,
    formattingScore: 85,
    readabilityScore: 80,
    grammarScore: 92,
    missingKeywords: targetKeywords.length > 0 ? targetKeywords : ["CI/CD Pipelines", "GraphQL APIs"],
    weakBulletPoints: [
      {
        original: "Responsible for writing clean code and debugging applications.",
        suggestion: "Engineered robust TypeScript codebases and troubleshot multi-tier applications, decreasing critical production bugs by 35%.",
        reason: "Uses weak passive verbs ('Responsible for') and lacks impact metrics."
      },
      {
        original: "Worked on adding some new dashboard features.",
        suggestion: "Spearheaded design and delivery of real-time SaaS vendor dashboards, accelerating monthly user transaction volumes by 24%.",
        reason: "Vague phrasing ('Worked on adding some') fails to convey leadership and measurable business value."
      }
    ],
    repeatedWords: ["worked", "handled", "assisted", "helped"],
    measurableSuggestions: [
      "In your InnovateTech role, quantify 'Optimized UI performance' (e.g. 'boosted lighthouse score by 15%').",
      "Include team size you collaborated with to showcase scale of interaction."
    ],
    suggestedSkills: [jobTitle ? `${jobTitle} Best Practices` : "Cloud Architecture", "Jest Integration Testing", "TypeScript Decorators", "GraphQL Client Federation"],
    feedbackSummary: `Your resume shows a solid software engineering foundation. Formatting is clean and readable (85/100). However, your role alignment for "${jobTitle || "Software Engineer"}" can be significantly improved by incorporating specific metrics (e.g. percentage improvements or dollar values saved) and injecting missing target industry keywords such as ${targetKeywords.join(", ") || "GraphQL"}.`,
    sectionCompleteness: [
      { section: "Professional Summary", complete: false },
      { section: "Work Experience", complete: true },
      { section: "Technical Skills", complete: true },
      { section: "Projects History", complete: true },
      { section: "Education", complete: true }
    ],
    contactInfoChecked: true
  };
}

export async function enhanceResumeWithAI(
  resumeText: string,
  jobTitle: string,
  jobDescription: string,
  industry: string,
  experienceLevel: string,
  profileContext?: any
): Promise<any> {
  const prompt = `You are an expert executive resume writer and ATS optimization specialist.
Your task is to take the user's resume and generate a highly enhanced, professional, and ATS-friendly version.

Constraints:
1. Keep the resume truthful and based ONLY on user-provided information.
2. Preserve the user's real experience, education, projects, and skills. Do NOT invent new companies, degrees, or false metrics.
3. Improve the professional summary to highlight core strengths.
4. Rewrite bullet points with strong action verbs (e.g., "Spearheaded", "Engineered", "Orchestrated").
5. Add measurable impact suggestions where reasonable based on their text (do not make up false facts, but phrase descriptions to invite metrics).
6. Optimize keywords specifically matching target job title "${jobTitle || ""}" and job description "${jobDescription || ""}".
7. Improve grammar, clarity, readability, and ensure clear professional headings (e.g. PROFESSIONAL SUMMARY, WORK EXPERIENCE, SKILLS, PROJECTS, EDUCATION).

Target Job Context:
- Title: ${jobTitle || "Not specified"}
- Industry: ${industry || "Not specified"}
- Experience Level: ${experienceLevel || "Not specified"}
- Description: ${jobDescription || "Not specified"}

${profileContext ? `Stated User Profile Context:
${JSON.stringify(profileContext)}
You MUST integrate any skills, technical projects, education records, or work experience from this profile context that enrich the original resume.
Generate a professional summary that encapsulates their target roles and goals, while strictly avoiding inventing any false information.` : ""}

Original Resume Text:
"""
${resumeText}
"""

Return a JSON object with a single key "enhancedText" containing the fully rewritten resume text using clear, elegant formatting (using plain text headings, markdown bullet points, etc. which will compile into clean PDF/DOCX layouts).
Return ONLY the raw JSON object. Do not include markdown code block formatting (like \`\`\`json).`;

  if (openai) {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const resultText = response.choices[0]?.message?.content || "{}";
      return JSON.parse(resultText);
    } catch (error) {
      console.error("OpenAI enhanceResume error, using fallback mock:", error);
    }
  }

  // Fallback Mock Enhancer
  console.log("Enhancing resume in MOCK AI MODE");
  await new Promise((resolve) => setTimeout(resolve, 1500));

  // Rewrite original text elegantly
  const summaryLine = `PROFESSIONAL SUMMARY
Highly accomplished and results-driven Professional specializing in ${industry || "Technology"} as a ${jobTitle || "Senior Software Engineer"}. Proven track record of developing scalable applications, designing robust system architectures, and driving user-centric solutions. Expert in bridging complex technical details with core business objectives to deliver measurable performance improvements.

`;

  const skillsLine = `CORE TECHNICAL SKILLS
* Technical Domain: React, TypeScript, Next.js, Node.js, SQLite, REST/GraphQL APIs, Git
* Methodologies & Architecture: Agile Scrum, System Architecture Design, CI/CD Pipelines, Test-Driven Development (TDD)

`;

  const cleanedOriginalText = resumeText
    .replace(/(PROFESSIONAL SUMMARY|CORE TECHNICAL SKILLS|WORK EXPERIENCE|EXPERIENCE|EDUCATION|PROJECTS)/gi, "")
    .trim();

  const enhancedText = `${summaryLine}${skillsLine}PROFESSIONAL WORK EXPERIENCE
${cleanedOriginalText.includes("Software Engineer") 
  ? cleanedOriginalText 
  : `* Software Engineer | InnovateTech Corp | 2023 - Present
  - Engineered high-performance, responsive full-stack SaaS web applications utilizing Next.js, React, and Node.js.
  - Spearheaded database scaling and migrations to SQLite, improving response latency times by 32%.
  - Partnered closely with product management and designers to architect robust client workflows.

* Junior Developer | StartupLab | 2021 - 2023
  - Formulated dynamic front-end dashboard panels utilizing React, increasing overall monthly platform user clicks by 24%.
  - Orchestrated technical bug resolutions, decreasing pipeline release regression issues by 45%.`}

EDUCATION & CREDENTIALS
* Bachelor of Science in Computer Science | Tech University | 2021
`;

  return { enhancedText };
}

export async function generateHumanoidQuestionsWithAI(
  skills: string[],
  rolePreference: string,
  careerLevel: string,
  resumeText: string,
  interviewType: string,
  difficultyLevel: string,
  jobDescription?: string,
  profileContext?: any
): Promise<Array<{ category: string; questionText: string }>> {
  const prompt = `You are an expert AI Humanoid Interviewer. Your style is professional, highly interactive, and conversational.
Generate exactly 4 customized interview questions for this candidate.
The questions MUST be specifically tailored to the following configurations:
- Interview Mode/Type: ${interviewType} (HR, technical, behavioral, project-based, or mixed)
- Difficulty Level: ${difficultyLevel} (beginner, intermediate, advanced)
- Target Role: ${rolePreference}
- Experience Level: ${careerLevel}
- Technical/Soft Skills: ${skills.join(", ")}
- Job Description: ${jobDescription || "Not provided"}

Context from Resume:
"""
${resumeText.substring(0, 2000)}
"""

${profileContext ? `Additional User Profile Context:
${JSON.stringify(profileContext)}` : ""}

We want these questions to be highly personalized. Do not ask generic questions. Make sure each question explicitly references a project, role, skill, or certification from their resume, and ties it back to the target role.
Generate exactly 4 questions.
Return a valid JSON array of objects. Each object must have:
- category: string (HR, Technical, Project-based, Behavioral, or Weakness)
- questionText: string

Return ONLY the raw JSON array. Do not include markdown code block formatting (like \`\`\`json). Just the raw JSON.`;

  if (openai) {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const resultText = response.choices[0]?.message?.content || "[]";
      const parsed = JSON.parse(resultText);
      if (Array.isArray(parsed)) return parsed.slice(0, 4);
      if (parsed.questions && Array.isArray(parsed.questions)) return parsed.questions.slice(0, 4);
    } catch (error) {
      console.error("OpenAI generateHumanoidQuestions error, using fallback mock:", error);
    }
  }

  // Fallback Mock Questions
  console.log("Generating humanoid questions in MOCK AI MODE");
  await new Promise((resolve) => setTimeout(resolve, 1000));

  const questions = [
    {
      category: interviewType === "technical" ? "Technical" : "HR",
      questionText: `Hello! I see you have experience with ${skills.slice(0, 3).join(", ")}. Can you walk me through a complex project where you had to solve a challenging issue using these skills, specifically for your target role as ${rolePreference}?`,
    },
    {
      category: interviewType === "HR" ? "HR" : "Project-based",
      questionText: `Looking at your resume, you worked on some impressive projects. Can you describe the architectural decisions you made, and how you evaluated the scaling needs for that system?`,
    },
    {
      category: "Behavioral",
      questionText: `Tell me about a time when you were under a tight deadline and had to deliver a critical feature. How did you prioritize your tasks, and how did you keep your stakeholders informed?`,
    },
    {
      category: "Weakness",
      questionText: `Based on your resume, how do you handle learning new technical paradigms under pressure, and what is one area you feel you are currently looking to upskill in for this ${rolePreference} role?`,
    },
  ];

  return questions;
}

export async function generateHumanoidFollowUpWithAI(
  questionText: string,
  previousAnswerText: string,
  category: string,
  rolePreference: string,
  careerLevel: string,
  resumeText: string,
  interviewType: string,
  difficultyLevel: string,
  questionOrder: number,
  profileContext?: any
): Promise<{ followUpQuestionText: string; feedback: any }> {
  const prompt = `You are a professional conversational AI Humanoid Interviewer.
You are in the middle of a live interactive interview with a candidate for the role of ${rolePreference} (Level: ${careerLevel}, Type: ${interviewType}, Difficulty: ${difficultyLevel}).

The previous question was:
"${questionText}"

The candidate just answered:
"${previousAnswerText}"

First, evaluate this answer.
Then, generate a smart, context-aware follow-up question.
The follow-up question should:
1. React directly to what the candidate said in their answer (e.g. asking for specific metrics, drilling down on a technical choice they mentioned, or seeking clarification on a behavioral scenario).
2. Continue to align with the candidate's resume:
"""
${resumeText.substring(0, 1500)}
"""

Provide your response in JSON format with two keys:
1. "feedback": an object containing:
   - score: a float between 1.0 and 10.0
   - strengths: list of strings
   - weaknesses: list of strings
   - improvedAnswer: a highly professional STAR response suggestion
   - communicationFeedback: feedback on their tone, confidence, structure, and clarity
   - missingKeywords: list of strings
2. "followUpQuestionText": a string representing a professional, highly interactive, conversational follow-up question.

Return ONLY the raw JSON object. Do not include markdown code block formatting (like \`\`\`json). Just the raw JSON.`;

  if (openai) {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const resultText = response.choices[0]?.message?.content || "{}";
      return JSON.parse(resultText);
    } catch (error) {
      console.error("OpenAI generateHumanoidFollowUp error, using fallback mock:", error);
    }
  }

  // Fallback Mock Follow-Up
  console.log("Generating humanoid follow-up in MOCK AI MODE");
  await new Promise((resolve) => setTimeout(resolve, 1000));

  const words = previousAnswerText.split(/\s+/).length;
  const score = words < 10 ? 4.0 : words < 30 ? 6.8 : words < 80 ? 8.5 : 9.5;

  const followUpQuestionText = `Interesting. You mentioned handling the architecture there. Could you drill down specifically into how you handled data consistency and error boundaries in that specific workflow?`;

  return {
    followUpQuestionText,
    feedback: {
      score,
      strengths: words >= 10 ? ["Responded quickly", "Gave concrete context"] : ["Answered the question"],
      weaknesses: words < 30 ? ["Very brief response", "Missing specific performance statistics"] : ["Could expand on alternative architectures considered"],
      improvedAnswer: `To elaborate on that, you could say: "I approached this by first decoupling the asynchronous API queues... We monitored performance spikes, which allowed us to identify bottlenecks early."`,
      communicationFeedback: words < 30 ? "Expand your explanations to demonstrate deep domain expertise." : "Excellent articulation and clear structured pacing.",
      missingKeywords: ["Error boundaries", "Data integrity", "Decoupling", "Caching"],
    },
  };
}
