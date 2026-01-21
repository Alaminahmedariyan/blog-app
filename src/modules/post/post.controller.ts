import { Request, Response } from "express";
import { postService } from "./post.service";
import { PostStatus } from "../../../generated/prisma/enums";
import paginationSortingHelper from "../../helpers/paginationSortingHelper";
import { UserRole } from "../../middlewares/auth";
import { catchAsync } from "../../utils/catchAsync";
import { AppError } from "../../errors/AppError";

/**
 * Create post
 */
const createPost = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) throw new AppError(401, "Unauthorized");

  const post = await postService.createPost(req.body, req.user.id);

  res.status(201).json({
    success: true,
    message: "Post created successfully",
    data: post,
  });
});

/**
 * Get all posts
 */
const getAllPosts = catchAsync(async (req: Request, res: Response) => {
  const { limit, skip, sortBy, sortOrder, page } = paginationSortingHelper(req.query);

  const filters: any = {};
  if (req.query.search) filters.search = (req.query.search as string).trim();
  if (req.query.tags) filters.tags = (req.query.tags as string).split(",").map(t => t.trim());
  if (req.query.isFeatured !== undefined) filters.isFeatured = req.query.isFeatured === "true";
  if (req.query.status && Object.values(PostStatus).includes(req.query.status as PostStatus)) {
    filters.status = req.query.status as PostStatus;
  }
  if (req.query.authorId) filters.authorId = req.query.authorId as string;

  const result = await postService.getAllPosts({
    ...filters,
    limit, skip, sortBy, sortOrder, page,
  });

  res.status(200).json({
    success: true,
    message: "Posts fetched successfully",
    data: result.data,
    meta: result.pagination,
  });
});

/**
 * Get single post by ID
 */
const getPostById = catchAsync(async (req: Request, res: Response) => {
  const { postId } = req.params;
  if (!postId || typeof postId !== 'string') {
    throw new AppError(400, "Valid Post ID is required");
  }

  const post = await postService.getPostById(postId);
  res.status(200).json({ success: true, data: post });
});
/**
 * Get my posts
 */
const getMyPosts = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) throw new AppError(401, "Unauthorized");

  const posts = await postService.getMyPosts(req.user.id);

  res.status(200).json({
    success: true,
    message: "My posts fetched successfully",
    data: posts,
  });
});

/**
 * Update post
 */
const updatePost = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) throw new AppError(401, "Unauthorized");

  const { postId } = req.params;
  if (typeof postId !== 'string') {
    throw new AppError(400, "Invalid Post ID");
}
  const isAdmin = req.user.role === UserRole.ADMIN;

  const post = await postService.updatePost(postId, req.user.id, isAdmin, req.body);

  res.status(200).json({
    success: true,
    message: "Post updated successfully",
    data: post,
  });
});

/**
 * Delete post
 */
// Delete post logic with Type Narrowing fix
const deletePost = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) throw new AppError(401, "Unauthorized");

  const { postId } = req.params;

  // TypeScript fix: Ensure postId is a string
  if (!postId || typeof postId !== 'string') {
    throw new AppError(400, "Valid Post ID is required");
  }

  const isAdmin = req.user.role === UserRole.ADMIN;

  await postService.deletePost(postId, req.user.id, isAdmin);

  res.status(200).json({
    success: true,
    message: "Post deleted successfully",
  });
});
// get post states 
const getPostStates = catchAsync(async (req: Request, res: Response) => {
  const result = await postService.getPostStates();
  res.status(200).json({
    success: true,
    message: "Post states fetched successfully",
    data: result,
  });
});

export const postController = {
  createPost,
  getAllPosts,
  getPostById,
  getMyPosts,
  updatePost,
  deletePost,
  getPostStates
};