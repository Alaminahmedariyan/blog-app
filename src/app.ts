import express, { Application, NextFunction, Request, Response } from 'express';
import { PostRouter } from './modules/post/post.route';
import { toNodeHandler } from 'better-auth/node';
import { auth } from './lib/auth';
import cors from 'cors';
import { CommentRouter } from './modules/comment/comment.route';
import { notFound } from './middlewares/notFound';
import globalErrorHandler from './middlewares/globalErrorHandler';

const app: Application = express();

/**
 * Middleware: CORS configuration
 */
app.use(cors({
    origin: process.env.APP_URL || "http://localhost:4000",
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
}));

/**
 * Middleware: Better Auth Node Handler
 */
app.all("/api/auth/*splat", toNodeHandler(auth)); 

/**
 * Middleware: Body Parser
 */
app.use(express.json());

/**
 * Routes
 */
app.use('/posts', PostRouter);
app.use('/comments', CommentRouter);

/**
 * Health Check Route
 */
app.get('/', (req, res) => {
    res.send('Hello, World!');
});
// Error Handling Middleware
app.use(notFound);

app.use(globalErrorHandler);

export default app;