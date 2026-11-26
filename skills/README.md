# Skills

Requires Node.js (`npm`/`npx`) and Git. Replace `<agent>` with one or more agent names supported by Skills CLI (for example `codex`, `opencode`, or `github-copilot`, passed as separate arguments like `--agent codex opencode`).

## Personal Skills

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

## Curated Upstream Skills

| Skill                         | Source                              | Purpose                                                                                                            |
| ----------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `karpathy-guidelines`         | `multica-ai/andrej-karpathy-skills` | Shared coding discipline: explicit assumptions, focused changes, and verifiable outcomes.                          |
| `find-skills`                 | `vercel-labs/skills`                | Discover upstream Skills when explicitly seeking additional agent capabilities.                                    |
| `dotnet-best-practices`       | `github/awesome-copilot`            | Apply .NET and C# guidance when working in that stack.                                                             |
| `web-design-guidelines`       | `vercel-labs/agent-skills`          | Review Web UI accessibility, interaction, and interface quality against current guidelines.                        |
| `vercel-react-best-practices` | `vercel-labs/agent-skills`          | Apply React and Next.js performance guidance when working in that stack.                                           |
| `frontend-design`             | `anthropics/skills`                 | Develop intentional visual direction, typography, layout, and interface design for Web UI work.                    |
| `grilling`                    | `mattpocock/skills`                 | Clarify and stress-test plans through rounds of questions and recommendations while leaving decisions to the user. |

Install all curated upstream Skills (or run individual lines as needed):

```sh
npx --yes skills@latest add multica-ai/andrej-karpathy-skills --skill karpathy-guidelines --global --agent <agent> --copy --yes
npx --yes skills@latest add vercel-labs/skills --skill find-skills --global --agent <agent> --copy --yes
npx --yes skills@latest add github/awesome-copilot --skill dotnet-best-practices --global --agent <agent> --copy --yes
npx --yes skills@latest add vercel-labs/agent-skills --skill web-design-guidelines vercel-react-best-practices --global --agent <agent> --copy --yes
npx --yes skills@latest add anthropics/skills --skill frontend-design --global --agent <agent> --copy --yes
npx --yes skills@latest add mattpocock/skills --skill grilling --global --agent <agent> --copy --yes
```

Install [Instructions](../instructions/README.md) separately.
