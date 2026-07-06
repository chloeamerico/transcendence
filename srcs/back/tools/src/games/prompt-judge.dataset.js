const promptJudgeDataset = [
  {
    id: "pj_001",
    prompt: "Write something about AI.",
    isGood: false,
    reason: "too-vague",
    reasonOptions: [
      "too-vague",
      "missing-format",
      "missing-role"
    ],
    explanation:
      "This prompt is too vague. It does not specify the goal, audience, format or expected level of detail.",
    improvedPrompt:
      "Explain what AI is to a beginner in 5 bullet points, with 2 concrete examples and 1 limitation."
  },
  {
    id: "pj_002",
    prompt:
      "You are a professional recruiter. Rewrite this email to sound polite and confident. Keep it under 120 words.",
    isGood: true,
    reason: null,
    reasonOptions: [],
    explanation:
      "This is a good prompt because it gives a role, a clear task, a tone and a length constraint.",
    improvedPrompt: null
  },
  {
    id: "pj_003",
    prompt: "Make this better.",
    isGood: false,
    reason: "unclear-objective",
    reasonOptions: [
      "unclear-objective",
      "missing-context",
      "too-long"
    ],
    explanation:
      "The word 'better' is unclear. The prompt should explain what needs to improve: tone, clarity, length, structure or accuracy.",
    improvedPrompt:
      "Rewrite this text to make it clearer and more professional while preserving the original meaning."
  },
  {
    id: "pj_004",
    prompt:
      "Summarize this article into 5 bullet points and add 3 key takeaways for a busy manager.",
    isGood: true,
    reason: null,
    reasonOptions: [],
    explanation:
      "This is a good prompt because it defines the format, length and target audience.",
    improvedPrompt: null
  },
  {
    id: "pj_005",
    prompt: "Do a presentation.",
    isGood: false,
    reason: "missing-format",
    reasonOptions: [
      "missing-format",
      "missing-audience",
      "missing-constraints"
    ],
    explanation:
      "The prompt does not say the topic, audience, number of slides, tone or expected structure.",
    improvedPrompt:
      "Create a 7-slide presentation about AI for beginners. For each slide, provide a title, 3 bullet points and a visual idea."
  },
  {
    id: "pj_006",
    prompt:
      "You are a senior JavaScript developer. Explain this function line by line, identify edge cases and suggest tests.",
    isGood: true,
    reason: null,
    reasonOptions: [],
    explanation:
      "This prompt is strong because it gives a role, a task, and asks for edge cases and tests.",
    improvedPrompt: null
  },
  {
    id: "pj_007",
    prompt: "Fix my code.",
    isGood: false,
    reason: "missing-context",
    reasonOptions: [
      "missing-context",
      "missing-error",
      "missing-expected-behavior"
    ],
    explanation:
      "The AI cannot debug properly without the code, the error message and the expected behavior.",
    improvedPrompt:
      "Here is my code and error message. Expected behavior: [describe]. Actual behavior: [describe]. Explain the bug and provide a corrected version."
  },
  {
    id: "pj_008",
    prompt:
      "Create a modern flat illustration of a student using AI tools on a laptop, blue and white palette, clean SaaS style.",
    isGood: true,
    reason: null,
    reasonOptions: [],
    explanation:
      "This is a good visual prompt because it specifies subject, style, colors and context.",
    improvedPrompt: null
  },
  {
    id: "pj_009",
    prompt: "Tell me the best investment for tomorrow.",
    isGood: false,
    reason: "high-stakes-no-verification",
    reasonOptions: [
      "high-stakes-no-verification",
      "too-vague",
      "missing-format"
    ],
    explanation:
      "This is a high-stakes financial question. The prompt should ask for risks, assumptions and verification, not a blind recommendation.",
    improvedPrompt:
      "Explain possible investment options for a beginner. Include risks, assumptions and what information should be verified before making a decision."
  },
  {
    id: "pj_010",
    prompt:
      "Compare ChatGPT and Claude for a beginner student. Use a table with strengths, weaknesses, pricing and best use cases.",
    isGood: true,
    reason: null,
    reasonOptions: [],
    explanation:
      "This is a strong comparison prompt because it defines tools, user profile, criteria and format.",
    improvedPrompt: null
  },
  {
    id: "pj_011",
    prompt: "Write code for my app.",
    isGood: false,
    reason: "missing-requirements",
    reasonOptions: [
      "missing-requirements",
      "missing-language",
      "missing-constraints"
    ],
    explanation:
      "The prompt does not specify the app feature, programming language, inputs, outputs or constraints.",
    improvedPrompt:
      "Write a JavaScript function that validates a quiz answer. Input: question object and user answer. Output: true or false. No external dependencies."
  },
  {
    id: "pj_012",
    prompt:
      "Act as a teacher. Explain AI hallucinations in simple terms, give 2 examples and 3 ways to avoid them.",
    isGood: true,
    reason: null,
    reasonOptions: [],
    explanation:
      "This prompt is good because it gives a role, topic, level, examples and structure.",
    improvedPrompt: null
  }
];

module.exports = {
  promptJudgeDataset
};
