import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { I18nProvider } from "../../../shared/contexts/I18nContext";
import FeedVideoPlayer from "./FeedVideoPlayer";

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

describe("FeedVideoPlayer", () => {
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

  it("renderiza el video con source, poster y controles", () => {
    const onVideoElement = jest.fn();

    renderPlayer({ onVideoElement });

    const video = getVideo();
    expect(video).toHaveAttribute("src", "https://cdn.local/video.mp4");
    expect(video).toHaveAttribute("poster", "https://cdn.local/poster.jpg");
    expect(screen.getByTestId("feed-video-controls")).toBeInTheDocument();
    expect(onVideoElement).toHaveBeenCalledWith(video);
  });

  it("play/pause actualiza controles y notifica estado", async () => {
    const onPlayStateChange = jest.fn();
    renderPlayer({ onPlayStateChange });

    fireEvent.click(screen.getByRole("button", { name: "Reproducir video" }));

    expect(HTMLMediaElement.prototype.play).toHaveBeenCalled();
    expect(await screen.findByRole("button", { name: "Pausar video" })).toBeInTheDocument();

    fireEvent.play(getVideo());
    expect(onPlayStateChange).toHaveBeenCalledWith(true);

    fireEvent.click(screen.getByRole("button", { name: "Pausar video" }));

    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalled();
    expect(await screen.findByRole("button", { name: "Reproducir video" })).toBeInTheDocument();

    fireEvent.pause(getVideo());
    expect(onPlayStateChange).toHaveBeenCalledWith(false);
  });

  it("mute/unmute conserva volumen y estado del video", async () => {
    renderPlayer();
    const video = getVideo();

    fireEvent.click(screen.getByRole("button", { name: "Silenciar video" }));

    await waitFor(() => {
      expect(video.muted).toBe(true);
    });
    expect(screen.getByRole("button", { name: "Activar sonido" })).toBeInTheDocument();
    expect(screen.getByText("0%")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Activar sonido" }));

    await waitFor(() => {
      expect(video.muted).toBe(false);
    });
    expect(screen.getByRole("button", { name: "Silenciar video" })).toBeInTheDocument();
    expect(screen.getByText("72%")).toBeInTheDocument();
  });

  it("muestra progreso formateado y permite seek con callback externo", async () => {
    const onTimeSync = jest.fn();
    renderPlayer({ onTimeSync });
    const video = getVideo();

    defineVideoMetadata(video, { duration: 125 });
    fireEvent.loadedMetadata(video);

    await screen.findByText("2:05");
    expect(screen.getByText("0:00")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Barra de progreso/i), {
      target: { value: "40" },
    });

    expect(video.currentTime).toBe(40);
    expect(onTimeSync).toHaveBeenCalledWith(40);
    expect(screen.getByText("0:40")).toBeInTheDocument();
  });

  it("aplica shouldPlay y limpia observers al desmontar", async () => {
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
