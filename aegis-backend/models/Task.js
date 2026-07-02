const mongoose = require('mongoose');

const TaskSchema = new mongoose.Schema({
  // Link task to a specific user
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  title: { 
    type: String, 
    required: true,
    trim: true 
  },
  description: { 
    type: String,
    trim: true 
  },
  
  // Temporal Data (Critical for Chronos & Urgency Math)
  deadline: { 
    type: Date, 
    required: true 
  },
  estimatedTimeMinutes: { 
    type: Number, 
    required: true 
  },
  weightFactor: { 
    type: Number, 
    required: true, 
    default: 1.0, 
    min: 0.1, 
    max: 10.0 // 10 = Drop everything (e.g., Bank Payment)
  },

  // Agent State & Routing
  status: {
    type: String,
    enum: ['pending', 'decomposing', 'decomposed', 'scheduled', 'in_progress', 'escalated', 'completed', 'failed'],
    default: 'pending'
  },
  currentAgent: {
    type: String,
    enum: ['Triangulator', 'Stratum', 'Chronos', 'Aegis', 'None'],
    default: 'None'
  },
  escalationLevel: { 
    type: Number, 
    default: 0 // 0: Normal, 1: High, 2: Critical/Aegis Intervention
  },

  // Dependency Graph (Critical for Stratum)
  parentTaskId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Task', 
    default: null 
  },
  dependencies: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Task' 
  }],

  // Cached Metrics (To avoid recalculating on every read)
  metadata: {
    lastUrgencyScore: { 
      type: Number, 
      default: 0 
    },
    actionableContext: { 
      type: String 
    } // Stored LLM insights or parsed links
  }
}, { timestamps: true });

// Indexing for fast queries by Chronos and Aegis
TaskSchema.index({ deadline: 1, status: 1 });
TaskSchema.index({ parentTaskId: 1 });

module.exports = mongoose.model('Task', TaskSchema);