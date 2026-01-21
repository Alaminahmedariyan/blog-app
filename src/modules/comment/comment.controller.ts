import { Request, Response } from "express";
import { CommentService } from "./comment.service";
import { catchAsync } from "../../utils/catchAsync";
import { AppError } from "../../errors/AppError";
import { UserRole } from "../../middlewares/auth";

// Create Comment
const createComment = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) throw new AppError(401, "Unauthorized");

  const result = await CommentService.createComment(req.body, req.user.id);

  res.status(201).json({
    success: true,
    message: "Comment created successfully",
    data: result,
  });
});

// Get Comment By ID
const getCommentById = catchAsync(async (req: Request, res: Response) => {
  const commentId = req.params.commentId;
  if (typeof commentId !== "string") throw new AppError(400, "Invalid Comment ID");

  const result = await CommentService.getCommentById(commentId);

  res.status(200).json({
    success: true,
    message: "Comment fetched successfully",
    data: result,
  });
});

// Get Comments By Author
const getCommentByAuthor = catchAsync(async (req: Request, res: Response) => {
  const authorId = req.params.authorId;
  if (typeof authorId !== "string") throw new AppError(400, "Invalid Author ID");

  const result = await CommentService.getCommentByAuthor(authorId);

  res.status(200).json({
    success: true,
    message: "Comments fetched successfully",
    data: result,
  });
});

// Update Comment
const updateComment = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) throw new AppError(401, "Unauthorized");

  const commentId = req.params.commentId;
  if (typeof commentId !== "string") throw new AppError(400, "Invalid Comment ID");

  const isAdmin = req.user.role === UserRole.ADMIN;
  const result = await CommentService.updateComment(commentId, req.user.id, isAdmin, req.body);

  res.status(200).json({
    success: true,
    message: "Comment updated successfully",
    data: result,
  });
});

// Delete Comment
const deleteComment = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) throw new AppError(401, "Unauthorized");

  const commentId = req.params.commentId;
  if (typeof commentId !== "string") throw new AppError(400, "Invalid Comment ID");

  const isAdmin = req.user.role === UserRole.ADMIN;
  const result = await CommentService.deleteComment(commentId, req.user.id, isAdmin);

  res.status(200).json({
    success: true,
    message: "Comment deleted successfully",
    data: result,
  });
});

// Moderate Comment (Admin Only)
const moderateComment = catchAsync(async (req: Request, res: Response) => {
  const { commentId } = req.params;
  const { status } = req.body;
  if (!commentId || !status) {
    throw new AppError(400, "Comment ID and Status are required");
  }

  const result = await CommentService.moderateComment(commentId as string, status);

  res.status(200).json({
    success: true,
    message: "Comment status updated successfully",
    data: result,
  });
});

export const commentController = {
  createComment,
  getCommentById,
  getCommentByAuthor,
  updateComment,
  deleteComment,
  moderateComment,
};