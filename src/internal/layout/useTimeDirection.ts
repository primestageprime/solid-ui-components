import type { Accessor } from "solid-js";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import {
  PHONE_MEDIA_QUERY,
  timeDirection,
  type TimeDirection,
} from "./timeDirection";

/** The direction a time view draws in: what the caller asked, else down on a
 *  phone and right on anything wider. */
export function useTimeDirection(
  asked: Accessor<TimeDirection | undefined>,
): Accessor<TimeDirection> {
  const isPhone = useMediaQuery(PHONE_MEDIA_QUERY);
  return () => timeDirection(isPhone(), asked());
}
