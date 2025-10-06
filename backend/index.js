import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import { connectDB } from './src/lib/db.js';
import alumniRoutes from './src/routes/alumni.routes.js';
import designationRoutes from './src/routes/designation.routes.js';
import executiveRoutes from './src/routes/executive.routes.js';
import memberRoutes from './src/routes/member.routes.js';
import roleRoutes from './src/routes/role.routes.js';
dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection & Server Initialization
connectDB()
  .then(() => {
    // Routes
    app.use('/api/alumni', alumniRoutes);
    app.use('/api/executives', executiveRoutes);
    app.use('/api/member', memberRoutes);
    app.use('/api/role', roleRoutes);
    app.use('/api/designations', designationRoutes);

    // Default route
    app.get('/', (req, res) => {
      res.send('Server is running!!');
    });

    // Start server
    app.listen(port, () => {
      console.log(`Server listening on port ${port}`);
    });
  })
  .catch(error => {
    console.error('Database connection failed:', error);
  });
