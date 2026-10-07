import { fireEvent, render, screen, within } from "@testing-library/react";
import { I18nProvider } from "@/i18n/I18nContext";
import PostItemMediaGrid from "../../postPage/parts/PostItemMediaGrid/PostItemMediaGrid";

const mockPostVideoPlayer = jest.fn(() => <div data-testid="post-video-player" />);

jest.mock("@/components/posts/media/PostVideoPlayer", () => ({
  __esModule: true,
  default: (props) => {
    mockPostVideoPlayer(props);
    return <div data-testid="post-video-player" />;
  },
}));

const classes = {
  container: "container",
  containerGrid: "containerGrid",
  singleMedia: "singleMedia",
  singleMediaButton: "singleMediaButton",
  mediaGrid: "mediaGrid",
  mediaGridItem: "mediaGridItem",
  mediaGridButton: "mediaGridButton",
  mediaGridCountClass: (count) => `mediaGridCount${count}`,
};

const renderGrid = (props = {}) =>
  render(
    <I18nProvider>
      <PostItemMediaGrid classes={classes} {...props} />
    </I18nProvider>
  );

describe("PostItemMediaGrid", () => {
  beforeEach(() => {
    mockPostVideoPlayer.mockClear();
  });

  it("renders nothing without media", () => {
    const { container } = renderGrid();

    expect(container).toBeEmptyDOMElement();
  });

  it("renders one image with the single-image contract and lazy loading", () => {
    const onMediaSelect = jest.fn();

    renderGrid({
      mediaItems: [
        {
          id: "image-1",
          url: "https://cdn.example.com/image.jpg",
          type: "image",
          alt: "Published image",
          objectFit: "contain",
        },
      ],
      onMediaSelect,
    });

    const button = screen.getByRole("button", { name: /open enlarged image/i });
    const image = within(button).getByRole("img");

    expect(button.className).toBe("singleMediaButton");
    expect(image).toHaveAttribute("src", "https://cdn.example.com/image.jpg");
    expect(image).toHaveAttribute("alt", "Published image");
    expect(image).toHaveAttribute("loading", "lazy");
    expect(image).toHaveStyle({ objectFit: "contain" });

    fireEvent.click(button);

    expect(onMediaSelect).toHaveBeenCalledWith(expect.any(Object), 0);
  });

  it("limits a multi-image grid to four items and preserves indexes", () => {
    const onMediaSelect = jest.fn();
    const getItemKey = jest.fn((item) => item.id);

    renderGrid({
      mediaItems: Array.from({ length: 5 }, (_, index) => ({
        id: `image-${index}`,
        url: `https://cdn.example.com/image-${index}.jpg`,
        type: "image",
      })),
      onMediaSelect,
      getItemKey,
    });

    const buttons = screen.getAllByRole("button", { name: /open enlarged image/i });

    expect(buttons).toHaveLength(4);
    expect(buttons[0].closest(".mediaGrid")).toHaveClass("mediaGridCount4");
    expect(getItemKey).toHaveBeenCalledTimes(4);

    fireEvent.click(buttons[3]);

    expect(onMediaSelect).toHaveBeenCalledWith(expect.any(Object), 3);
  });

  it("renders video with shared playback state and selection callbacks", () => {
    const onMediaSelect = jest.fn();
    const onMediaPlaybackStateChange = jest.fn();
    const mediaPlaybackState = {
      "video-1": { time: 12, isPlaying: true },
    };

    renderGrid({
      mediaItems: [
        {
          id: "video-1",
          url: "https://cdn.example.com/video.mp4",
          poster: "https://cdn.example.com/poster.jpg",
          type: "video",
          alt: "Published video",
          objectFit: "cover",
        },
      ],
      onMediaSelect,
      mediaPlaybackState,
      onMediaPlaybackStateChange,
      controlsVariant: "label",
    });

    expect(mockPostVideoPlayer).toHaveBeenCalledWith(
      expect.objectContaining({
        source: "https://cdn.example.com/video.mp4",
        poster: "https://cdn.example.com/poster.jpg",
        alt: "Published video",
        objectFit: "cover",
        variant: "inline",
        controlsVariant: "label",
        initialTime: 12,
        shouldPlay: true,
      })
    );

    const videoProps = mockPostVideoPlayer.mock.calls[0][0];
    const event = { stopPropagation: jest.fn() };

    videoProps.onExpand(event);
    videoProps.onTimeSync(24);
    videoProps.onPlayStateChange(false);

    expect(onMediaSelect).toHaveBeenCalledWith(event, 0);
    expect(onMediaPlaybackStateChange).toHaveBeenCalledWith("video-1", { time: 24 });
    expect(onMediaPlaybackStateChange).toHaveBeenCalledWith("video-1", { isPlaying: false });
  });

  it("uses empty image alt text and a video fallback when alt is absent", () => {
    renderGrid({
      mediaItems: [
        { id: "image-1", url: "https://cdn.example.com/image.jpg", type: "image" },
        { id: "video-1", url: "https://cdn.example.com/video.mp4", type: "video" },
      ],
    });

    expect(screen.getByAltText("")).toHaveAttribute("alt", "");
    expect(mockPostVideoPlayer).toHaveBeenCalledWith(
      expect.objectContaining({ alt: "Post video" })
    );
  });
});
