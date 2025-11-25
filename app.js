require('dotenv').config();  // Load environment variables from .env file
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');
const cors = require('cors');
const passport = require('passport');
const session = require('express-session');
const app = express();
const routes = require('./routes/index');  // Import API routes
const cleanupUnverifiedRecords = require('./utils/cleanupUnverifiedRecords');
const initIndexes = require('./utils/initElasticsearchIndex');

// Middleware Setup
app.use(cors());   // Enable Cross-Origin Requests (CORS)
app.use(express.json());  // Parse incoming JSON requests

// Session Setup
app.use(session({
    secret: process.env.SESSION_SECRET,  // Use the session secret from environment variables
    resave: false,
    saveUninitialized: true
}));

// Passport Authentication Setup (Session-based authentication)
app.use(passport.initialize());
app.use(passport.session());

// Middleware for logging request information
app.use((req, res, next) => {
    console.log(`Received request: ${req.method} ${req.url}`);
    next();
});

// Import the routes and use them in the application

app.use('/api', routes);

// Serve static files (e.g., images, documents) from 'Uploads' folder
app.use('/upload', express.static(path.join(__dirname, 'upload')));

// Create the server and pass the Express app
const server = http.createServer(app);

// Setup Socket.io for real-time communication
const io = socketIo(server);

// Attach the io object to the request object, making it available in routes
app.use((req, res, next) => {
  req.io = io;
  next();
});


// Add these before server.listen()
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
});


cleanupUnverifiedRecords();



// initIndexes().catch(err => {
//   console.error('Elasticsearch init failed:', err.message);
// });


// Set the server to listen on the defined port
const PORT = process.env.PORT || 3006;
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});


module.exports = app;
