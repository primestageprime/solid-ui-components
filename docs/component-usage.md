# Where our apps use SUI

One section per job a component does for the reader ("navigation tabs", "date
picking"). Each says which SUI components our apps use for that job, how often,
and where. Read it before you pick a component or change one:

- **Picking:** take the one most used for that job, unless yours is different in
  a way the reader would notice.
- **Reviewing:** a component with one or two places is a question. Does it do
  something the common one can't, or did its author not know about the common one?

`docs/usage-manifest.json` is the generated list of imports for every component.
This file is written by hand from a scan. It counts places rather than imports,
and says what each place is for.

To add or refresh a section: scan each app's main branch, list every place the
component is rendered, read the code there to see its job, and update the date.

## Navigation tabs

Scanned 2026-12-21 on the main branch of amygdala-ui, bookclub-ui, diddit-ui,
dside-ui, goose-ui, jtf-ui, roundtuit-ui and thorcasting-ui. goose-ui has none.
Demo pages are left out.

| Component | Go to a page | Switch a panel | Pick a value | All | Apps |
| --- | ---: | ---: | ---: | ---: | ---: |
| SegmentedControl | 0 | 2 | 14 | 16 | 5 |
| PillTabs | 0 | 4 | 11 | 15 | 4 |
| UnderlineTabs | 2 | 7 | 0 | 9 | 4 |
| Hand-made | 4 | 1 | 0 | 5 | 2 |
| BoxedTabs | 0 | 3 | 1 | 4 | 2 |
| BottomTabBar | 3 | 0 | 0 | 3 | 3 |
| TabTray | 0 | 2 | 0 | 2 | 1 |
| AppBar | 1 | 0 | 0 | 1 | 1 |
| OverflowNav | 1 | 0 | 0 | 1 | 1 |
| TabbedSidePanel | 0 | 1 | 0 | 1 | 1 |
| FoldingSegmentedControl | 0 | 0 | 0 | 0 | 0 |
| **All** | 11 | 20 | 26 | 57 | 7 |

SegmentedControl includes SmallSegmentedControl. TabbedSidePanel is
RightDetailTabbedPanel. "Hand-made" is the app's own markup, not SUI.

### What stands out

- UnderlineTabs, PillTabs and BoxedTabs are one component (`Tabs`) with a style
  setting.
- PillTabs picks a value in 11 of its 15 places, which is SegmentedControl's job.
  A screen reader announces those as tabs.
- OverflowNav can fold the current page out of sight. Tabs never does.
- dside-ui has its own copy of OverflowNav, made when SUI 0.33 removed it.

### Where this is going

Decided 2026-12-21. Nothing has moved yet.

- One component, `NavTabs`, for going to a page or switching a panel. It replaces
  OverflowNav, UnderlineTabs, PillTabs and BoxedTabs.
- `SegmentedControl` for picking a value.
- The theme decides whether the current tab is underlined or highlighted. The
  component has no setting for it.

### Go to a page

**UnderlineTabs**, 2 places

- diddit-ui, `src/components/Header.tsx`: The app's pages (navigates to a path)
- roundtuit-ui, `src/components/TabPage.tsx`: The app's pages (navigates to a path)

**Hand-made**, 4 places

- amygdala-ui, `src/pages/explore/LensRail.tsx`: Explore lenses, icon rail
- amygdala-ui, `src/components/nav/StandardNav.tsx`: The app's pages, a Kobalte menu
- amygdala-ui, `src/pages/alarmLabV2/LabNavigation.tsx`: Alarm lab pages, own CSS
- dside-ui, `src/components/OverflowNav.tsx`: A copy of OverflowNav, made when SUI 0.33 removed it

**BottomTabBar**, 3 places

- bookclub-ui, `src/components/Shell.tsx`: Phone: sections at the bottom
- diddit-ui, `src/routes/hud-v1.tsx`: Phone: sections at the bottom
- roundtuit-ui, `src/sections/hud/HudSection.tsx`: Phone: sections at the bottom

**AppBar**, 1 place

- jtf-ui, `src/components/Layout.tsx`: The app's pages, through AppBar

**OverflowNav**, 1 place

- thorcasting-ui, `src/components/AppTopBar.tsx`: The app's pages

### Switch a panel

**SegmentedControl**, 2 places

- diddit-ui, `src/routes/wiki/[slug].tsx`: Read or Changes view
- thorcasting-ui, `src/components/screens/import/ImportSourceTabs.tsx`: Import source: QBO, Pipeline or Payroll

**PillTabs**, 4 places

- bookclub-ui, `src/routes/[club]/books.tsx`: My list or everyone's
- diddit-ui, `src/routes/hud-v1.tsx`: Attention kinds
- jtf-ui, `src/routes/detail/[...id].tsx`: Sections of a vessel call
- jtf-ui, `src/routes/vessel-calls.tsx`: Sections of a vessel call

**UnderlineTabs**, 7 places

- jtf-ui, `src/components/cemsExplorer/CallSheet.tsx`: All calls or pinned calls
- jtf-ui, `src/components/fortnight/FortnightDetailPane.tsx`: Report detail tabs
- jtf-ui, `src/components/fortnight/FortnightReportBody.tsx`: Vessel call content tabs
- roundtuit-ui, `src/components/SettingsModal.tsx`: Settings tabs
- thorcasting-ui, `src/components/settings/SettingsModal.tsx`: Settings tabs, through the app's own Tabs wrapper
- thorcasting-ui, `src/routes/import.tsx`: Import's steps
- thorcasting-ui, `src/components/screens/simpleContractBuilderScreen.tsx`: Contract builder's tabs

**Hand-made**, 1 place

- dside-ui, `src/components/SettingsModal.tsx`: Settings tabs, bare buttons

**BoxedTabs**, 3 places

- jtf-ui, `src/components/fortnight/FortnightReportBody.tsx`: Metric shown in the minute table
- jtf-ui, `src/components/fortnight/FortnightReportBody.tsx`: Metric shown in the missing-data table
- thorcasting-ui, `src/components/screens/import/pipeline/PipelineTab.tsx`: Views of the staged pipeline import

**TabTray**, 2 places

- thorcasting-ui, `src/components/builder/scenariosBottomTabs.tsx`: Scenario builders, folder tabs under the tray
- thorcasting-ui, `src/components/builder/scenariosTabTray.tsx`: Scenario builders, folder tabs over the tray

**TabbedSidePanel**, 1 place

- amygdala-ui, `src/components/layout/TabbedSidePanel.tsx`: Asset detail side panel, vertical strip

### Pick a value

**SegmentedControl**, 14 places

- amygdala-ui, `src/components/v2/AssetCardV2.tsx`: Override state
- bookclub-ui, `src/components/SnackList.tsx`: Snack category
- jtf-ui, `src/components/fortnight/AutomationLauncher.tsx`: Automation tier
- jtf-ui, `src/components/SettingsPanel.tsx`: Theme
- thorcasting-ui, `src/components/fit/LookBackControl.tsx`: Look-back months
- thorcasting-ui, `src/components/subHeader/pageLens.tsx`: Projection horizon
- thorcasting-ui, `src/components/configForm/kindFields.tsx`: A config form choice
- thorcasting-ui, `src/components/screens/simpleContractBuilderScreen/strategiesTab.tsx`: Strategy A to compare
- thorcasting-ui, `src/components/import/BoardPeopleStep.tsx`: Pay per year or per check
- thorcasting-ui, `src/components/screens/simpleContractBuilderScreen/strategiesTab.tsx`: Strategy B to compare
- thorcasting-ui, `src/components/builder/capex/assetCard.tsx`: How an asset is acquired
- thorcasting-ui, `src/components/screens/payrollSimulator/roleChangeDialog.tsx`: Employee or contractor
- thorcasting-ui, `src/components/screens/simplefinAccountsScreen.tsx`: Group accounts by
- thorcasting-ui, `src/components/screens/simpleContractBuilderScreen/capacityTab.tsx`: Capacity strategy

**PillTabs**, 11 places

- amygdala-ui, `src/components/filters/TimeRangeSelector.tsx`: Time range
- bookclub-ui, `src/components/AvatarCard.tsx`: Which avatar to show
- bookclub-ui, `src/routes/[club]/club.tsx`: Setting: winner rule
- bookclub-ui, `src/routes/[club]/club.tsx`: Setting: veto count
- bookclub-ui, `src/routes/[club]/club.tsx`: Setting: veto per year or vote
- bookclub-ui, `src/routes/[club]/club.tsx`: Setting: rating ballots
- bookclub-ui, `src/routes/[club]/reading.tsx`: Reading or listening
- bookclub-ui, `src/routes/[club]/club.tsx`: Setting: chapter rule
- bookclub-ui, `src/components/Shell.tsx`: Club mode (demo persona sheet)
- bookclub-ui, `src/routes/[club]/meeting.tsx`: RSVP: going, maybe, can't
- bookclub-ui, `src/components/Rating.tsx`: Rating is secret or public

**BoxedTabs**, 1 place

- jtf-ui, `src/components/fortnight/FortnightReportBody.tsx`: Which asset of the vessel call

## Drop-down pickers

Scanned 2026-12-21 on the same eight main branches. goose-ui has none. Left out:
demo pages, files nothing imports, and menus that only run actions (PopoverMenu).

| Component | Pick one | Pick one by typing | Pick several | Run an action | All | Apps |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Select | 24 | 0 | 4 | 0 | 28 | 4 |
| Combobox | 0 | 5 | 10 | 1 | 16 | 2 |
| Native select | 12 | 0 | 0 | 1 | 13 | 3 |
| Dropdown | 10 | 0 | 0 | 2 | 12 | 2 |
| CompactDropdown | 6 | 0 | 0 | 0 | 6 | 3 |
| Hand-made | 3 | 0 | 2 | 0 | 5 | 2 |
| MultiSelectFilter | 0 | 0 | 4 | 0 | 4 | 2 |
| EllipsizedSubtleDropdown | 1 | 0 | 0 | 0 | 1 | 1 |
| ScenarioComboBox | 1 | 0 | 0 | 0 | 1 | 1 |
| TitleDropdown | 0 | 0 | 0 | 0 | 0 | 0 |
| InlineSubtleDropdown | 0 | 0 | 0 | 0 | 0 | 0 |
| **All** | 57 | 5 | 20 | 4 | 86 | 7 |

"Native select" is the browser's `<select>`. "Hand-made" is the app's own markup.
A Combobox behind an app's own wrapper is counted at each place the wrapper is used.

### What stands out

- EllipsizedSubtleDropdown, CompactDropdown, TitleDropdown and InlineSubtleDropdown
  are one component (`Dropdown`) with a size and a style setting. No app uses the
  last two directly. TitleDropdown is used inside ScenarioComboBox.
- Dropdown and Select are two separate builds of the same job.
- Every Dropdown variant changes width with the name it shows, so picking resizes
  it. thorcasting-ui's compare pickers fix their width with their own CSS.
- An open Dropdown list is as wide as its trigger, so long names wrap.
- Select reports `null` when the reader picks the item that is already picked.
- Dropdown has no prop for its accessible name. bookclub-ui passes `aria-label` in
  two places and it is dropped.
- Three places use a Dropdown or `<select>` to run an action and never show a value.

### Where this is going

Decided 2026-12-21. `Picker` is in SUI since 0.294.0, and Thorcasting has moved to it
(2026-12-22). The counts below are from before that move.

- One `Picker` for picking one item from a list. It replaces Dropdown, its four
  variants, Select (one) and native selects. The theme decides the look, the place it
  sits decides the size, and the caller passes only data and callbacks.
- PopoverMenu for the three that run an action.
- Combobox stays for typing. ScenarioComboBox stays and uses Picker inside.
- Picking several is a separate review.

### Pick one: places

**Select**, 24 places

- amygdala-ui, `src/components/filters/TimeRangeSelector.tsx`: Production timeframe
- amygdala-ui, `src/components/nav/GroupSelector.tsx`: Asset group, in the app header
- amygdala-ui, `src/pages/alarmLabV2/AssetTimeframePicker.tsx`: Asset
- amygdala-ui, `src/pages/alarms-grid/AlarmsGridShell.tsx`: Sort alarm types
- amygdala-ui, `src/pages/alarms-grid/AlarmsGridShell.tsx`: Sort assets
- amygdala-ui, `src/pages/alarms-real/AlarmsRealLeftPane.tsx`: Alarm type
- amygdala-ui, `src/pages/alarms-real/AlarmsRealLeftPane.tsx`: Asset
- amygdala-ui, `src/routes/alarm-labs/index.tsx`: Alarm type
- amygdala-ui, `src/routes/edge-pivot.tsx`: Row dimension
- amygdala-ui, `src/routes/edge-pivot.tsx`: Column dimension
- amygdala-ui, `src/routes/edge-pivot.tsx`: Time range
- amygdala-ui, `src/routes/explorer.tsx`: Asset
- amygdala-ui, `src/routes/explorer.tsx`: Alarm type
- bookclub-ui, `src/components/ProfileCard.tsx`: Profile color
- jtf-ui, `src/components/SettingsPanel.tsx`: Setting: date format
- jtf-ui, `src/routes/vessel-calls.tsx`: Vessel call
- jtf-ui, `src/routes/violations/explore.tsx`: Asset
- jtf-ui, `src/routes/violations/explore.tsx`: Check
- thorcasting-ui, `src/components/configForm/kindFields.tsx`: A config form's month
- thorcasting-ui, `src/components/configForm/kindFields.tsx`: A config form choice
- thorcasting-ui, `src/components/screens/payrollSimulator/roleChangeDialog.tsx`: A person's new role
- thorcasting-ui, `src/components/screens/simpleContractBuilderScreen/addContractDialog.tsx`: Contract type
- thorcasting-ui, `src/components/screens/simplefinAccountsControls.tsx`: An account's class
- thorcasting-ui, `src/components/settings/teamMembersSection.tsx`: A member's role

**Native select**, 12 places

- amygdala-ui, `src/pages/causeReview/CauseReviewPage.tsx`: Filter: state
- amygdala-ui, `src/pages/explore/lenses/patterns/PatternForm.tsx`: Entry comparison
- amygdala-ui, `src/pages/explore/lenses/patterns/PatternForm.tsx`: Exit comparison
- amygdala-ui, `src/pages/explore/lenses/pivot/PivotPicker.tsx`: Unit of a hold time
- amygdala-ui, `src/pages/v2/FlashbackEdgePanel.tsx`: Filter: type
- amygdala-ui, `src/pages/v2/FlashbackEdgePanel.tsx`: Filter: source
- dside-ui, `src/components/design/brainstorm/FilterBar.tsx`: Filter: claimant
- dside-ui, `src/components/design/brainstorm/FilterBar.tsx`: Sort the todo list
- dside-ui, `src/components/members/MembersPanel.tsx`: A member's role
- dside-ui, `src/components/SettingsModal.tsx`: Space to manage
- dside-ui, `src/components/statementdetail/StatementWorkflowControls.tsx`: Workflow
- thorcasting-ui, `src/components/settings/qboAdminSection.tsx`: QuickBooks environment

**Dropdown**, 10 places

- roundtuit-ui, `src/sections/hud/CreatePanel.tsx`: Project
- roundtuit-ui, `src/sections/planning/ObligationModal.tsx`: Project
- roundtuit-ui, `src/sections/planning/PlanningSection.tsx`: Project
- roundtuit-ui, `src/sections/skills/SkillsSection.tsx`: Project
- roundtuit-ui, `src/sections/threads/NewTopicForm.tsx`: Project
- roundtuit-ui, `src/sections/threads/ReplyForm.tsx`: Kind of reply
- roundtuit-ui, `src/sections/threads/TopicStatusPanel.tsx`: Project to move the topic to
- thorcasting-ui, `src/components/screens/explorePane.tsx`: Lever to explore
- thorcasting-ui, `src/components/settings/displayTab.tsx`: Setting: theme
- thorcasting-ui, `src/components/settings/displayTab.tsx`: Setting: date format

**CompactDropdown**, 6 places

- bookclub-ui, `src/components/PendingMembers.tsx`: An invited member's role
- bookclub-ui, `src/components/RosterTable.tsx`: A member's role
- bookclub-ui, `src/routes/[club]/shelf/index.tsx`: Sort the shelf
- diddit-ui, `src/components/hud2/ObligationsPane.tsx`: Client
- thorcasting-ui, `src/components/scenarioStrip/pickCombos.tsx`: Scenarios to compare
- thorcasting-ui, `src/lib/themeTuner/TunerHeader.tsx`: Saved theme to load

**Hand-made**, 3 places

- amygdala-ui, `src/components/nav/GroupSelector.tsx`: Phone: asset group, in a bottom sheet
- amygdala-ui, `src/components/nav/MobileTimeSelector.tsx`: Phone: time range, in a bottom sheet
- dside-ui, `src/components/DesignNav.tsx`: Space, in the app header

**EllipsizedSubtleDropdown**, 1 place

- thorcasting-ui, `src/components/CompanySwitcher.tsx`: Company, in the app header

**ScenarioComboBox**, 1 place

- thorcasting-ui, `src/components/ScenarioChips.tsx`: Scenario to work on; also saves, resets and renames it

### Pick one by typing: places

**Combobox**, 5 places

- amygdala-ui, `src/pages/alarmLabV2/AddToLabControls.tsx`: Test case, or a new one
- amygdala-ui, `src/pages/explore/lenses/patterns/PatternForm.tsx`: Pattern's metric
- thorcasting-ui, `src/components/configForm/refFields.tsx`: A config form's payee or account
- thorcasting-ui, `src/components/roles/rolePicker.tsx`: A person's role, or a new one
- thorcasting-ui, `src/components/screens/configure/personField.tsx`: A person, or a new one

### Pick several: places

**Select**, 4 places

- amygdala-ui, `src/pages/alarmLabV2/AdditionalMetricsSection.tsx`: Extra metrics
- amygdala-ui, `src/pages/assets/AssetsPage.tsx`: Assets to show
- amygdala-ui, `src/pages/v2/Dashboard.tsx`: Assets to show
- amygdala-ui, `src/pages/v2/Dashboard.tsx`: Alarm types to show

**Combobox**, 10 places

- amygdala-ui, `src/pages/data-quality/DataQualityFilters.tsx`: Filter: assets
- amygdala-ui, `src/pages/data-quality/DataQualityFilters.tsx`: Filter: alarm types
- amygdala-ui, `src/pages/explore/lenses/patterns/PatternForm.tsx`: Pattern form list
- amygdala-ui, `src/pages/explore/lenses/patterns/PatternForm.tsx`: Pattern form list
- amygdala-ui, `src/pages/explore/lenses/patterns/PatternsPicker.tsx`: Assets
- amygdala-ui, `src/pages/explore/lenses/pivot/PivotPicker.tsx`: Assets
- amygdala-ui, `src/pages/explore/lenses/timeframes/TimeframesPicker.tsx`: Assets
- amygdala-ui, `src/routes/edge-pivot.tsx`: Alarm types
- amygdala-ui, `src/routes/edge-pivot.tsx`: Assets
- amygdala-ui, `src/routes/explorer.tsx`: Metrics

**Hand-made**, 2 places

- amygdala-ui, `src/pages/data-quality/FiltersDisclosure.tsx`: Phone: assets
- amygdala-ui, `src/pages/data-quality/FiltersDisclosure.tsx`: Phone: alarm types

**MultiSelectFilter**, 4 places

- amygdala-ui, `src/pages/alarms-grid/AlarmsGridShell.tsx`: Filter: alarm types
- amygdala-ui, `src/pages/alarms/AlarmsLeftPane.tsx`: Filter: alarm types
- amygdala-ui, `src/pages/alarms/AlarmsLeftPane.tsx`: Filter: assets
- thorcasting-ui, `src/components/builder/capex/assetCard.tsx`: Contract types that use an asset

### Run an action: places

**Combobox**, 1 place

- thorcasting-ui, `src/components/screens/import/TriageTab.tsx`: Put the import row in a group, or a new one

**Native select**, 1 place

- dside-ui, `src/components/design/brainstorm/FilterBar.tsx`: Assign the selected items to someone

**Dropdown**, 2 places

- roundtuit-ui, `src/sections/planning/ObligationModal.tsx`: Add a person to the obligation
- roundtuit-ui, `src/sections/planning/PinControl.tsx`: Pin the obligation to a time slot
