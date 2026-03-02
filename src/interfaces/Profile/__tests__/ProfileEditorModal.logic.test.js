import {
  addCoverTagDraft,
  applyConfirmedCrop,
  buildEditableProfileSnapshot,
  cancelCoverTagDraft,
  confirmCoverTagDraft,
  removeCoverTag,
  syncProfilePreviews,
} from "../parts/ProfileEditorModal/ProfileEditorModal.logic";

describe("ProfileEditorModal.logic", () => {
  it("crea el snapshot inicial con previews y colecciones clonadas", () => {
    const source = {
      displayName: "Mar",
      avatarUrl: "https://cdn/avatar.jpg",
      coverImage: "https://cdn/cover.jpg",
      highlights: ["Periodismo"],
      tags: ["Tecnología"],
    };

    const snapshot = buildEditableProfileSnapshot(source);

    expect(snapshot.displayName).toBe("Mar");
    expect(snapshot.avatarPreview).toBe(source.avatarUrl);
    expect(snapshot.coverPreview).toBe(source.coverImage);
    expect(snapshot.highlights).toEqual(["Periodismo"]);
    expect(snapshot.tags).toEqual(["Tecnología"]);
    expect(snapshot.highlights).not.toBe(source.highlights);
    expect(snapshot.tags).not.toBe(source.tags);
  });

  it("permite alta, edición, cancelación y baja de tags", () => {
    const base = buildEditableProfileSnapshot({ tags: ["Locales"] });

    const addResult = addCoverTagDraft(base);
    expect(addResult.nextIndex).toBe(1);
    expect(addResult.nextProfile.tags).toEqual(["Locales", ""]);

    const edited = confirmCoverTagDraft(addResult.nextProfile, 1, "  Ciencia  ");
    expect(edited.tags).toEqual(["Locales", "Ciencia"]);

    const cancelled = cancelCoverTagDraft(edited, 1, "Investigación");
    expect(cancelled.tags).toEqual(["Locales", "Investigación"]);

    const removed = removeCoverTag(cancelled, 0);
    expect(removed.tags).toEqual(["Investigación"]);
  });

  it("sincroniza previews y aplica crop confirmado", () => {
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
