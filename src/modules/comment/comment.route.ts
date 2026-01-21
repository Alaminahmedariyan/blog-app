import express, { Router } from 'express';
import { commentController } from './comment.controller';
import authMiddleware, { UserRole } from '../../middlewares/auth';

const router = express.Router();

router.get("/:commentId",  commentController.getCommentById);

router.get("/author/:authorId",  commentController.getCommentByAuthor);

router.post("/", authMiddleware(UserRole.ADMIN, UserRole.USER), commentController.createComment);

router.delete("/:commentId", authMiddleware(UserRole.ADMIN, UserRole.USER), commentController.deleteComment);

router.patch("/:commentId", authMiddleware(UserRole.ADMIN, UserRole.USER), commentController.updateComment);

router.patch("/moderate/:commentId", authMiddleware(UserRole.ADMIN), commentController.moderateComment);

export const CommentRouter: Router = router;