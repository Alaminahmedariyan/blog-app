import { CommentStatus } from "../../../generated/prisma/enums";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../errors/AppError";

/**
 * Create a new comment or reply
 */
const createComment = async (
  payload: { content: string; postId: string; parentId?: string },
  userId: string
) => {
  const post = await prisma.post.findUnique({ where: { id: payload.postId } });
  if (!post) throw new AppError(404, "Post not found");

  return await prisma.comment.create({
    data: {
      content: payload.content,
      postId: payload.postId,
      authorId: userId,
      // Use spread to avoid 'undefined' type errors if parentId is missing
      ...(payload.parentId && { parentId: payload.parentId }),
    },
  });
};

/**
 * Get comment by ID including author and post title
 */
const getCommentById = async (commentId: string) => {
  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
    include: {
      author: { select: { name: true, image: true } },
      post: { select: { title: true, id: true } },
    },
  });

  if (!comment) throw new AppError(404, "Comment not found");
  return comment;
};

const getCommentByAuthor = async (authorId: string) => {
  return await prisma.comment.findMany({
    where: { authorId },
    orderBy: { createdAt: "desc" },
    include: { post: { select: { title: true } } }
  });
};

const updateComment = async (
  commentId: string,
  userId: string,
  isAdmin: boolean,
  payload: { content?: string }
) => {
  const comment = await prisma.comment.findUnique({ where: { id: commentId } });
  if (!comment) throw new AppError(404, "Comment not found");

  if (!isAdmin && comment.authorId !== userId) {
    throw new AppError(403, "Forbidden: You are not the author");
  }

  return await prisma.comment.update({
    where: { id: commentId },
    data: {
      ...(payload.content && { content: payload.content }),
    },
  });
};

const deleteComment = async (commentId: string, userId: string, isAdmin: boolean) => {
  const comment = await prisma.comment.findUnique({ where: { id: commentId } });
  if (!comment) throw new AppError(404, "Comment not found");

  if (!isAdmin && comment.authorId !== userId) throw new AppError(403, "Forbidden");

  return await prisma.comment.delete({ where: { id: commentId } });
};

const moderateComment = async (commentId: string, status: CommentStatus) => {
  const comment = await prisma.comment.findUnique({ where: { id: commentId } });
  if (!comment) throw new AppError(404, "Comment not found");

  return await prisma.comment.update({
    where: { id: commentId },
    data: { status },
  });
};

export const CommentService = {
  createComment,
  getCommentById,
  getCommentByAuthor,
  updateComment,
  deleteComment,
  moderateComment,
};