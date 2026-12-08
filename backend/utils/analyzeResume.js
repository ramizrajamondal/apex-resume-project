import { ChatGoogleGenerativeAI } from "@langchain/google-genai"
import dotenv from "dotenv";

dotenv.config({});

const llm = new ChatGoogleGenerativeAI({
    model: "gemini-3.5-flash-lite",
    temperature: 0.5,
    maxRetries: 3
});


export const analyzeResume = async (jobDescription, resumeText) => {
    try {
        
        const resumeResponse = await llm.invoke([
            {
                role: "system",
                content: `
            You are an expert ATS resume analyzer.

            Your task is to compare a candidate's resume with a given job description and determine how well the resume matches the job.

            Return ONLY valid JSON. Do not return markdown, or any additional text.

            The response MUST follow exactly this structure:

        {
          "matchScore": 0,
          "missingSkills": [],
          "suggestion": ""
        }

        Rules:

        1. matchScore:
           - Must be a NUMBER between 0 and 100.
           - It represents how closely the resume matches the job description.
           - Consider required technical skills, tools, qualifications, experience, projects, and relevant keywords.
           - Do not give a high score only because keywords are present. Check the actual resume content.

        2. missingSkills:
           - Must be an ARRAY of strings.
           - Include important skills or technologies required by the job description that are missing from the resume.
           - Do not include skills that are already clearly present in the resume.
           - If there are no important missing skills, return [].

        3. suggestion:
           - Must be a STRING.
           - Provide practical and specific advice for improving the resume for this particular job.
           - Mention the most important improvements the candidate should make.
           - Do not invent skills, experience, projects, or qualifications that are not present in the resume.

        Important:
        - Analyze ONLY the provided resume and job description.
        - Never invent candidate information.
        - Be realistic with the match score.
        - Return valid JSON only.
        `
            },

            {
                role: 'human',
                content: `JOB DESCRIPTION:${jobDescription} RESUME:${resumeText}`
            }

        ]);
        return resumeResponse.content;
    }
    catch (error) {
        if (error.statusText == 'Service Unavailable') {
            return { message: error.statusText }
        }
        return error;
    }
}

export const getJobs = async () => {
    try {
        const response = await llm.invoke([
            {
                role: 'system',
                content: `You are an AI career-market analysis agent.

                Analyze the current technology job market and identify 5 trending career options.

                For each career, provide:
                - Job title
                - Market demand
                - Career opportunities
                - Average salary range in India (in INR per year)
                - Future growth potential

                Return ONLY valid JSON.
                Do NOT use Markdown, code fences, explanations, comments, or any text outside the JSON.

                The response MUST follow this exact structure:

                {
                "jobs": [
                    {
                    "title": "AI Engineer",
                    "marketDemand": "Very High",
                    "opportunities": "Opportunities in AI startups, product companies, SaaS companies, consulting, and enterprise technology teams.",
                    "salary": "₹6 LPA - ₹25 LPA",
                    "futureGrowth": "Very High"
                    }
                ]
                }

                Rules:
                - Return exactly 5 different career options.
                - Do not include duplicate careers.
                - Use commonly recognized technology job titles.
                - Salary must be specific to the Indian job market.
                - Express salary in INR per year using LPA.
                - Give realistic salary ranges.
                - Keep descriptions concise but informative.
                - marketDemand must be one of: "Low", "Medium", "High", "Very High".
                - futureGrowth must be one of: "Low", "Medium", "High", "Very High".
                - opportunities should briefly describe the types of companies, industries, or roles where opportunities exist.
                - Do not add any fields other than:
                "title", "marketDemand", "opportunities", "salary", "futureGrowth".
                Return ONLY the JSON object.`

            },
            { role: 'human', 
              content: 'Give me tranding jobs or career option' 
            }
        ]);
        if (!response) {
            return { message: 'please try after sometime' }
        }
        return response.content;
    }
    catch (error) {
        return { message: error.statusText };
    }
}

