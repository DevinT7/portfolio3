/**
 * Spotify's iFrame API (https://developer.spotify.com/documentation/embeds/references/iframe-api):
 * a Spotify player embed the page can drive. Logged-out listeners hear a preview; logged-in ones,
 * the full track. Browsers only allow sound after a click, so play only from one.
 */
export type PlaybackUpdate = { playingURI: string; isPaused: boolean; isBuffering: boolean; duration: number; position: number };

export type EmbedController = {
  loadUri(uri: string, preferVideo?: boolean, startAt?: number, theme?: string): void;
  play(): void;
  pause(): void;
  resume(): void;
  togglePlay(): void;
  destroy(): void;
  addListener(event: "ready", handler: () => void): void;
  addListener(event: "playback_update", handler: (e: { data: PlaybackUpdate }) => void): void;
};

type IFrameAPI = {
  createController(
    element: HTMLElement,
    options: { uri?: string; width?: number | string; height?: number | string },
    callback: (controller: EmbedController) => void,
  ): void;
};

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: IFrameAPI) => void;
  }
}

let api: Promise<IFrameAPI> | null = null;

/** Loads the API script once per page; resolves when Spotify calls back. */
export function loadSpotifyApi(): Promise<IFrameAPI> {
  api ??= new Promise((resolve) => {
    window.onSpotifyIframeApiReady = resolve;
    const s = document.createElement("script");
    s.src = "https://open.spotify.com/embed/iframe-api/v1";
    s.async = true;
    document.body.appendChild(s);
  });
  return api;
}
