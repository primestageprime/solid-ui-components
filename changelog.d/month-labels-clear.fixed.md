- **The month labels of `ScrubChart` never run into each other.** Every tick mark
  stays. When the labels do not fit, the chart keeps the labels of the smallest
  calendar stride that clears (every 2nd, 3rd, 6th or 12th month, counted from
  January), so January and its year always keep their label and a pan does not
  reshuffle them. Weeks, quarters and years follow the same rule. Every chart on
  the same plot lock draws the same labels. Where all labels fit, nothing changes.
