// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// ThemedInput — Atomic (Depth 1)
// Tags: shows:field, shows:text, does:type, does:edit, data:text, role:control
// Owns CSS (ThemedInputs.css), no component imports.
// Styled text input with optional label.
// ============================================
import { type Component, createUniqueId } from "solid-js";
import type { JSX } from "@solidjs/web";
import { splitProps, classText } from "../../internal/solid-compat";
import { GrowColumn } from "../Layout/variants";
import "./ThemedInputs.css";
import { type AutofillProps, noAutofillTextAttrs } from "./noAutofill";

export interface ThemedInputProps
  extends JSX.InputHTMLAttributes<HTMLInputElement>,
    AutofillProps {
  label?: string;
}

export const ThemedInput: Component<ThemedInputProps> = (props) => {
  const [local, others] = splitProps(props, [
    "label",
    "class",
    "id",
    "autofill",
  ]);

  const generatedId = createUniqueId();
  const inputId = () => local.id ?? generatedId;

  const classes = () => {
    const classList = ["themed-input"];
    if (local.class) classList.push(classText(local.class));
    return classList.join(" ");
  };

  // The field column (label above input, growing in a form row) is composed
  // from the GrowColumn Layout variant; the label keeps its own margin-bottom.
  return (
    <GrowColumn class="themed-input-group">
      {local.label && (
        <label class="themed-input-label" for={inputId()}>
          {local.label}
        </label>
      )}
      <input
        {...noAutofillTextAttrs({
          autofill: local.autofill,
          autocomplete: others.autocomplete || undefined,
          type: others.type || undefined,
        })}
        id={inputId()}
        class={classes()}
        {...others}
      />
    </GrowColumn>
  );
};
