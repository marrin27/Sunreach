export const PROFILE_EDITOR_LIMITS = {
  nameMaxLength: 100,
  bioMaxLength: 500,
  locationMaxLength: 50,
  websiteMaxLength: 100,
  emailMaxLength: 100,
  highlightsMax: 50,
  highlightTagsMax: 3,
};

export const AVATAR_CROP_OPTIONS = [
  {
    id: "square",
    labelKey: "profile.crop.squareLabel",
    aspectLabelKey: "profile.crop.squareAspect",
    ratio: 1,
  },
];

export const COVER_CROP_OPTIONS = [
  {
    id: "banner",
    labelKey: "profile.crop.bannerLabel",
    aspectLabelKey: "profile.crop.bannerAspect",
    ratio: 3,
  },
];
