import { type Component, Show } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { onMount } from "../../src/internal/solid-compat";
import { Portal } from "@solidjs/web";
import {
  ToastList,
  ToastRegion,
  showToast,
  toaster,
  type ToastHandle,
} from "../../src/components/Toast";
import { Toast } from "../../src/components/Toast/Toast";
import {
  GhostButton,
  OutlinedButton,
  PrimaryButton,
  SecondaryButton,
} from "../../src/components/Button";
import { Row } from "../../src/components/Layout/Row";
import { Stack } from "../../src/components/Layout/Stack";
import { NarrowStack } from "../../src/components/Layout";
import { Text } from "../../src/components/Text/Text";

export const ToastShowcase: Component = () => {
  const [lastHandle, setLastHandle] = createSignal<ToastHandle | null>(null);
  const [mounted, setMounted] = createSignal(false);

  onMount(() => setMounted(true));

  const remember = (handle: ToastHandle) => {
    setLastHandle(handle);
    return handle;
  };

  const showInfo = () =>
    remember(
      showToast({
        title: "Info toast",
        description: "Something happened worth noting.",
        variant: "info",
      }),
    );

  const showSuccess = () =>
    remember(
      showToast({
        title: "Saved",
        description: "Changes committed successfully.",
        variant: "success",
      }),
    );

  const showWarning = () =>
    remember(
      showToast({
        title: "Warning",
        description: "Your session expires in 5 minutes.",
        variant: "warning",
      }),
    );

  const showError = () =>
    remember(
      showToast({
        title: "Network error",
        description: "Could not reach the server. Please try again.",
        variant: "error",
      }),
    );

  const showTitleOnly = () =>
    remember(
      showToast({
        title: "Copied to clipboard",
        variant: "success",
      }),
    );

  const showWithActions = () =>
    remember(
      showToast({
        title: "Unsaved changes",
        description: "Your work will be lost if you leave this page.",
        variant: "warning",
        actions: [
          {
            label: "Save",
            variant: "primary",
            onClick: () => console.log("save clicked"),
          },
          {
            label: "Discard",
            variant: "secondary",
            onClick: () => console.log("discard clicked"),
          },
        ],
      }),
    );

  const showPersistent = () =>
    remember(
      showToast({
        title: "Persistent notice",
        description: "Stays until you dismiss it.",
        variant: "info",
        persistent: true,
      }),
    );

  const showLongDuration = () =>
    remember(
      showToast({
        title: "Long-lived toast",
        description: "Auto-dismisses after 20 seconds.",
        variant: "info",
        duration: 20_000,
      }),
    );

  const dismissLast = () => {
    const handle = lastHandle();
    if (handle) handle.dismiss();
  };

  const clearAll = () => toaster.clear();

  return (
    <div class="component-section">
      <h2>Toast — Primitive (Depth 0)</h2>
      <p class="text-meta">
        Owns CSS (Toast.css). Kobalte-backed toast with four variants
        (info/success/warning/error), optional description, actions, and
        persistent mode. Ships as a base `Toast` plus `ToastRegion` +
        `ToastList` curried atomics for mounting, a typed `showToast` wrapper
        over kobalte's imperative `toaster`, and a raw `toaster` re-export for
        `update` / `clear` / `promise` edge cases.
      </p>

      <div class="example-group">
        <h3>Variants (show programmatically)</h3>
        <NarrowStack>
          <div class="text-meta">
            Each button calls{" "}
            <code>{`showToast({ variant, title, description })`}</code>.
          </div>
          <Row gap="sm" wrap>
            <PrimaryButton onClick={showInfo}>Info</PrimaryButton>
            <PrimaryButton onClick={showSuccess}>Success</PrimaryButton>
            <PrimaryButton onClick={showWarning}>Warning</PrimaryButton>
            <PrimaryButton onClick={showError}>Error</PrimaryButton>
          </Row>
        </NarrowStack>
      </div>

      <div class="example-group">
        <h3>Title-only (no description)</h3>
        <NarrowStack>
          <div class="text-meta">
            Lightweight confirmation — description is optional.
          </div>
          <OutlinedButton onClick={showTitleOnly}>
            Show title-only
          </OutlinedButton>
        </NarrowStack>
      </div>

      <div class="example-group">
        <h3>With actions</h3>
        <NarrowStack>
          <div class="text-meta">
            Actions auto-dismiss the toast on click (unless `persistent`).
          </div>
          <OutlinedButton onClick={showWithActions}>
            Show with actions
          </OutlinedButton>
        </NarrowStack>
      </div>

      <div class="example-group">
        <h3>Persistent</h3>
        <NarrowStack>
          <div class="text-meta">
            No auto-dismiss and no progress bar — user must close manually.
          </div>
          <Row gap="sm">
            <OutlinedButton onClick={showPersistent}>
              Show persistent
            </OutlinedButton>
            <GhostButton onClick={dismissLast}>Dismiss last</GhostButton>
          </Row>
        </NarrowStack>
      </div>

      <div class="example-group">
        <h3>Long duration</h3>
        <NarrowStack>
          <div class="text-meta">
            `duration: 20_000` overrides the region default.
          </div>
          <OutlinedButton onClick={showLongDuration}>
            Show 20s toast
          </OutlinedButton>
        </NarrowStack>
      </div>

      <div class="example-group">
        <h3>Stack of toasts</h3>
        <NarrowStack>
          <div class="text-meta">
            Show several in a row to see them stack in the region.
          </div>
          <Row gap="sm">
            <SecondaryButton
              onClick={() => {
                showInfo();
                showWarning();
                showError();
              }}
            >
              Fire 3 toasts
            </SecondaryButton>
            <GhostButton onClick={clearAll}>Clear all</GhostButton>
          </Row>
        </NarrowStack>
      </div>

      <div class="example-group">
        <h3>Declarative mount — `ToastRegion` + `ToastList`</h3>
        <Stack gap="xs">
          <Text variant="body">
            These curried atomics ship with styling baked in. Mount once near
            the app root (inside a `Portal` so they escape clipped parents) and
            call `showToast(...)` anywhere. Callers that genuinely need `Root` /
            `Title` / `Description` directly can import `@kobalte/core/toast` —
            already an installed peer.
          </Text>
          <pre class="code-block">
            {`import { Portal } from "solid-js/web";
import { ToastRegion, ToastList } from "solid-ui-components";

<Portal>
  <ToastRegion limit={10}>
    <ToastList />
  </ToastRegion>
</Portal>`}
          </pre>
        </Stack>
      </div>

      <div class="example-group">
        <h3>Toast region with dismiss-all button — `showDismissAll`</h3>
        <Stack gap="xs">
          <Text variant="body">
            Pass `showDismissAll` to `ToastRegion` to render a "Dismiss all"
            button under the list. The button calls `toaster.clear()` and is
            hidden by CSS (`:has(li)`) whenever the list is empty, so it never
            shows for a region with zero toasts. This region is what the
            showcase actually mounts below — fire a few toasts above to see the
            button surface.
          </Text>
          <pre class="code-block">
            {`import { Portal } from "solid-js/web";
import { ToastRegion, ToastList } from "solid-ui-components";

<Portal>
  <ToastRegion limit={10} showDismissAll>
    <ToastList />
  </ToastRegion>
</Portal>`}
          </pre>
        </Stack>
      </div>

      <Show when={mounted()}>
        <Portal>
          <ToastRegion limit={5} showDismissAll>
            <ToastList />
          </ToastRegion>
        </Portal>
      </Show>
    </div>
  );
};
