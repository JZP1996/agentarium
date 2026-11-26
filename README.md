# Agentarium

Personal Skills and shared Instructions for coding agents.

## Requirements

- Node.js (`npm`/`npx`) and Git for Skills.
- Node.js and `curl` for Instructions, plus file-symlink permission on Windows.

## Skills

List or install all personal Skills directly with Skills CLI (replace `<agent>` with one or more target agents such as `codex`, `opencode`, or `github-copilot`):

```sh
npx skills@latest add JZP1996/agentarium --list
npx --yes skills@latest add JZP1996/agentarium --skill '*' --global --agent <agent> --copy --yes
```

See [skills/README.md](skills/README.md) for single-Skill installation and curated upstream Skills.

## Instructions

Install shared rules and link them to selected agents:

```sh
curl -fsSL https://raw.githubusercontent.com/JZP1996/agentarium/HEAD/instructions/install-instructions.sh | bash -s -- --agent <agent>
```

```powershell
& ([scriptblock]::Create((irm https://raw.githubusercontent.com/JZP1996/agentarium/HEAD/instructions/install-instructions.ps1))) -Agent <agent>
```

For multiple agents, use `--agent codex opencode` in Bash/Node.js or `-Agent @("codex", "opencode")` in PowerShell. Add `--preview` / `-Preview` to inspect before installing. See [instructions/README.md](instructions/README.md) for details.
