// claimEscape — a part inside a dialog uses Escape for itself, for a while.
//
// A dialog takes Escape in the capture phase, before any handler inside it runs,
// so `stopPropagation` in a field comes too late. While `when` is true the part
// is the top hotkey layer, and Escape is its own.
import { trackedEffect } from "./solid-compat";
import { type Accessor, untrack } from "solid-js";
import {
  allocateHotkeyLayer,
  openHotkeyLayer,
  registerHotkey,
} from "../hooks/hotkeys/hotkeyRegistry";

export const claimEscape = (when: Accessor<boolean>, run: () => void): void => {
  trackedEffect(() => {
    if (!when()) return;
    const layer = allocateHotkeyLayer();
    const close = openHotkeyLayer(layer);
    const release = registerHotkey({
      keys: ["Escape"],
      rank: "modal",
      layer,
      inFields: true,
      run: () => untrack(run),
    });
    return () => {
      release();
      close();
    };
  });
};
