// FolderTab — one tab of a TabTray: a square dot in its own colour, then the
// label. The active one is a folder tab. Compose a TabTray for a real bar.
import type { Component } from "solid-js";
import { FolderTab } from "../../src/components/FolderTab";
import { MutedBody, SectionTitle } from "../../src/components/Text";

export const FolderTabShowcase: Component = () => (
	<div class="component-section component-section--full">
		<div class="example-group">
			<SectionTitle>FolderTab</SectionTitle>
			<MutedBody>
				Active, then two inactive tabs (hover brightens the text).
			</MutedBody>
			<div class="folder-tab-demo" role="tablist" aria-label="Folder tabs">
				<FolderTab label="Payroll" color="#2dd4bf" active />
				<FolderTab label="Hourly" color="#a78bfa" />
				<FolderTab label="CapEx" color="#7dd3fc" />
			</div>
		</div>
	</div>
);
