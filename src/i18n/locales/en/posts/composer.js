/**
 * English locale namespace for `composer`.
 *
 * @type {Record<string, unknown>}
 */
const composer = {
  pollPendingEndpoint: "Polls are still under development: the backend endpoint is not available yet.",
  createNewsTitle: "Create post",
  editNewsTitle: "Edit post",
  editOpinionTitle: "Edit opinion",
  addNewsAriaLabel: "Create post",
  multipleAnswer: "Multiple choice",
  optionNumber: "Option {{number}}",
  durationDays: "Duration (days)",
  addMedia: "Add image or video",
  addLink: "Add link",
  attachmentsRequired: "Add at least one media or link.",
  attachmentsRequiredError:
    "Add at least one media or link. This field cannot be empty.",
  opinionFormat: "Opinion format",
  addPageTitle: "Add a new page to this news",
  addPage: "Add page",
  publishing: "Publishing...",
  publish: "Publish",
  audience: "Target audience",
  allAudiences: "All",
  pageLabel: "Page {{number}}",
  deletePage: "Delete page",
  whatsHappening: "What's happening?",
  describeNewsRequired: "Describe the news. This field cannot be empty.",
  topicPlaceholder: "Write the topic...",
  removeTopic: "Remove topic",
  editTopicAria: "Click to edit topic",
  linkPlaceholder: "Paste link here...",
  editTopicOptional: "Edit topic (optional)",
  addTopicOptional: "Add topic (optional)",
  openLabel: "Open post composer",
  selectCropLabel: "Select crop",
  removeFileLabel: "Remove file",
  removeLinkLabel: "Remove link",
  addOptionLabel: "Add option",
  attachMediaLabel: "Attach media",
  crop: {
    square: "Square crop (1:1)",
    portrait: "Vertical crop (4:5)",
    landscape: "Horizontal crop (16:9)",
  },
  opinionTypes: {
    default: "No format",
    ama: "AMA",
    debate: "Debate",
    poll: "Poll",
  },
};

export default composer;
