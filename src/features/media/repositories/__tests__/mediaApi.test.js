import http, { isMockApiMode } from "@/api/httpClient";
import { deleteMedia, getMedia, uploadMediaFile } from "../mediaApi";

jest.mock("@/api/httpClient", () => ({
  __esModule: true,
  default: {
    delete: jest.fn(),
    get: jest.fn(),
    post: jest.fn(),
  },
  isMockApiMode: jest.fn(),
}));

describe("mediaApi", () => {
  beforeEach(() => {
    http.delete.mockReset();
    http.get.mockReset();
    http.post.mockReset();
    isMockApiMode.mockReturnValue(false);
    global.fetch = jest.fn();
  });

  it("sube un archivo como multipart/form-data al endpoint de media", async () => {
    const file = new File(["video"], "clip.mp4", { type: "video/mp4" });
    http.post.mockResolvedValueOnce({ id: "media-1", url: "http://localhost:8000/simulated-media/videos/2026/05/media-1.mp4" });

    const result = await uploadMediaFile(file);

    expect(http.post).toHaveBeenCalledWith("/media", expect.any(FormData));
    const formData = http.post.mock.calls[0][1];
    expect(formData.get("file")).toBe(file);
    expect(result.id).toBe("media-1");
  });

  it("consulta media por id", async () => {
    http.get.mockResolvedValueOnce({ id: "media-1" });

    await expect(getMedia("media-1")).resolves.toEqual({ id: "media-1" });

    expect(http.get).toHaveBeenCalledWith("/media/media-1");
  });

  it("borra media por id", async () => {
    http.delete.mockResolvedValueOnce(null);

    await expect(deleteMedia("media-1")).resolves.toBeNull();

    expect(http.delete).toHaveBeenCalledWith("/media/media-1");
  });
});
