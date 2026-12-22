import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

/**
 * Manages floating dropdown state and positioning for the post composer.
 *
 * Dropdown menus are positioned from their trigger rects and recalculated on
 * scroll/resize while open because the modal can contain its own scrolling
 * regions.
 *
 * @returns {object} Dropdown state, trigger/list refs, and open/close actions.
 */
export default function usePostComposerDropdowns() {
  const [isOpinionTypeListOpen, setIsOpinionTypeListOpen] = useState(false);
  const [opinionTypeListStyle, setOpinionTypeListStyle] = useState(null);
  const opinionTypeButtonRef = useRef(null);
  const opinionTypeListRef = useRef(null);
  const [isForumListOpen, setIsForumListOpen] = useState(false);
  const [forumListStyle, setForumListStyle] = useState(null);
  const forumButtonRef = useRef(null);
  const forumListRef = useRef(null);

  const closeDropdowns = useCallback(() => {
    setIsOpinionTypeListOpen(false);
    setIsForumListOpen(false);
  }, []);

  const updateForumListPosition = useCallback(() => {
    const trigger = forumButtonRef.current;
    if (!trigger) {
      return;
    }

    const rect = trigger.getBoundingClientRect();
    setForumListStyle({
      top: rect.bottom + 8,
      left: rect.left,
      width: Math.max(rect.width + 48, 320),
    });
  }, []);

  const updateOpinionTypeListPosition = useCallback(() => {
    const trigger = opinionTypeButtonRef.current;
    if (!trigger) {
      return;
    }

    const rect = trigger.getBoundingClientRect();
    setOpinionTypeListStyle({
      top: rect.bottom + 8,
      left: rect.left,
      width: rect.width,
    });
  }, []);

  useLayoutEffect(() => {
    if (!isOpinionTypeListOpen) {
      return;
    }
    updateOpinionTypeListPosition();
  }, [isOpinionTypeListOpen, updateOpinionTypeListPosition]);

  useLayoutEffect(() => {
    if (!isForumListOpen) {
      return;
    }
    updateForumListPosition();
  }, [isForumListOpen, updateForumListPosition]);

  useEffect(() => {
    if (!isForumListOpen) {
      return;
    }

    const handleResize = () => updateForumListPosition();
    const handleScroll = () => updateForumListPosition();

    window.addEventListener("resize", handleResize);
    window.addEventListener("scroll", handleScroll, true);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [isForumListOpen, updateForumListPosition]);

  useEffect(() => {
    if (!isOpinionTypeListOpen) {
      return;
    }

    const handleResize = () => updateOpinionTypeListPosition();
    const handleScroll = () => updateOpinionTypeListPosition();

    window.addEventListener("resize", handleResize);
    window.addEventListener("scroll", handleScroll, true);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [isOpinionTypeListOpen, updateOpinionTypeListPosition]);

  useEffect(() => {
    if (!isOpinionTypeListOpen) {
      return;
    }

    const handleOutsidePointerDown = (event) => {
      const opinionTrigger = opinionTypeButtonRef.current;
      const opinionMenu = opinionTypeListRef.current;
      const forumTrigger = forumButtonRef.current;
      const forumMenu = forumListRef.current;

      if (opinionTrigger?.contains(event.target) || opinionMenu?.contains(event.target)) {
        return;
      }

      if (forumTrigger?.contains(event.target) || forumMenu?.contains(event.target)) {
        return;
      }

      closeDropdowns();
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        closeDropdowns();
        opinionTypeButtonRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handleOutsidePointerDown);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("pointerdown", handleOutsidePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [closeDropdowns, isOpinionTypeListOpen]);

  return {
    state: {
      isForumListOpen,
      forumListStyle,
      isOpinionTypeListOpen,
      opinionTypeListStyle,
    },
    refs: {
      forumButtonRef,
      forumListRef,
      opinionTypeButtonRef,
      opinionTypeListRef,
    },
    actions: {
      closeDropdowns,
      setIsForumListOpen,
      setIsOpinionTypeListOpen,
    },
  };
}

