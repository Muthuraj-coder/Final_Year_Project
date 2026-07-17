/*
  Entry point for the AI Career Mentor backend.
  Sets up Express, CORS, JSON parsing, and communication assessment routes.
*/

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const communicationRoute = require('./routes/communication');
const { connectDatabase } = require('./config/db');

const app = express();
const port = process.env.PORT || 5000;
const uploadDirectory = path.join(__dirname, '..', 'uploads');

fs.mkdirSync(uploadDirectory, { recursive: true });

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'AI Career Mentor backend is running.'
  });
});

app.use('/api/communication', communicationRoute);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found.'
  });
});

connectDatabase()
  .then(() => {
    app.listen(port, () => {
      console.log(`AI Career Mentor backend listening on port ${port}`);
      console.log("Groq Key Loaded:", !!process.env.GROQ_API_KEY);
      console.log("Gemini Key Loaded:", !!process.env.GEMINI_API_KEY);
    });
  })
  .catch((error) => {
    console.error('Database connection failed:', error);
    process.exit(1);
  });