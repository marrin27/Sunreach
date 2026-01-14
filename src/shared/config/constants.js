export const LIMITS = {
  postContentMaxLength: 1000,
  postMediaMaxItems: 4,
  postTagsMax: 1,
  postFeedMaxPosts: 50,

  searchMaxLength: 1000,

  trendItemsMax: 10,
  searchResultsMaxPosts: 50,
  trendDetailMaxPosts: 50,
  postDetailPanelMaxPosts: 50,

  followingMaxProfiles: 500,

  historyMaxPosts: 50,
  historyMaxPeople: 50,
  historyMaxComments: 500,

  listsMaxCount: 100,
  listTitleMaxLength: 100,
  listDescriptionMaxLength: 500,
  listPostsMaxCount: 1000,

  profileNameMaxLength: 100,
  profileHandleMaxLength: 100,
  profileBioMaxLength: 500,
  profileLocationMaxLength: 50,
  profileHighlightsMax: 50,
  profileHighlightTagsMax: 3,

  tagChipMaxLength: 50,
};

export const MEDIA_SPECS = {
  ratioTolerance: 0.03,
  images: {
    minSizeBytes: 50 * 1024,
    maxSizeBytes: 5 * 1024 * 1024,
    minResolution: { width: 320, height: 320 },
    maxResolution: { width: 3840, height: 3840 },
    serviceMaxWidth: 1920,
    maxCoverCrop: 0.25,
    allowedRatios: [
      { width: 1, height: 1 },
      { width: 16, height: 9 },
      { width: 4, height: 5 },
    ],
    allowedTypes: ["image/jpeg", "image/png"],
  },
  videos: {
    maxDurationSeconds: 180,
    minSizeBytes: 1 * 1024 * 1024,
    maxSizeBytes: 1024 * 1024 * 1024,
    maxResolution: { width: 3840, height: 2160 },
    serviceResolution: {
      horizontal: { width: 1920, height: 1080 },
      vertical: { width: 1080, height: 1920 },
    },
    allowedRatios: [
      { width: 16, height: 9 },
      { width: 1, height: 1 },
      { width: 9, height: 16 },
    ],
    minResolutionByRatio: [
      { ratio: { width: 16, height: 9 }, minResolution: { width: 640, height: 360 } },
      { ratio: { width: 1, height: 1 }, minResolution: { width: 480, height: 480 } },
      { ratio: { width: 9, height: 16 }, minResolution: { width: 360, height: 640 } },
    ],
    allowedTypes: ["video/mp4"],
  },
};
