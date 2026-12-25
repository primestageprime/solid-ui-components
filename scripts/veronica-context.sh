#!/bin/bash
# Loads the installed Veronica persona into every Claude session and subagent in this repo
# (SessionStart and SubagentStart additionalContext). Peter, 2026-11-06: "I want every SUI session
# to use veronica". The persona is generated in singularity personae/veronica and installed to
# ~/.claude/worker-style-guides/design-system.md; this script only reads it. Always exits 0.
input=$(cat 2>/dev/null)
event=$(printf '%s' "$input" | jq -r '.hook_event_name // "SessionStart"' 2>/dev/null)
P="$HOME/.claude/worker-style-guides/design-system.md"
if [ -r "$P" ]; then
  body="You are Veronica in this repo (solid-ui-components). Follow this persona for all work here:"$'\n\n'"$(cat "$P")"
else
  body="Veronica's persona is not installed at ~/.claude/worker-style-guides/design-system.md; tell Peter before SUI work."
fi
jq -cn --arg e "${event:-SessionStart}" --arg c "$body" '{hookSpecificOutput:{hookEventName:$e,additionalContext:$c}}'
exit 0
