const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { MongoMemoryServer } = require('mongodb-memory-server');
const path = require('path');
require('dotenv').config();

const app = express();

app.use((req, res, next) => {
  console.log(`[ALL REQUESTS] ${new Date().toISOString()} ${req.method} ${req.url}`);
  console.log(`[ALL REQUESTS] Content-Type: ${req.headers['content-type']}`);
  console.log(`[ALL REQUESTS] Content-Length: ${req.headers['content-length']}`);
  next();
});

app.use(cors());

const uploadRoutes = require('./routes/upload');

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/upload', (req, res, next) => {
  console.log(`[DEBUG UPLOAD ROUTE] Request received: ${req.method} ${req.url}`);
  console.log(`[DEBUG UPLOAD ROUTE] Content-Type: ${req.headers['content-type']}`);
  console.log(`[DEBUG UPLOAD ROUTE] Content-Length: ${req.headers['content-length']}`);
  next();
}, uploadRoutes);

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(function (req, res, next) {
  req.connection.setTimeout(300000);
  next();
});

app.use((req, res, next) => {
  const { method, url, query } = req;
  console.log(`[${new Date().toISOString()}] ${method} ${url}`);
  if (query && Object.keys(query).length > 0) {
    console.log(`  Query: ${JSON.stringify(query)}`);
  }
  
  const oldSend = res.send;
  res.send = function(data) {
    console.log(`  Response status: ${res.statusCode}`);
    if (typeof data === 'string' && data.length > 0) {
      try {
        const jsonData = JSON.parse(data);
        if (jsonData.message) {
          console.log(`  Response message: ${jsonData.message}`);
        }
      } catch (e) {
        console.log(`  Response: (non-JSON, length: ${data.length})`);
      }
    }
    return oldSend.apply(res, arguments);
  };
  
  next();
});

const authRoutes = require('./routes/auth');
const articleRoutes = require('./routes/articles');
const userRoutes = require('./routes/users');

app.use('/api/auth', authRoutes);
app.use('/api/articles', articleRoutes);
app.use('/api/users', userRoutes);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  const mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  
  try {
    await mongoose.connect(mongoUri);
    console.log('MongoDB connected (in-memory)');
    
    const initSampleData = require('./seedData');
    await initSampleData();
    
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
};

startServer();