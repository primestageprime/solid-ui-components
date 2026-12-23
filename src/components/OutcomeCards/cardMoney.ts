// cardMoney — how a forecast card writes money: "$708k", "+$23.2k/mo". One
// decimal below $100k and none above it, so the figures stay short and near
// one length. It takes the "k" and the minus sign of the chart's money axis.
import { formatGroupedNumber } from "../../internal/format/number";

const size = (thousands: number): string =>
  thousands >= 999.5
    ? `${formatGroupedNumber(thousands / 1000, 2)}M`
    : `${formatGroupedNumber(thousands, thousands >= 100 ? 0 : 1)}k`;

/** A balance, from cents: "$708k", "−$3.5k". */
export const cardMoney = (cents: number): string =>
  `${cents < 0 ? "−" : ""}$${size(Math.abs(cents) / 100_000)}`;

/** A change a month, from cents, always with its sign: "+$23.2k/mo". */
export const cardMonthly = (cents: number): string =>
  `${cents > 0 ? "+" : ""}${cardMoney(cents)}/mo`;
