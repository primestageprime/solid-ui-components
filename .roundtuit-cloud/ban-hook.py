#!/usr/bin/env python3
"""PreToolUse hook of a cloud session (roundtuit #275): refuse what the banned-actions table refuses.

The dispatcher puts this file and `bans.json` (the table's ON rows as they were at the start, with the deny list's
production sites) on the session's brief branch. Exit 2 refuses the call; so does any failure here. Outside a cloud
session it does nothing."""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
# Fixed, whatever the table says: a cloud session pushes its own branch and nothing else.
PUSH = re.compile(r"\bgit(?:\s+-C\s+\S+)?\s+push\b([^;&|\n]*)")
UNSAFE = re.compile(r"--force|\s-f\b|--delete|--mirror|--all|[\s:+/](main|master)(?![\w-])")


def refuse(why):
    print("Refused: %s. This is a limit: report it, do not work around it." % why, file=sys.stderr)
    sys.exit(2)


def banned(command, table):
    for ban in table["bans"]:
        if ban["production_site"]:
            runs = any(re.search(r"(?<![\w-])%s(?![\w-])" % re.escape(c), command) for c in table["commands"])
            if not (runs and any(re.search(s, command, re.I) for s in table["sites"])):
                continue
        if re.search(ban["pattern"], command, re.I):
            return ban["name"]
    return None


def main():
    if os.environ.get("CLAUDE_CODE_REMOTE") != "true":
        return
    call = json.load(sys.stdin)
    tool = call["tool_name"]
    given = call.get("tool_input") or {}
    if tool.startswith("mcp__"):
        refuse("connectors and MCP servers are not part of a cloud topic")
    if tool in ("Edit", "Write", "MultiEdit", "NotebookEdit"):
        path = str(given.get("file_path") or given.get("notebook_path") or "")
        folder = os.path.basename(HERE)
        if re.search(r"(^|/)\.claude/", path) or (folder + "/" in path and not path.endswith("/result.md")):
            refuse("an agent does not edit its own guardrails")
    if tool == "Bash":
        command = str(given.get("command", ""))
        with open(os.path.join(HERE, "bans.json")) as f:
            table = json.load(f)
        own = re.compile(r"(?<![\w/-])%s(?![\w/-])" % re.escape(table["branch"]))
        for args in PUSH.findall(command):
            if UNSAFE.search(args) or not own.search(args):
                refuse("a cloud session pushes only its own branch (%s), by name and never by force" % table["branch"])
        name = banned(command, table)
        if name:
            refuse("banned action '%s'" % name)


try:
    main()
except SystemExit:
    raise
except Exception as e:  # fail closed
    refuse("the ban hook failed (%s)" % e)
