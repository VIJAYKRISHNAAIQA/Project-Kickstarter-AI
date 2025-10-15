import { GoogleGenAI } from "@google/genai";
import { CodeSample } from '../types';
import { getApiKey } from './apiKeyService';

let ai: GoogleGenAI | null = null;

const initializeAiClient = (): GoogleGenAI => {
  if (ai) {
    return ai;
  }

  const apiKey = getApiKey();
  if (!apiKey) {
    alert("Gemini API key is not set. Please set it in the application settings via the gear icon.");
    throw new Error("API_KEY is not set.");
  }
  
  ai = new GoogleGenAI({ apiKey });
  return ai;
};

export const resetAiClient = () => {
    ai = null;
};

const generateContent = async (prompt: string): Promise<string> => {
  try {
    const client = initializeAiClient();
    const response = await client.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        temperature: 0.3,
      }
    });
    return response.text;
  } catch (error) {
    console.error("Error generating content:", error);
    if (error instanceof Error && error.message.includes('API key not valid')) {
        alert("Your Gemini API key is not valid. Please check it in the settings.");
        return "Error: The provided API key is not valid. Please update it in the settings.";
    }
    return "An error occurred while generating content. Please check the console for details.";
  }
};

export const generateProjectOutline = (projectDescription: string): Promise<string> => {
  const prompt = `Based on the following project description, generate a detailed project outline. 
  Structure it with key phases (e.g., Phase 1: Planning & Discovery) and milestones within each phase. 
  Format the entire output as a single block of markdown text.

  Project Description:
  ---
  ${projectDescription}
  ---`;
  return generateContent(prompt);
};

export const generateTechStack = (projectDescription: string): Promise<string> => {
  const prompt = `Analyze this project description and recommend a complete, modern tech stack. 
  Cover Frontend, Backend, Database, and E2E Testing. For each choice, provide a brief justification.
  Format the entire output as a single block of markdown text.

  Project Description:
  ---
  ${projectDescription}
  ---`;
  return generateContent(prompt);
};

export const generateTestPlan = (projectDescription: string): Promise<string> => {
  const prompt = `Based on the project description, create a high-level E2E (End-to-End) test plan. 
  It should identify key user flows to test, suggest a testing framework mentioned in the description (or a suitable one if not mentioned), and outline a basic testing strategy.
  Format the entire output as a single block of markdown text.

  Project Description:
  ---
  ${projectDescription}
  ---`;
  return generateContent(prompt);
};

export const generateCodeSamples = async (projectDescription: string): Promise<CodeSample[]> => {
    const codeSampleRequests = [
        { id: 'cypress', title: 'Cypress E2E Test', language: 'javascript', framework: 'Cypress', topic: 'a login page E2E test' },
        { id: 'playwright', title: 'Playwright E2E Test', language: 'python', framework: 'Playwright', topic: 'a form submission test' },
        { id: 'selenium', title: 'Selenium E2E Test', language: 'java', framework: 'Selenium with TestNG', topic: 'a homepage title verification test' },
    ];

    const promises = codeSampleRequests.map(async (req) => {
        const prompt = `Generate a complete, runnable, and high-quality code sample for ${req.topic} using ${req.framework} in ${req.language}.
        The code should be well-structured, include necessary imports, and have comments explaining the key parts.
        Assume a basic web application structure. Do not include any explanation outside of the code block.
        Output only the raw code.
        
        Project Context:
        ---
        ${projectDescription}
        ---`;
        const code = await generateContent(prompt);
        return { ...req, code: code.replace(/```(javascript|python|java|)\s*([\s\S]+?)\s*```/g, '$2').trim() };
    });

    return Promise.all(promises);
};