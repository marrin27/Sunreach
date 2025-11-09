import http from "../../shared/api/http";
export { createPost, createPostComment, listPosts } from "../../shared/api/posts";

export async function fetchStatus() {
  return http.get("/status");
}
