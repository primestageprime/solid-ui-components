- `SlotCard` reads each slot value reactively. Before, it read the value once
  at mount, so a slot that got its value later (e.g. a status that loads after
  the card) never showed, and a changed value never updated.
