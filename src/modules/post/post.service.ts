import {
  CommentStatus,
  Post,
  PostStatus,
} from "../../../generated/prisma/client";
import { PostWhereInput } from "../../../generated/prisma/models";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../errors/AppError";
import { UserRole } from "../../middlewares/auth";

type GetAllPostsParams = {
  search?: string;
  tags?: string[];
  isFeatured?: boolean;
  status?: PostStatus;
  authorId?: string;
  limit: number;
  skip: number;
  sortBy: string;
  sortOrder: "asc" | "desc";
  page: number;
};

/**
 * Create a new post
 */
const createPost = async (
  data: Omit<Post, "id" | "createdAt" | "updatedAt" | "authorId" | "views">,
  userId: string,
) => {
  return prisma.post.create({
    data: { ...data, authorId: userId },
  });
};

/**
 * Get all posts with filters and pagination
 */
const getAllPosts = async (params: GetAllPostsParams) => {
  const {
    search,
    tags,
    isFeatured,
    status,
    authorId,
    limit,
    skip,
    sortBy,
    sortOrder,
    page,
  } = params;
  const andConditions: PostWhereInput[] = [];
  if (search) {
    andConditions.push({
      OR: [
        { title: { contains: search, mode: "insensitive" } },
        { content: { contains: search, mode: "insensitive" } },
        {
          tags: {
            has: search,
          },
        },
      ],
    });
  }

  if (tags?.length) {
    andConditions.push({ tags: { hasEvery: tags } });
  }

  if (isFeatured !== undefined) andConditions.push({ isFeatured });
  if (status) andConditions.push({ status });
  if (authorId) andConditions.push({ authorId });

  // Running both queries in a single transaction for efficiency and consistency
  const [posts, total] = await prisma.$transaction([
    prisma.post.findMany({
      where: { AND: andConditions },
      take: limit,
      skip,
      orderBy: { [sortBy]: sortOrder },
      include: {
        author: { select: { name: true, image: true } }, 
        _count: { select: { comments: true } },
      },
    }),
    prisma.post.count({ where: { AND: andConditions } }),
  ]);

  return {
    data: posts,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

/**
 * Get single post and increment view count
 */
const getPostById = async (postId: string) => {
  return await prisma.$transaction(async (tx) => {
    // 1. Check if the post exists
    const postExists = await tx.post.findUnique({
      where: { id: postId }
    });

    if (!postExists) {
      throw new AppError(404, "Post not found!");
    }

    // 2. Increment the view count by 1
    await tx.post.update({
      where: { id: postId },
      data: { views: { increment: 1 } }
    });

    // 3. Fetch post details with author and nested comments (3 levels)
    const postData = await tx.post.findUnique({
      where: { id: postId },
      include: {
        author: { 
          select: { name: true, image: true } 
        },
        comments: {
          where: {
            parentId: null, // Fetch top-level comments only
            status: CommentStatus.APPROVED
          },
          orderBy: { createdAt: "desc" },
          include: {
            author: { select: { name: true, image: true } },
            replies: {
              where: { status: CommentStatus.APPROVED },
              orderBy: { createdAt: "asc" },
              include: {
                author: { select: { name: true, image: true } }, // Author of first-level reply
                replies: {
                  where: { status: CommentStatus.APPROVED },
                  orderBy: { createdAt: "asc" },
                  include: {
                    author: { select: { name: true, image: true } } // Author of second-level reply
                  }
                }
              }
            }
          }
        },
        _count: {
          select: { comments: true } // Total count of comments
        }
      }
    });

    return postData;
  });
};

/**
 * Update post with security checks
 */
const updatePost = async (
  postId: string,
  userId: string,
  isAdmin: boolean,
  payload: Partial<Post>,
) => {
  const post = await prisma.post.findUnique({ where: { id: postId } });
  if (!post) throw new AppError(404, "Post not found");

  if (!isAdmin && post.authorId !== userId) {
    throw new AppError(403, "Forbidden: You cannot update this post");
  }

  // Prevent non-admins from updating sensitive fields
  if (!isAdmin) {
    delete (payload as any).isFeatured;
    delete (payload as any).authorId;
    delete (payload as any).views;
  }

  return prisma.post.update({
    where: { id: postId },
    data: {
      ...(payload.title && { title: payload.title }),
      ...(payload.content && { content: payload.content }),
      ...(payload.thumbnail && { thumbnail: payload.thumbnail }),
      ...(payload.status && { status: payload.status }),
      ...(payload.tags && { tags: payload.tags }),
      ...(isAdmin &&
        payload.isFeatured !== undefined && { isFeatured: payload.isFeatured }),
    },
  });
};

const getMyPosts = async (userId: string) => {
  return await prisma.post.findMany({
    where: { authorId: userId },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { comments: true } } },
  });
};

const deletePost = async (postId: string, userId: string, isAdmin: boolean) => {
  const post = await prisma.post.findUnique({ where: { id: postId } });
  if (!post) throw new AppError(404, "Post not found");

  if (!isAdmin && post.authorId !== userId)
    throw new AppError(403, "Forbidden");

  return prisma.post.delete({ where: { id: postId } });
};
// get post states
const getPostStates = async () => {
  return await prisma.$transaction(async (tx) => {
    const [
      posts,
      publishedPosts,
      draftPosts,
      archivedPosts,
      comments,
      approvedComments,
      rejectedComments,
      pendingComments,
      users,
      adminCount,
      userCount,
      views,
    ] = await Promise.all([
      await tx.post.count(),
      await tx.post.count({ where: { status: PostStatus.PUBLISHED } }),
      await tx.post.count({ where: { status: PostStatus.DRAFT } }),
      await tx.post.count({ where: { status: PostStatus.ARCHIVED } }),
      await tx.comment.count(),
      await tx.comment.count({ where: { status: CommentStatus.APPROVED } }),
      await tx.comment.count({ where: { status: CommentStatus.REJECTED } }),
      await tx.comment.count({ where: { status: CommentStatus.PENDING } }),
      await tx.user.count(),
      await tx.user.count({ where: { role: UserRole.ADMIN } }),
      await tx.user.count({ where: { role: UserRole.USER } }),
      await tx.post.aggregate({ _sum: { views: true } }),
    ]);

    return {
      posts,
      publishedPosts,
      draftPosts,
      archivedPosts,
      comments,
      approvedComments,
      rejectedComments,
      pendingComments,
      users,
      adminCount,
      userCount,
      views: views._sum?.views || 0,
    };
  });
};

export const postService = {
  createPost,
  getAllPosts,
  getPostById,
  getMyPosts,
  updatePost,
  deletePost,
  getPostStates,
};
