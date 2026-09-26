import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { I18nProvider } from "@/i18n/I18nContext";
import FeedVideoPlayer from "../PostVideoPlayer";

let resizeObserverInstances = [];
let intersectionObserverInstances = [];
let mediaPaused;

class MockResizeObserver {
  constructor(callback) {
    this.callback = callback;
    this.observe = jest.fn();
    this.disconnect = jest.fn();
    resizeObserverInstances.push(this);
  }
}

class MockIntersectionObserver {
  constructor(callback) {
    this.callback = callback;
    this.observe = jest.fn();
    this.disconnect = jest.fn();
    intersectionObserverInstances.push(this);
  }
}

function renderPlayer(props = {}) {
  return render(
    <I18nProvider>
      <FeedVideoPlayer
        source="https://cdn.local/video.mp4"
        poster="https://cdn.local/poster.jpg"
        alt="Video de prueba"
        {...props}
      />
    </I18nProvider>
  );
}

function getVideo() {
  return screen.getByLabelText("Video de prueba");
}

function defineVideoMetadata(video, overrides = {}) {
  Object.defineProperty(video, "duration", {
    configurable: true,
    value: overrides.duration ?? 125,
  });
  Object.defineProperty(video, "videoWidth", {
    configurable: true,
    value: overrides.videoWidth ?? 1920,
  });
  Object.defineProperty(video, "videoHeight", {
    configurable: true,
    value: overrides.videoHeight ?? 1080,
  });
}

describe("PostVideoPlayer", () => {
  beforeEach(() => {
    resizeObserverInstances = [];
    intersectionObserverInstances = [];
    mediaPaused = true;

    global.ResizeObserver = MockResizeObserver;
    global.IntersectionObserver = MockIntersectionObserver;

    Object.defineProperty(HTMLMediaElement.prototype, "paused", {
      configurable: true,
      get: () => mediaPaused,
    });
    HTMLMediaElement.prototype.play = jest.fn(() => {
      mediaPaused = false;
      return Promise.resolve();
    });
    HTMLMediaElement.prototype.pause = jest.fn(() => {
      mediaPaused = true;
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("renders the video with source, poster and controls", () => {
    const onVideoElement = jest.fn();

    renderPlayer({ onVideoElement });

    const video = getVideo();
    expect(video).toHaveAttribute("src", "https://cdn.local/video.mp4");
    expect(video).toHaveAttribute("poster", "https://cdn.local/poster.jpg");
    expect(screen.getByTestId("post-video-controls")).toBeInTheDocument();
    expect(onVideoElement).toHaveBeenCalledWith(video);
  });

  it("play/pause updates controls and notifies state", async () => {
    const onPlayStateChange = jest.fn();
    renderPlayer({ onPlayStateChange });

    fireEvent.click(screen.getByRole("button", { name: "Play video" }));

    expect(HTMLMediaElement.prototype.play).toHaveBeenCalled();
    expect(await screen.findByRole("button", { name: "Pause video" })).toBeInTheDocument();

    fireEvent.play(getVideo());
    expect(onPlayStateChange).toHaveBeenCalledWith(true);

    fireEvent.click(screen.getByRole("button", { name: "Pause video" }));

    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalled();
    expect(await screen.findByRole("button", { name: "Play video" })).toBeInTheDocument();

    fireEvent.pause(getVideo());
    expect(onPlayStateChange).toHaveBeenCalledWith(false);
  });

  it("mute/unmute keps volume and video status", async () => {
    renderPlayer();
    const video = getVideo();

    fireEvent.click(screen.getByRole("button", { name: "Mute video" }));

    await waitFor(() => {
      expect(video.muted).toBe(true);
    });
    expect(screen.getByRole("button", { name: "Enable sound" })).toBeInTheDocument();
    expect(screen.getByText("0%")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Enable sound" }));

    await waitFor(() => {
      expect(video.muted).toBe(false);
    });
    expect(screen.getByRole("button", { name: "Mute video" })).toBeInTheDocument();
    expect(screen.getByText("72%")).toBeInTheDocument();
  });

  it("shows formatted progress and allows seek with external callback", async () => {
    const onTimeSync = jest.fn();
    renderPlayer({ onTimeSync });
    const video = getVideo();

    defineVideoMetadata(video, { duration: 125 });
    fireEvent.loadedMetadata(video);

    await screen.findByText("2:05");
    expect(screen.getByText("0:00")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Video progress bar/i), {
      target: { value: "40" },
    });

    expect(video.currentTime).toBe(40);
    expect(onTimeSync).toHaveBeenCalledWith(40);
    expect(screen.getByText("0:40")).toBeInTheDocument();
  });

  it("applies shouldPlay and cleans observers on unmount", async () => {
    const { rerender, unmount } = renderPlayer({ shouldPlay: false });

    rerender(
      <I18nProvider>
        <FeedVideoPlayer
          source="https://cdn.local/video.mp4"
          poster="https://cdn.local/poster.jpg"
          alt="Video de prueba"
          shouldPlay
        />
      </I18nProvider>
    );

    await waitFor(() => {
      expect(HTMLMediaElement.prototype.play).toHaveBeenCalled();
    });

    rerender(
      <I18nProvider>
        <FeedVideoPlayer
          source="https://cdn.local/video.mp4"
          poster="https://cdn.local/poster.jpg"
          alt="Video de prueba"
          shouldPlay={false}
        />
      </I18nProvider>
    );

    await waitFor(() => {
      expect(HTMLMediaElement.prototype.pause).toHaveBeenCalled();
    });

    const resizeObserver = resizeObserverInstances[0];
    const intersectionObserver = intersectionObserverInstances[0];
    unmount();

    expect(resizeObserver.disconnect).toHaveBeenCalled();
    expect(intersectionObserver.disconnect).toHaveBeenCalled();
  });
});
