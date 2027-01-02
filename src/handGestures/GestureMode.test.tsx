import { fireEvent, render } from "@solidjs/testing-library";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GestureModeButton, GestureModePanel, useGestureMode } from "./GestureMode";

const track = { stop: vi.fn() };
const camera = () => {
  Object.defineProperty(navigator, "mediaDevices", {
    value: { getUserMedia: async () => ({ getTracks: () => [track] }) },
    configurable: true,
  });
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
};

function App() {
  const gestures = useGestureMode({
    hotkey: "h",
    loadDetector: async () => ({ detect: () => null, close: () => {} }),
  });
  return (
    <>
      <GestureModeButton gestures={gestures} />
      <GestureModePanel gestures={gestures} />
    </>
  );
}

afterEach(() => vi.restoreAllMocks());

describe("gesture mode in an app", () => {
  const panel = () => document.querySelector(".sui-gesture-panel");
  const key = (k: string) => fireEvent.keyDown(document.body, { key: k });

  it("opens and closes from the icon", async () => {
    camera();
    const { getByRole } = render(() => <App />);
    const icon = getByRole("button", { name: "Hand gestures (h)" });
    expect(panel()).toBeNull();
    fireEvent.click(icon);
    await vi.waitFor(() => expect(panel()?.querySelector("video")).not.toBeNull());
    fireEvent.click(icon);
    expect(panel()).toBeNull();
  });

  it("opens from its key, closes on Escape, and releases the camera when the app goes", async () => {
    camera();
    const { unmount } = render(() => <App />);
    key("h");
    await vi.waitFor(() => expect(panel()).not.toBeNull());
    key("Escape");
    expect(panel()).toBeNull();
    track.stop.mockClear();
    key("h");
    await vi.waitFor(() => expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(2));
    unmount();
    expect(track.stop).toHaveBeenCalled();
  });
});
