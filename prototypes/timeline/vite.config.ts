// The page itself is the app's file (thorcasting-ui
// src/components/screens/timeline/page/); this mock-up draws it with SUI
// staging. UI_PAGE names that folder in your app checkout; the default is a
// thorcasting-ui checkout beside this repo.
import { resolve } from "node:path";
import { appPageConfig } from "../page-kit/vite.page";

const appPage = process.env.UI_PAGE ?? resolve(__dirname, "../../../thorcasting-ui/src/components/screens/timeline/page");
export default appPageConfig(__dirname, { name: "timeline-page", appPage });
