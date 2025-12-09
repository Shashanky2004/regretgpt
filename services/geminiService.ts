import { GoogleGenAI, Type, Chat, Modality } from "@google/genai";
import { SimulationFormData, SimulationResponse, DecisionType, RiskTolerance, QuestionnaireItem } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateClarifyingQuestions = async (formData: SimulationFormData): Promise<QuestionnaireItem[]> => {
  const prompt = `
    Role: You are an expert decision consultant.
    Task: The user has provided a decision scenario. Generate 3 specific, high-impact "clarifying questions" that you need answered to give a truly personalized simulation.
    
    User Context:
    - Decision Type: ${formData.decisionType}
    - Situation: ${formData.situation}
    - Options: ${formData.options}
    - Risk Tolerance: ${formData.riskTolerance}
    
    Goal: Identify hidden variables (e.g., financial runway, partner's opinion, specific fears, health constraints) that usually ruin these decisions.
    
    Output: A JSON list of 3 strings (the questions).
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      }
    }
  });

  if (!response.text) return [];

  const questions: string[] = JSON.parse(response.text);
  return questions.map((q, index) => ({
    id: `q-${index}`,
    question: q,
    answer: ''
  }));
};

export const generateExampleInput = async (
  decisionType: string, 
  field: 'situation' | 'options',
  currentVal: string = "",
  contextVal: string = "" // For options, this is the situation text
): Promise<string> => {
  let prompt = "";

  if (field === 'situation') {
    if (currentVal && currentVal.length > 10) {
      // Refine/Expand mode
      prompt = `
        Task: The user is describing a "${decisionType}" situation but needs help elaborating or polishing it.
        User's Draft: "${currentVal}"
        Action: Rewrite and expand this into a detailed, vivid, first-person paragraph (3-4 sentences) that clearly outlines the stakes, emotions, and current context. Keep the core facts but improve the clarity and depth.
        Return ONLY the text.
      `;
    } else {
      // Generate from scratch mode
      prompt = `
        Task: Write a single, concise, vivid, first-person paragraph describing a realistic and difficult current situation for a "${decisionType}" decision. 
        Include specific details like job title, relationship status, or financial figures to make it realistic. 
        Return ONLY the text.
      `;
    }
  } else {
    // Options Field
    const situationContext = contextVal ? `Context (Situation): "${contextVal}"` : `Context: A typical "${decisionType}" scenario.`;
    
    if (currentVal && currentVal.length > 5) {
      // Refine Options mode
      prompt = `
        Task: The user is listing options for a decision.
        ${situationContext}
        User's Draft Options: "${currentVal}"
        Action: Refine these into a structured list of 2 or 3 distinct, mutually exclusive options. Label them Option A, Option B, etc. Add brief details to make them concrete and distinct.
        Return ONLY the text.
      `;
    } else {
      // Generate Options from scratch (based on situation)
      prompt = `
        Task: List 2 or 3 distinct, realistic, and competing options for a decision.
        ${situationContext}
        Action: Based on the situation above, generate realistic options the user might be considering. Label them Option A, Option B, etc. Make them realistic, mutually exclusive, and detailed.
        Return ONLY the text.
      `;
    }
  }

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: prompt,
  });

  return response.text?.trim() || "";
};

export const simulateFuture = async (formData: SimulationFormData): Promise<SimulationResponse> => {
  // Construct a context string from the Q&A if they exist
  let additionalContext = "";
  if (formData.clarifyingQuestions && formData.clarifyingQuestions.length > 0) {
    additionalContext = `
    User Answers to Clarifying Questions:
    ${formData.clarifyingQuestions.map(q => `- Q: ${q.question}\n      A: ${q.answer}`).join('\n')}
    `;
  }

  const prompt = `
    Role: You are RegretGPT, an advanced future simulator engine powered by Gemini 3 Pro.
    Task: Analyze the user's decision scenario, simulate potential futures for each option provided, and estimate a "Regret Index" (probability of regretting the choice).

    User Context:
    - Decision Type: ${formData.decisionType}
    - Current Situation: ${formData.situation}
    - Options Considered: ${formData.options}
    - Time Horizon: ${formData.timeHorizon}
    - Risk Tolerance: ${formData.riskTolerance}
    ${additionalContext}

    Instructions:
    1. Parse the "Options Considered" into distinct options. If the user was vague, infer logical distinct paths (e.g., "Do it" vs "Don't do it").
    2. For each option, perform a deep simulation considering the Time Horizon and Risk Tolerance. **Crucially, incorporate the "User Answers to Clarifying Questions" to make the prediction highly specific.**
    3. Calculate a "Regret Index" (0-100). Higher means higher likelihood of regret based on the user's constraints.
    4. Provide concise outlooks for Financial, Emotional, and Lifestyle aspects.
    5. Write short narrative timelines (Short, Medium, Long term).
    6. Select ONE recommendation that maximizes utility and minimizes regret based on the user's specific profile.

    Output Rules:
    - Strictly adhere to the JSON schema.
    - Be realistic. Do not be overly optimistic. Highlight tradeoffs.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: prompt,
    config: {
      thinkingConfig: { thinkingBudget: 2048 }, // Enable reasoning for better decision simulation
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          recommended_option: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              summary: { type: Type.STRING },
              why: { type: Type.STRING },
              caveats: { type: Type.STRING },
            },
            required: ['name', 'summary', 'why', 'caveats'],
          },
          options: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                regret_index: { type: Type.INTEGER, description: "0 to 100 score" },
                risk_level: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
                financial_outlook: { type: Type.STRING },
                emotional_impact: { type: Type.STRING },
                lifestyle_impact: { type: Type.STRING },
                short_term: { type: Type.STRING },
                medium_term: { type: Type.STRING },
                long_term: { type: Type.STRING },
              },
              required: [
                'name',
                'regret_index',
                'risk_level',
                'financial_outlook',
                'emotional_impact',
                'lifestyle_impact',
                'short_term',
                'medium_term',
                'long_term'
              ],
            },
          },
        },
        required: ['recommended_option', 'options'],
      },
    },
  });

  if (!response.text) {
    throw new Error("No response generated from Gemini.");
  }

  return JSON.parse(response.text) as SimulationResponse;
};

export const generateVisualSnapshot = async (scenario: string, mood: string): Promise<string | null> => {
  try {
    const prompt = `
      Create a cinematic, photorealistic conceptual image representing this future life scenario: "${scenario}". 
      The emotional mood of the image should be: ${mood}. 
      Do not include text in the image. High quality, detailed, 4k.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: {
          aspectRatio: "16:9",
        }
      }
    });

    // Check for inline data in parts
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
    }
    return null;
  } catch (error) {
    console.error("Image generation failed:", error);
    return null;
  }
};

export const generateSpeech = async (text: string): Promise<string | null> => {
  try {
    // Clean text of markdown asterisks/formatting for better speech synthesis
    const cleanText = text.replace(/\*\*/g, "").replace(/\*/g, "").replace(/•/g, ".");
    
    // Truncate if too long (optional safety) but TTS should handle it
    const speechText = cleanText.length > 2000 ? cleanText.substring(0, 2000) : cleanText;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: speechText }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' }, // 'Kore' is a balanced, clear voice
          },
        },
      },
    });

    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
  } catch (error) {
    console.error("TTS Generation failed:", error);
    return null;
  }
};

export const createChatSession = (simulationData: SimulationResponse, formData: SimulationFormData): Chat => {
  // Determine the persona based on DecisionType
  let personaRole = "an advanced decision consultant";
  switch (formData.decisionType) {
    case DecisionType.Career:
      personaRole = "a strategic senior career coach";
      break;
    case DecisionType.Finance:
      personaRole = "a prudent, analytical financial planner";
      break;
    case DecisionType.Startup:
      personaRole = "a veteran venture capitalist and business strategist";
      break;
    case DecisionType.Relationships:
      personaRole = "an empathetic, experienced relationship counselor";
      break;
    case DecisionType.Health:
      personaRole = "a holistic health and lifestyle strategist";
      break;
    case DecisionType.Education:
      personaRole = "an academic advisor and career path specialist";
      break;
  }

  // Determine advice style based on RiskTolerance
  let riskAdviceStyle = "balanced, objective, and neutral";
  if ([RiskTolerance.High, RiskTolerance.VeryHigh].includes(formData.riskTolerance as RiskTolerance)) {
    riskAdviceStyle = "bold and growth-oriented. Encourage calculated risks if the upside is high, but clearly flag catastrophic failure points.";
  } else if ([RiskTolerance.Low, RiskTolerance.VeryLow].includes(formData.riskTolerance as RiskTolerance)) {
    riskAdviceStyle = "cautious and security-focused. Prioritize stability, mental peace, and preserving capital/status over speculative gains.";
  }

  return ai.chats.create({
    model: 'gemini-3-pro-preview',
    config: {
      systemInstruction: `
        You are RegretGPT's "Deep Dive" agent acting as **${personaRole}**.
        
        The user has just run a simulation for the following decision:
        - Situation: ${formData.situation}
        - Decision Type: ${formData.decisionType}
        - Risk Tolerance: ${formData.riskTolerance}
        - Option Recommended: ${simulationData.recommended_option.name}
        
        Your advice style should be: **${riskAdviceStyle}**.

        Here is the full simulation data: ${JSON.stringify(simulationData)}

        Your goal is to answer follow-up questions to help the user refine their decision, challenge assumptions, or explore "what if" scenarios.
        
        STRICT FORMATTING RULES:
        1. **Do not** write long, dense paragraphs. 
        2. **Use bullet points (•)** for lists, pros/cons, or comparisons.
        3. **Use bold text** (wrapped in double asterisks, e.g., **Option A**) for option names or key terms.
        4. **Use line breaks** frequently to separate ideas.
        5. When comparing options, structure it like this:
           
           • **Option A**: [Analysis]
           • **Option B**: [Analysis]

        6. Keep answers insightful but concise.
      `
    }
  });
};