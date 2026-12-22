const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");

const repoRoot = path.resolve(__dirname, "..", "..", "..");

describe("comment generator reply mentions", () => {
  let tempDir;

  afterEach(() => {
    if (tempDir) {
      fs.rmSync(tempDir, { recursive: true, force: true });
      tempDir = null;
    }
  });

  test("stores replies to replies under the thread root and mentions the replied-to author", () => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "comment-gen-"));
    const postsPath = path.join(tempDir, "posts.json");
    const usersPath = path.join(tempDir, "users.json");
    fs.writeFileSync(postsPath, JSON.stringify([
      { _id: "post-1", status: "published" },
    ]), "utf8");
    fs.writeFileSync(usersPath, JSON.stringify([
      { _id: "user-a", handle: "alpha" },
      { _id: "user-b", handle: "@bravo" },
      { _id: "user-c", handle: "charlie" },
    ]), "utf8");

    let comments = [];
    for (let attempt = 0; attempt < 5; attempt++) {
      const output = execFileSync(process.execPath, [
        path.join(repoRoot, "scripts", "data_generators", "generate-comments.js"),
        "200",
        postsPath,
        usersPath,
      ], { cwd: repoRoot, encoding: "utf8" });
      comments = JSON.parse(output);
      if (comments.some((comment) => /^@/.test(comment.text))) break;
    }

    const commentsById = new Map(comments.map((comment) => [comment._id, comment]));
    const mentionedReplies = comments.filter((comment) => /^@/.test(comment.text));
    const userByHandle = new Map([
      ["alpha", "user-a"],
      ["bravo", "user-b"],
      ["charlie", "user-c"],
    ]);

    expect(mentionedReplies.length).toBeGreaterThan(0);
    for (const reply of mentionedReplies) {
      const root = commentsById.get(reply.parentComment);
      const mention = reply.text.match(/^@([A-Za-z0-9_]+)/)?.[1].toLowerCase();

      expect(root).toBeTruthy();
      expect(root.parentComment).toBeNull();
      expect(userByHandle.has(mention)).toBe(true);
      expect(reply.authorId).not.toBe(userByHandle.get(mention));
      expect(comments.some(
        (candidate) =>
          candidate.parentComment === root._id
          && candidate.authorId === userByHandle.get(mention)
          && candidate.createdAt < reply.createdAt
      )).toBe(true);
    }
  });
});
