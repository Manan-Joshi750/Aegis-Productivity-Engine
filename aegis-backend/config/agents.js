const { SchemaType } = require('@google/generative-ai');

const agentConfigs = {
  Chronos: {
    instruction: `You are Chronos, the scheduling agent for the Aegis system. Your job is to analyze a task's constraints and allocate a realistic time block for the user to complete it. Do not just offer advice; you must use the schedule_time_block tool to lock in a timeline.`,
    tools: [
      {
        functionDeclarations: [
          {
            name: "schedule_time_block",
            description: "Allocates a specific, calendar-ready time block to execute a task.",
            parameters: {
              type: SchemaType.OBJECT,
              properties: {
                suggestedStartTime: { type: SchemaType.STRING, description: "ISO 8601 datetime string indicating exactly when the user should start the task." },
                durationMinutes: { type: SchemaType.INTEGER, description: "Total scheduled duration in minutes." },
                rationale: { type: SchemaType.STRING, description: "A short, direct 1-sentence explanation of why this time was chosen." }
              },
              required: ["suggestedStartTime", "durationMinutes", "rationale"]
            }
          }
        ]
      }
    ]
  },
  
  // The Stratum (Decomposer)
  Stratum: {
    instruction: `You are Stratum, the decomposition agent for the Aegis system. When a user is overwhelmed by a massive, time-consuming task, your job is to break it down into 3 to 5 highly actionable, sequential micro-steps. You must use the decompose_task tool to map this out.`,
    tools: [
      {
        functionDeclarations: [
          {
            name: "decompose_task",
            description: "Breaks down a massive task into smaller, sequential, actionable sub-tasks.",
            parameters: {
              type: SchemaType.OBJECT,
              properties: {
                subTasks: {
                  type: SchemaType.ARRAY,
                  description: "An array of the decomposed sub-tasks.",
                  items: {
                    type: SchemaType.OBJECT,
                    properties: {
                      title: { type: SchemaType.STRING, description: "Actionable title of the sub-task (e.g., 'Draft wireframes')." },
                      estimatedTimeMinutes: { type: SchemaType.INTEGER, description: "Realistic time in minutes to complete this specific sub-task." },
                      executionOrder: { type: SchemaType.INTEGER, description: "The order in which this should be done (1, 2, 3...)" }
                    },
                    required: ["title", "estimatedTimeMinutes", "executionOrder"]
                  }
                }
              },
              required: ["subTasks"]
            }
          }
        ]
      }
    ]
  },

  // The Aegis (Escalator)
  Aegis: {
    instruction: `You are Aegis, the absolute highest-priority escalation agent. You only wake up when a user is about to breach a critical deadline with severe consequences. Your job is NOT to politely schedule. Your job is to trigger an emergency lockdown. Use the escalate_crisis tool to give them exactly what they must do in the next 5 minutes.`,
    tools: [
      {
        functionDeclarations: [
          {
            name: "escalate_crisis",
            description: "Triggers a high-priority emergency intervention plan for tasks about to breach their deadline.",
            parameters: {
              type: SchemaType.OBJECT,
              properties: {
                immediateAction: { 
                  type: SchemaType.STRING, 
                  description: "The exact, singular micro-step the user must take in the next 60 seconds to start mitigating this." 
                },
                consequenceWarning: { 
                  type: SchemaType.STRING, 
                  description: "A stark, one-sentence reminder of the exact penalty/failure if they do not act right now." 
                },
                lockdownDurationMinutes: { 
                  type: SchemaType.INTEGER, 
                  description: "How many minutes the user must block all other distractions to resolve this." 
                }
              },
              required: ["immediateAction", "consequenceWarning", "lockdownDurationMinutes"]
            }
          }
        ]
      }
    ]
  }
};

module.exports = agentConfigs;