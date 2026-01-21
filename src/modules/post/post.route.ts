import express, { Router } from "express";
import { postController } from "./post.controller";
import authMiddleware, { UserRole } from "../../middlewares/auth";

const router = express.Router();

router.get("/", postController.getAllPosts);

router.get('/my-posts', authMiddleware(UserRole.ADMIN, UserRole.USER), postController.getMyPosts);

router.get("/states", authMiddleware(UserRole.ADMIN), postController.getPostStates);

router.get("/:postId", postController.getPostById);

router.patch("/:postId", authMiddleware(UserRole.ADMIN, UserRole.USER), postController.updatePost);

router.delete("/:postId", authMiddleware(UserRole.ADMIN, UserRole.USER), postController.deletePost);

router.post("/", authMiddleware(UserRole.ADMIN, UserRole.USER), postController.createPost);

export const PostRouter: Router = router;