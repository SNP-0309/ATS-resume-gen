const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODELS = [
  "openai/gpt-oss-120b",
  "qwen/qwen3.8-27b",
  "openai/gpt-oss-20b",
];

async function callGroq(prompt, apiKey) {
  let lastError;

  for (const model of GROQ_MODELS) {
    try {
      const response = await fetch(GROQ_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            {
              role: "system",
              content:
                "You are an expert interview coach and ATS resume specialist. Always respond with valid JSON only, matching the exact requested JSON structure.",
            },
            {
              role: "user",
              content: prompt,
            },
          ],
          response_format: { type: "json_object" },
          temperature: 0.4,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error?.message || `Groq API error (${response.status})`
        );
      }

      const text = data?.choices?.[0]?.message?.content;
      if (!text) {
        throw new Error("Empty response from Groq API");
      }

      return JSON.parse(text);
    } catch (err) {
      console.warn(`${model} failed:`, err.message);
      lastError = err;
    }
  }

  throw lastError;
}

async function GenarateInterviewReport({
  resume,
  selfdescription,
  jobdescription,
}) {
  const prompt = `You are an expert interview coach, ATS resume specialist, and career advisor. Your task is to analyze the candidate's resume and generate a comprehensive, fully personalized interview preparation report.

=== CANDIDATE DATA ===
Resume Content:
${resume}

Self Description: ${selfdescription}

Target Job Description: ${jobdescription}

=== STRICT RULES — MUST FOLLOW ===
1. NEVER use placeholder text like [Your Name], [Your Email], [Company Name], [Your Degree], [City], [Date], or any bracketed placeholders anywhere in your response.
2. Extract the candidate's REAL name, email, phone, LinkedIn, GitHub, location, education, experience, and skills DIRECTLY from the Resume Content above.
3. The optimizedResume must contain ONLY the candidate's actual information from the resume. Do not invent or fabricate any details.
4. If a piece of information is genuinely not present in the resume, simply omit that field — do NOT insert a placeholder for it.
5. All answers in technicalQuestions and behavioralQuestions must be written in clear, simple, friendly language — no dense jargon.
6. The optimizedResume must be a complete, professional, ATS-optimized Markdown resume using ONLY the real data extracted from the resume above, rewritten and tailored to the target job description.

Please provide the response in the following JSON format:
{
  "matchScore": <number between 0-100>,
  "title": "<job title from the job description>",
  "technicalQuestions": [
    {
      "question": "<relevant technical question>",
      "intention": "<what the interviewer wants to assess>",
      "answer": "<how to answer in simple, user-friendly language>"
    }
  ],
  "behavioralQuestions": [
    {
      "question": "<behavioral question>",
      "intention": "<what the interviewer wants to assess>",
      "answer": "<how to answer in simple, user-friendly language>"
    }
  ],
  "skillGaps": [
    {
      "skill": "<missing skill name>",
      "severity": "<low|medium|high>"
    }
  ],
  "preparationPlan": [
    {
      "day": <number>,
      "focus": "<focus area>",
      "tasks": ["<task1>", "<task2>"]
    }
  ],
  "optimizedResume": "<A complete ATS-optimized professional resume in clean Markdown format. Use ONLY the candidate's REAL information extracted from the resume above — their actual name, actual contact details, actual experience, actual projects, actual education, actual skills. Tailor the content to match the job description. NO placeholders allowed.>"
}`;

  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      throw new Error("GROQ_API_KEY is not configured in environment variables.");
    }

    return await callGroq(prompt, apiKey);
  } catch (error) {
    console.error("AI Service Error:", error);
    throw new Error("Failed to generate interview report: " + error.message);
  }
}

export default GenarateInterviewReport;