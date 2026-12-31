import type { Accessor } from "solid-js";
import { createContext, useContext } from "../solid-compat";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import {
  PHONE_MEDIA_QUERY,
  timeDirection,
  type TimeDirection,
} from "./timeDirection";

/** What the views around this one ask for, set by `TimeDirectionDefault`. */
export const TimeDirectionContext = createContext<
  Accessor<TimeDirection | undefined>
>(() => undefined);

/** The direction a time view draws in: what the caller asked, else what the
 *  nearest `TimeDirectionDefault` asks, else down on a phone and right on
 *  anything wider. */
export function useTimeDirection(
  asked: Accessor<TimeDirection | undefined>,
): Accessor<TimeDirection> {
  const isPhone = useMediaQuery(PHONE_MEDIA_QUERY);
  const around = useContext(TimeDirectionContext);
  return () => timeDirection(isPhone(), asked() ?? around());
}
