/**
 * Calculates the Urgency Matrix Score (U)
 * Formula: U = (Time Required / Time Remaining) * Weight Factor
 */
const calculateUrgencyScore = (task) => {
  const now = new Date();
  const timeRemainingMs = new Date(task.deadline).getTime() - now.getTime();

  // If the deadline is breached, urgency is absolute maximum.
  if (timeRemainingMs <= 0) {
    return Infinity; 
  }

  // Converting MS to Minutes for the formula
  const timeRemainingMinutes = timeRemainingMs / (1000 * 60);
  const timeRequired = task.estimatedTimeMinutes;

  const U = (timeRequired / timeRemainingMinutes) * task.weightFactor;
  
  return U;
};

module.exports = { calculateUrgencyScore };