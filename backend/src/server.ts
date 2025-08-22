import 'reflect-metadata';
import express from 'express';
import dotenv from 'dotenv';
import { AppDataSource } from './db';
import authRoutes from './routes/auth';
import projectRoutes from './routes/projects';
import mongoose from 'mongoose';
import cors from 'cors';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/auth', authRoutes);
app.use('/projects', projectRoutes);

const PORT = process.env.PORT || 4000;

AppDataSource.initialize().then(async () => {
  await mongoose.connect(process.env.MONGO_URL || 'mongodb://localhost:27017/githubcrm');
  app.listen(PORT, () => console.log('Server listening on', PORT));
}).catch(err => console.error('DB init error', err));
