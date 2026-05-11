import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { connectDB } from './config/db';
import { env } from './config/env';
import authRoutes from './routes/authRoutes';
import employeeRoutes from './routes/employeeRoutes';
import visitorRoutes from './routes/visitorRoutes';
import dashboardRoutes from './routes/dashboardRoutes';
import organizationRoutes from './routes/organizationRoutes';
import userRoutes from './routes/userRoutes';
import activityRoutes from './routes/activityRoutes';

// Connect to database
connectDB();

const app = express();

// Middleware
app.use(express.json());
app.use(cors({
    origin: ['http://localhost:3001', 'http://localhost:3000', 'http://localhost:3002', 'http://localhost:3003', 'http://localhost:3004'],
    credentials: true,
}));
app.use(helmet());
app.use(morgan('dev'));

// Basic health check
app.get('/api/health', (req: Request, res: Response) => {
    res.status(200).json({ success: true, message: 'Backend is connected successfully' });
});

// Setup routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/employees', employeeRoutes);
app.use('/api/v1/visitors', visitorRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/organization', organizationRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/activity', activityRoutes);

// Global error handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
    console.error(err.stack);
    res.status(500).json({ status: 'error', message: err.message || 'Server Error' });
});

const PORT = env.port;

app.listen(PORT, () => {
    console.log(`Server running in ${env.nodeEnv} mode on port ${PORT}`);
});
