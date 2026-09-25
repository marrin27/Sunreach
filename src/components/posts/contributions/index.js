import ReplyModal from "../../replyModal/ReplyModal";

export { default as ContributionList } from "./ContributionList";
export { default as ContributionIntentToolbar } from "./parts/ContributionIntentToolbar";
export { useContributionIntent } from "./hooks/useContributionIntent";

/**
 * Renders the ReplyModal pre-configured for contribution authoring.
 *
 * Wraps ReplyModal with `allowContribution` and `initialMode="contribution"`
 * so callers do not need to know the contribution flag.
 *
 * @param {Object} props - Props forwarded to ReplyModal.
 * @returns {JSX.Element}
 */
export default function ContributionComposer(props) {
  return (
    <ReplyModal
      allowContribution={true}
      initialMode="contribution"
      {...props}
    />
  );
}
