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
