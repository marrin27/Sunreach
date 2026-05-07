/**
 * Field and collection limits used by the profile editor.
 *
 * @type {Object<string, number>}
 */
export const PROFILE_EDITOR_LIMITS = {
  nameMaxLength: 100,
  bioMaxLength: 500,
  locationMaxLength: 50,
  websiteMaxLength: 100,
  emailMaxLength: 100,
  highlightsMax: 50,
  highlightTagsMax: 3,
};

/**
 * Crop options for avatar uploads.
 *
 * Avatar crop stays square because it is rendered in circular and square
 * surfaces throughout the app.
 *
 * @type {Array<Object>}
 */
export const AVATAR_CROP_OPTIONS = [
  {
    id: "square",
    labelKey: "profile.crop.squareLabel",
    aspectLabelKey: "profile.crop.squareAspect",
    ratio: 1,
  },
];

/**
 * Crop options for cover uploads.
 *
 * The 3:1 ratio matches the profile header banner slot.
 *
 * @type {Array<Object>}
 */
export const COVER_CROP_OPTIONS = [
  {
    id: "banner",
    labelKey: "profile.crop.bannerLabel",
    aspectLabelKey: "profile.crop.bannerAspect",
    ratio: 3,
  },
];
