// FilePickerButton — one file, several files, and the choice card.
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import {
  FilePickerButton,
  FilesPickerButton,
  FilesPickerCard,
} from "../../src/components/FilePickerButton";
import { ClusterRow } from "../../src/components/Layout";
import { MutedBody, SectionTitle } from "../../src/components/Text";

export const FilePickerButtonShowcase: Component = () => {
  const [said, setSaid] = createSignal("Nothing picked yet.");
  const names = (files: readonly File[]) =>
    setSaid(`Picked: ${files.map((f) => f.name).join(", ")}`);
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>FilePickerButton, FilesPickerButton</SectionTitle>
        <MutedBody>{said()}</MutedBody>
        <div class="file-picker-button-demo">
          <ClusterRow>
            <FilePickerButton
              label="Choose a CSV"
              busyLabel="Reading…"
              accept={[".csv", "text/csv"]}
              onFile={(f) => names([f])}
              onRefused={setSaid}
            />
            <FilesPickerButton
              label="Choose exports"
              busyLabel="Reading…"
              accept={[".zip", ".xlsx"]}
              onFiles={names}
              onRefused={setSaid}
            />
            <FilePickerButton
              label="Choose a CSV"
              busyLabel="Reading…"
              busy
              accept={[".csv"]}
              onFile={(f) => names([f])}
              onRefused={setSaid}
            />
            <FilePickerButton
              label="Choose a CSV"
              busyLabel="Reading…"
              disabled
              accept={[".csv"]}
              onFile={(f) => names([f])}
              onRefused={setSaid}
            />
          </ClusterRow>
        </div>
      </div>
      <div class="example-group">
        <SectionTitle>FilesPickerCard</SectionTitle>
        <div class="file-picker-button-demo">
          <FilesPickerCard
            label="Import files"
            busyLabel="Importing…"
            note="A .zip or .xlsx export."
            accept={[".zip", ".xlsx"]}
            onFiles={names}
            onRefused={setSaid}
          />
        </div>
      </div>
    </div>
  );
};
