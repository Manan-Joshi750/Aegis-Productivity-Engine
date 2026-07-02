require('dotenv').config(); // MUST be at the very top!
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path'); // <-- Added for path resolution

const taskRoutes = require('./routes/taskRoutes');
const authRoutes = require('./routes/authRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// SERVE FRONTEND
// Serve the static files from the compiled React build
app.use(express.static(path.join(__dirname, 'public')));

// Catch-all route to serve index.html for any frontend navigation
// (Must remain BELOW the API routes so it doesn't intercept them)
app.get('/*catchall', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Database Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('🔥 Database Connected successfully!');
    // Only start the server if the DB connects
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`🚀 Aegis Backend running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Database connection failed:', error.message);
  });