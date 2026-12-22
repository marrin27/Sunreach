import {
  addCoverTagDraft,
  applyConfirmedCrop,
  buildEditableProfileSnapshot,
  cancelCoverTagDraft,
  confirmCoverTagDraft,
  removeCoverTag,
  syncProfilePreviews,
} from "../profileEditorModel";

describe("profileEditorModel", () => {
  it("creates initial preview snapshot with cloned collections", () => {
    const source = {
      displayName: "Mar",
      avatarUrl: "https://cdn/avatar.jpg",
      coverImage: "https://cdn/cover.jpg",
      highlights: ["Journalism"],
      tags: ["Technology"],
    };

    const snapshot = buildEditableProfileSnapshot(source);

    expect(snapshot.displayName).toBe("Mar");
    expect(snapshot.avatarPreview).toBe(source.avatarUrl);
    expect(snapshot.coverPreview).toBe(source.coverImage);
    expect(snapshot.highlights).toEqual(["Journalism"]);
    expect(snapshot.tags).toEqual(["Technology"]);
    expect(snapshot.highlights).not.toBe(source.highlights);
    expect(snapshot.tags).not.toBe(source.tags);
  });

  it("allows add, edit, cancel and remove tags", () => {
    const base = buildEditableProfileSnapshot({ tags: ["Local"] });

    const addResult = addCoverTagDraft(base);
    expect(addResult.nextIndex).toBe(1);
    expect(addResult.nextProfile.tags).toEqual(["Local", ""]);

    const edited = confirmCoverTagDraft(addResult.nextProfile, 1, "  Science  ");
    expect(edited.tags).toEqual(["Local", "Science"]);

    const cancelled = cancelCoverTagDraft(edited, 1, "Research");
    expect(cancelled.tags).toEqual(["Local", "Research"]);

    const removed = removeCoverTag(cancelled, 0);
    expect(removed.tags).toEqual(["Research"]);
  });

  it("syncs previews and applies confirmed crop", () => {
    const base = buildEditableProfileSnapshot({ avatarUrl: null, coverImage: null });
    const synced = syncProfilePreviews(base, {
      avatarUrl: "https://cdn/new-avatar.jpg",
      coverImage: "https://cdn/new-cover.jpg",
    });

    expect(synced.avatarPreview).toBe("https://cdn/new-avatar.jpg");
    expect(synced.coverPreview).toBe("https://cdn/new-cover.jpg");

    const cropped = applyConfirmedCrop(
      synced,
      {
        type: "avatar",
        previewUrl: "data:image/png;base64,avatar",
        file: { name: "avatar.png" },
      },
      { rect: { x: 0, y: 0, width: 1, height: 1 }, zoom: 1.2 }
    );

    expect(cropped.avatarPreview).toBe("data:image/png;base64,avatar");
    expect(cropped.avatarFile).toEqual({ name: "avatar.png" });
    expect(cropped.avatarCrop).toEqual({ rect: { x: 0, y: 0, width: 1, height: 1 }, zoom: 1.2 });
  });
});
