const skillDictionary = {
  JavaScript: ['javascript', 'js', 'ecmascript'],
  React: ['react', 'react.js', 'reactjs'],
  'Node.js': ['node', 'node.js', 'nodejs'],
  Express: ['express', 'express.js'],
  Python: ['python'],
  Java: ['java'],
  SQL: ['sql', 'sqlite', 'mysql', 'postgresql', 'postgres'],
  HTML: ['html', 'html5'],
  CSS: ['css', 'css3', 'tailwind', 'bootstrap'],
  Git: ['git', 'github', 'version control'],
  Testing: ['testing', 'unit test', 'jest', 'cypress'],
  'REST API': ['rest', 'api', 'apis', 'restful'],
  Excel: ['excel', 'spreadsheet'],
  'Power BI': ['power bi', 'dashboard'],
  'Data Analysis': ['data analysis', 'analytics', 'visualisation', 'visualization'],
  'Cyber Security': ['cyber security', 'cybersecurity', 'security'],
  Linux: ['linux', 'ubuntu', 'bash'],
  Networking: ['networking', 'tcp/ip', 'dns'],
  Troubleshooting: ['troubleshooting', 'diagnostic'],
  'Customer Service': ['customer service', 'service desk'],
  Documentation: ['documentation', 'documented', 'reports'],
  'UI Design': ['ui design', 'user interface', 'figma'],
  Accessibility: ['accessibility', 'wcag'],
  Communication: ['communication', 'presented', 'presentation'],
  Teamwork: ['teamwork', 'collaboration', 'collaborated'],
  'Project Management': ['project management', 'agile', 'scrum', 'kanban'],
  'Problem Solving': ['problem solving', 'problem-solving', 'analytical'],
  'Requirements Analysis': ['requirements analysis', 'requirements gathering'],
  'Stakeholder Management': ['stakeholder management', 'stakeholders'],
  'Risk Assessment': ['risk assessment', 'risk analysis']
};

const importantSections = ['profile', 'skills', 'education', 'projects', 'experience'];
const atsKeywords = [
  'graduate',
  'developer',
  'analyst',
  'team',
  'project',
  'requirements',
  'database',
  'testing',
  'problem solving',
  'communication',
  'leadership',
  'achieved',
  'implemented'
];

const graduateBaselineSkills = [
  'JavaScript',
  'React',
  'SQL',
  'Python',
  'Git',
  'Communication',
  'Teamwork',
  'Problem Solving',
  'Testing',
  'Documentation'
];

function normalise(text = '') {
  return text.toLowerCase().replace(/[^\w+#./ -]/g, ' ');
}

function includesPhrase(text, phrase) {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|\\W)${escaped}(\\W|$)`, 'i').test(text);
}

export function extractSkills(cvText = '') {
  const text = normalise(cvText);
  return Object.entries(skillDictionary)
    .filter(([, aliases]) => aliases.some((alias) => includesPhrase(text, alias)))
    .map(([skill]) => skill);
}

function detectSections(cvText = '') {
  const text = normalise(cvText);
  return importantSections.filter((section) => includesPhrase(text, section));
}

function countActionWords(cvText = '') {
  const text = normalise(cvText);
  return ['built', 'developed', 'implemented', 'designed', 'analysed', 'improved', 'managed', 'created', 'led', 'tested']
    .filter((word) => includesPhrase(text, word)).length;
}

function detectAtsKeywords(cvText = '') {
  const text = normalise(cvText);
  return atsKeywords.filter((keyword) => includesPhrase(text, keyword));
}

export function analyseCv(cvText = '', fileName = '') {
  const cleanText = cvText.trim();
  const detectedSkills = extractSkills(cleanText);
  const detectedSections = detectSections(cleanText);
  const missingSections = importantSections.filter((section) => !detectedSections.includes(section));
  const detectedAtsKeywords = detectAtsKeywords(cleanText);
  const actionWordCount = countActionWords(cleanText);
  const wordCount = cleanText.split(/\s+/).filter(Boolean).length;

  // The weights below make the "AI" score transparent for a final-year report.
  const skillScore = Math.min(30, detectedSkills.length * 4);
  const sectionScore = Math.round((detectedSections.length / importantSections.length) * 20);
  const keywordScore = Math.min(20, detectedAtsKeywords.length * 2);
  const clarityScore = wordCount >= 120 && wordCount <= 900 ? 15 : wordCount >= 60 ? 10 : 5;
  const impactScore = Math.min(15, actionWordCount * 3);
  const score = Math.min(100, skillScore + sectionScore + keywordScore + clarityScore + impactScore);

  const missingSkills = graduateBaselineSkills.filter((skill) => !detectedSkills.includes(skill)).slice(0, 7);

  const strengths = [];
  if (detectedSkills.length >= 6) strengths.push('Strong range of technical and transferable skills detected.');
  if (detectedSections.includes('projects')) strengths.push('Project experience is visible, which supports graduate employability.');
  if (detectedSections.includes('experience')) strengths.push('Experience section gives recruiters evidence of practical capability.');
  if (actionWordCount >= 4) strengths.push('Good use of action-oriented wording.');
  if (!strengths.length) strengths.push('CV provides a starting point that can be improved with clearer sections and evidence.');

  const weaknesses = [];
  if (missingSections.length) weaknesses.push(`Missing or unclear sections: ${missingSections.join(', ')}.`);
  if (detectedSkills.length < 5) weaknesses.push('Limited explicit skills were detected, which may reduce ATS matching.');
  if (wordCount < 120) weaknesses.push('CV text appears short; add more evidence, achievements, and project detail.');
  if (actionWordCount < 3) weaknesses.push('Add more impact verbs and measurable outcomes.');

  const formattingSuggestions = [
    'Use clear headings such as Profile, Skills, Education, Projects, and Experience.',
    'Keep bullet points concise and begin them with action verbs.',
    'Avoid dense paragraphs so recruiters and ATS tools can scan the CV quickly.',
    'Include measurable outcomes where possible, such as performance improvements or project results.'
  ];

  const recommendations = [
    'Add a short graduate profile tailored to the target role.',
    'Group technical skills into categories such as Languages, Frameworks, Databases, and Tools.',
    'Rewrite project bullet points using action + technology + result.',
    'Mirror relevant job advert keywords naturally in the skills and project sections.',
    ...missingSections.map((section) => `Add or strengthen the ${section} section.`)
  ];

  const bulletImprovements = [
    'Before: Worked on a website project. After: Developed a responsive React website with reusable components and improved navigation for users.',
    'Before: Used SQL at university. After: Designed SQL queries to clean, filter, and analyse structured datasets for a coursework analytics project.',
    'Before: Good team worker. After: Collaborated in a four-person agile team, presenting progress weekly and resolving implementation blockers.'
  ];

  return {
    fileName,
    score,
    detectedSkills,
    missingSkills,
    missingSections,
    formattingSuggestions,
    atsKeywords: detectedAtsKeywords,
    recommendations,
    bulletImprovements,
    professionalWording: [
      'Replace "helped with" with "contributed to", "implemented", or "supported delivery of".',
      'Replace "good at communication" with evidence such as "presented technical findings to peers".',
      'Use role-focused wording such as "frontend development", "data analysis", or "technical support" where relevant.'
    ],
    strengths,
    weaknesses
  };
}

export function matchJobToSkills(job, detectedSkills = []) {
  const requiredSkills = Array.isArray(job.requiredSkills) ? job.requiredSkills : [];
  // Match percentage is intentionally explainable: required skills present in the CV divided by total required skills.
  const matchedSkills = requiredSkills.filter((skill) =>
    detectedSkills.some((detected) => detected.toLowerCase() === skill.toLowerCase())
  );
  const missingSkills = requiredSkills.filter((skill) => !matchedSkills.includes(skill));
  const matchPercentage = requiredSkills.length
    ? Math.round((matchedSkills.length / requiredSkills.length) * 100)
    : 0;

  let reason = 'This role is a stretch match. Focus on the missing skills before applying.';
  if (matchPercentage >= 75) {
    reason = `Strong match because your CV shows ${matchedSkills.slice(0, 4).join(', ')}.`;
  } else if (matchPercentage >= 45) {
    reason = `Moderate match with relevant evidence in ${matchedSkills.slice(0, 3).join(', ') || 'transferable skills'}. Strengthen ${missingSkills.slice(0, 3).join(', ')}.`;
  }

  return {
    matchPercentage,
    matchedSkills,
    missingSkills,
    reason
  };
}

export function generateCoverLetter({ name, jobTitle, companyName, keySkills, experienceSummary }) {
  const safeName = name?.trim() || 'Graduate Applicant';
  const safeJob = jobTitle?.trim() || 'Graduate Role';
  const safeCompany = companyName?.trim() || 'your organisation';
  const skills = Array.isArray(keySkills)
    ? keySkills.join(', ')
    : (keySkills || 'communication, problem solving, and technical learning').trim();
  const summary = experienceSummary?.trim() || 'academic projects, teamwork, and practical technical learning';

  return `Dear Hiring Manager,

I am writing to apply for the ${safeJob} position at ${safeCompany}. As a motivated graduate, I am keen to begin my career in a role where I can apply my technical knowledge, continue learning, and contribute to meaningful projects.

My background includes ${summary}. Through these experiences, I have developed strengths in ${skills}. I am particularly confident in my ability to learn quickly, communicate clearly with team members, and approach problems in a structured way.

I am interested in ${safeCompany} because the ${safeJob} role offers the opportunity to contribute to practical work while developing professionally. I would welcome the chance to bring enthusiasm, reliability, and a graduate perspective to your team.

Thank you for considering my application. I look forward to the opportunity to discuss how my skills and potential align with this role.

Yours sincerely,
${safeName}`;
}

export function generateInterviewGuide(job) {
  const title = job?.title || 'Graduate Role';
  const skills = Array.isArray(job?.requiredSkills) ? job.requiredSkills : [];
  const primarySkills = skills.slice(0, 5);

  const technicalQuestions = primarySkills.length
    ? primarySkills.map((skill) => `How have you used ${skill} in a project, coursework, or practical task?`)
    : ['Describe a technical project you completed and the main decisions you made.'];

  while (technicalQuestions.length < 5) {
    technicalQuestions.push([
      `What steps would you take to learn a new tool required for a ${title} role?`,
      'How would you test that your solution works correctly?',
      'How do you approach debugging when something does not work as expected?',
      'How would you explain a technical idea to a non-technical stakeholder?'
    ][technicalQuestions.length % 4]);
  }

  return {
    technicalQuestions: technicalQuestions.slice(0, 5),
    behaviouralQuestions: [
      'Tell me about a time you worked successfully in a team.',
      'Describe a time you solved a difficult problem.',
      'Give an example of how you handled feedback.',
      'Tell me about a time you had to manage competing deadlines.',
      'Describe a situation where you communicated a complex idea clearly.'
    ],
    starGuidance: [
      'Situation: Briefly describe the context.',
      'Task: Explain your responsibility or goal.',
      'Action: Focus on the specific steps you took.',
      'Result: End with the outcome, learning, or measurable impact.'
    ],
    exampleAnswerStructure: `For a ${title} interview, choose an example from coursework, a project, work experience, or volunteering. Connect your action to the skills required for the role, then finish with what you learned and how you would apply it in the job.`
  };
}
