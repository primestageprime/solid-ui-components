// ============================================
// PayRow/RowNameField — Composite (Depth 2)
// Tags: shows:field, shows:text, does:type, does:edit, data:text, role:control
// A two-line row's name while it is renamed (`nameEditor`). The field stands
// on the name: same place, same type. It takes focus with the text selected.
//
// The text typed so far, unseen, gives the field its width, so a badge after
// the name stays where it is when a rename starts or ends.
// ============================================
import { ownedRef, createSignal } from "../../internal/solid-compat";
import { type Component, untrack } from "solid-js";
import { Dynamic } from "@solidjs/web";
import { onMount } from "../../internal/solid-compat";
import { NameInput } from "../Inputs";
import { RowNameLabel, RowPersonLabel } from "../Text";
import { FieldBox, FieldGhost, FieldOverlay } from "./columns";
import { renameOf } from "./rename";

export interface RowNameFieldProps {
  /** The name as it is now. */
  name: string;
  /** Enter or blur, with a new name: trimmed, not empty, not the old one. */
  onSave: (name: string) => void;
  /** The name stays: Escape, or Enter or blur with no new name. */
  onCancel: () => void;
}

/** The rename field for `StackedRolePayRow` and `StackedGroupPayRow`. It calls
 *  `onSave` or `onCancel`, once; the caller then takes it away. */
export const RowNameField: Component<RowNameFieldProps> = (p) => <NameField {...p} look="row-name" />;

/** The same over a person's name under a role's (`personEditor`), in that name's own type. */
export const RowPersonField: Component<RowNameFieldProps> = (p) => <NameField {...p} look="row-person" />;

const GHOST = { "row-name": RowNameLabel, "row-person": RowPersonLabel } as const;

const NameField: Component<RowNameFieldProps & { look: keyof typeof GHOST }> = (p) => {
  const before = untrack(() => p.name);
  const [text, setText] = createSignal(before);
  let field: HTMLInputElement | undefined;
  let done = false;
  // The field also loses focus when it leaves the page.
  const finish = (typed: string | null): void => {
    if (done) return;
    done = true;
    const name = typed === null ? null : renameOf(before, typed);
    if (name === null) p.onCancel();
    else p.onSave(name);
  };
  const onKey = (e: KeyboardEvent): void => {
    if (e.isComposing) return; // Enter or Escape for an input method
    if (e.key !== "Enter" && e.key !== "Escape") return;
    e.preventDefault();
    e.stopPropagation(); // Escape does not also close the dialog round the row
    finish(e.key === "Enter" ? text() : null);
  };
  onMount(() => {
    if (field === undefined) return;
    field.addEventListener("keydown", onKey);
    field.focus();
    field.select();
    // Focus shows the end of a long name; the row showed its start.
    field.scrollLeft = 0;
  });
  return (
    <FieldBox>
      <FieldGhost aria-hidden="true">
        <Dynamic component={GHOST[p.look]}>{text() || before}</Dynamic>
      </FieldGhost>
      <FieldOverlay>
        <NameInput
          look={p.look}
          aria-label={`New name for ${before}`}
          value={before}
          ref={ownedRef((el: HTMLInputElement) => (field = el))}
          onInput={(e) => setText(e.currentTarget.value)}
          onBlur={() => finish(text())}
        />
      </FieldOverlay>
    </FieldBox>
  );
};
