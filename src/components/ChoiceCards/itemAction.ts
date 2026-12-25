/** One icon button on a card or a row. */
export interface ItemAction {
  /** What it does, as its hover text and its name. When the action is
   *  `disabled`, say why. */
  readonly label: string;
  readonly onClick: () => void;
  readonly disabled?: boolean;
}
