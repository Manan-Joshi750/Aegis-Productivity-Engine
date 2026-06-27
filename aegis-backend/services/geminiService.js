const { GoogleGenerativeAI } = require('@google/generative-ai');
const agentConfigs = require('../config/agents');

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error('🔥 CRITICAL ERROR: GEMINI_API_KEY is missing from .env');
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(apiKey);

const triggerAgent = async (agentRole, task, urgencyScore) => {
  try {
    console.log(`🧠 [AI Layer] Waking up ${agentRole} for task: "${task.title}"`);

    const config = agentConfigs[agentRole];
    if (!config) throw new Error(`Agent configuration for ${agentRole} not found.`);

    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-flash',
      systemInstruction: config.instruction,
      tools: config.tools
    });

    const currentTime = new Date().toISOString();
    const prompt = `
      CURRENT SYSTEM TIME: ${currentTime}
      TASK: ${task.title}
      DESCRIPTION: ${task.description || "N/A"}
      DEADLINE: ${task.deadline}
      ESTIMATED TIME REQUIRED: ${task.estimatedTimeMinutes} minutes
      URGENCY SCORE: ${urgencyScore.toFixed(2)}
      
      Review this context and execute your primary function.
    `;

    let result;
    let attempts = 0;
    const maxAttempts = 3;

    while (attempts < maxAttempts) {
      try {
        result = await model.generateContent(prompt);
        break; 
      } catch (error) {
        attempts++;
        if (attempts >= maxAttempts) throw error; 
        console.warn(`⚠️ [AI Layer] API overload or network drop. Retrying attempt ${attempts + 1} of ${maxAttempts} in 2 seconds...`);
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }

    const response = result.response;
    const functionCalls = response.functionCalls();
    
    if (functionCalls && functionCalls.length > 0) {
      const call = functionCalls[0];
      console.log(`🛠️ [${agentRole}] Executed Tool: ${call.name}`);
      console.log(`📊 Tool Payload:`, call.args);
      
      return {
        success: true,
        assignedAgent: agentRole,
        actionExecuted: call.name,
        aiData: call.args
      };
    }

    return {
      success: true,
      assignedAgent: agentRole,
      message: response.text()
    };

  } catch (error) {
    console.error(`❌ [AI Layer] Error in ${agentRole} execution:`, error.message);
    throw new Error('AI Agent execution failed');
  }
};

const decomposeTask = async (title, description) => {
  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      generationConfig: { responseMimeType: "application/json" } 
    });

    const prompt = `
      You are "Stratum", an elite AI executive function coach.
      The user is paralyzed and overwhelmed by the following task:

      Task: "${title}"
      Context: "${description || 'No additional context provided.'}"

      Your directive is to break this task down into EXACTLY 3 ridiculously small, highly actionable micro-steps to overcome their paralysis.
      - Step 1 MUST be incredibly easy to build momentum (e.g., "Open a new browser tab", "Locate your credentials", "Open Google Docs").
      - Step 2 and Step 3 should logically follow to get the ball rolling.

      Return the response STRICTLY as a valid JSON array containing exactly 3 strings.
      Example format: ["Step 1 here", "Step 2 here", "Step 3 here"]
    `;

    let result;
    let attempts = 0;
    const maxAttempts = 3;

    while (attempts < maxAttempts) {
      try {
        result = await model.generateContent(prompt);
        break; 
      } catch (error) {
        attempts++;
        if (attempts >= maxAttempts) throw error; 
        console.warn(`⚠️ [Stratum] API High Demand (503). Retrying attempt ${attempts + 1} of ${maxAttempts} in 2 seconds...`);
        await new Promise(resolve => setTimeout(resolve, 2000)); 
      }
    }

    const responseText = result.response.text();
    return JSON.parse(responseText);
  } catch (error) {
    console.error("❌ [Stratum] AI Decomposition Failed completely:", error);
    throw new Error("Failed to decompose task via Gemini.");
  }
};

// Mail Sniper Agent
const parseEmailToTask = async (emailBody) => {
  try {
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-flash', 
      generationConfig: { responseMimeType: "application/json" } 
    });
    
    const prompt = `
      Extract task data from this email. Find the core action required, the deadline, and estimate how many minutes it will take to complete.
      Current Date/Time for reference: ${new Date().toISOString()}
      Email: "${emailBody}"
      Return ONLY valid JSON: { "title": "...", "description": "...", "deadline": "YYYY-MM-DDTHH:MM:SSZ", "estimatedTimeMinutes": 30 }
    `;
    const result = await model.generateContent(prompt);
    return JSON.parse(result.response.text());
  } catch (err) {
    console.error("Failed to parse email", err);
    throw err;
  }
};

module.exports = { triggerAgent, decomposeTask, parseEmailToTask };