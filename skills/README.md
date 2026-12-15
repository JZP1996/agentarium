# Skills

Requires Node.js (`npm`/`npx`) and Git. Replace `<agent>` with one or more agent names supported by Skills CLI (for example `codex`, `opencode`, or `github-copilot`, passed as separate arguments like `--agent codex opencode`).

## Global Personal Skills

List available personal Skills in this repository:

```sh
npx skills@latest add JZP1996/agentarium --list
```

Install all personal Skills globally as copies:

```sh
npx --yes skills@latest add JZP1996/agentarium --skill '*' --global --agent <agent> --copy --yes
```

Install a single personal Skill by name:

```sh
npx --yes skills@latest add JZP1996/agentarium --skill <skill-name> --global --agent <agent> --copy --yes
```

Keep `'*'` quoted so the shell does not expand it. Avoid `--all`, which also broadens agent selection. Windows and WSL installations are separate.

## Optional Project Skills

Run only the commands you need from the project or workspace root.

```sh
# UI design
npx --yes skills@latest add anthropics/skills --skill frontend-design --project --agent <agent> --copy --yes

# Accessibility and usability reviews
npx --yes skills@latest add vercel-labs/agent-skills --skill web-design-guidelines --project --agent <agent> --copy --yes

# React and Next.js performance
npx --yes skills@latest add vercel-labs/agent-skills --skill vercel-react-best-practices --project --agent <agent> --copy --yes
```

## Search for Skills

Search by keyword without installing a Skill:

```sh
npx skills@latest find <query>
```

Install [Instructions](../instructions/README.md) separately.
