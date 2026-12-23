import { describe, expect, it } from "vitest";
import { type Box, type NoticeRoom, placeNotice } from "./dialogNotice";

const PHONE = { width: 390, height: 844 };
const notice = { width: 374, height: 90 };
const box = (left: number, top: number, right: number, bottom: number): Box => ({ left, top, right, bottom });
/** Settings on a phone: 90% of the window, so nothing fits beside it. */
const settings: NoticeRoom = {
  window: PHONE,
  dialog: box(19, 42, 371, 802),
  headerEnd: 100,
  footerStart: 802,
  notice,
};

describe("placeNotice", () => {
  it("stands above a small dialog, clear of all of it", () => {
    const at = placeNotice({ window: PHONE, dialog: box(15, 320, 375, 520), headerEnd: 370, footerStart: 460, notice });
    expect(at).toEqual({ left: 8, top: 222 });
  });

  it("stands below a dialog that is near the top", () => {
    const at = placeNotice({ window: PHONE, dialog: box(15, 40, 375, 240), headerEnd: 90, footerStart: 180, notice });
    expect(at.top).toBe(248);
  });

  it("goes under the header of a dialog that fills the window", () => {
    expect(placeNotice(settings)).toEqual({ left: 8, top: 108 });
  });

  it("goes to the other end when the field in use is under the header", () => {
    const at = placeNotice({ ...settings, footerStart: 740, focus: box(40, 120, 200, 160) });
    expect(at.top).toBe(740 - 8 - 90);
  });

  it("keeps to the end edge of a wide dialog, inside it", () => {
    const at = placeNotice({
      window: { width: 1280, height: 900 },
      dialog: box(64, 45, 1216, 855),
      headerEnd: 103,
      footerStart: 855,
      notice: { width: 400, height: 90 },
    });
    expect(at).toEqual({ left: 800, top: 111 });
  });

  it("stays in the window when no place is clear", () => {
    const at = placeNotice({
      window: { width: 844, height: 200 },
      dialog: box(242, 10, 602, 190),
      headerEnd: 60,
      footerStart: 130,
      notice,
    });
    expect(at.top).toBe(102);
  });
});
