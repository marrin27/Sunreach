const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");

const repoRoot = path.resolve(__dirname, "..", "..", "..");

function runGenerator(script, args) {
  return execFileSync(process.execPath, [path.join(repoRoot, "scripts", "data_generators", script), ...args], {
    cwd: repoRoot,
    encoding: "utf8",
  });
}

describe("list collection generators determinism", () => {
  test("user_lists, list_posts, saved_lists are byte-identical across two runs", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "list-gen-"));
    const users = path.join(repoRoot, "collections", "users.json");
    const posts = path.join(repoRoot, "collections", "posts.json");

    const ul1 = runGenerator("generate-user-lists.js", ["12", users]);
    const ul2 = runGenerator("generate-user-lists.js", ["12", users]);
    expect(ul1).toBe(ul2);
    fs.writeFileSync(path.join(tmp, "user_lists.json"), ul1, "utf8");

    const lp1 = runGenerator("generate-list-posts.js", ["6", path.join(tmp, "user_lists.json"), posts]);
    const lp2 = runGenerator("generate-list-posts.js", ["6", path.join(tmp, "user_lists.json"), posts]);
    expect(lp1).toBe(lp2);
    fs.writeFileSync(path.join(tmp, "list_posts.json"), lp1, "utf8");

    const sl1 = runGenerator("generate-saved-lists.js", ["8", path.join(tmp, "user_lists.json"), users]);
    const sl2 = runGenerator("generate-saved-lists.js", ["8", path.join(tmp, "user_lists.json"), users]);
    expect(sl1).toBe(sl2);
  });
});
