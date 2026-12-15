<div align="center">

# Kovan

**Codex, Claude Code and Antigravity CLI in one Windows workspace.**

[Download v0.11.0 beta](https://github.com/safeapric0t/Kovan/releases/tag/v0.11.0) · [User guide](docs/guide.md) · [Türkçe](README.tr.md) · [Report a bug](https://github.com/safeapric0t/Kovan/issues/new)

Windows x64 &nbsp; · &nbsp; English / Türkçe &nbsp; · &nbsp; [MIT](LICENSE)

</div>

[![Kovan in action. Select the preview to download the English video](docs/media/Kovan-EN.webp)](https://github.com/safeapric0t/Kovan/releases/download/v0.11.0/Kovan-EN.mp4)

**28-second tour** · [English MP4](https://github.com/safeapric0t/Kovan/releases/download/v0.11.0/Kovan-EN.mp4) · [Türkçe MP4](https://github.com/safeapric0t/Kovan/releases/download/v0.11.0/Kovan-TR.mp4) · [English subtitles](docs/media/Kovan-EN.srt) · [Türkçe altyazı](docs/media/Kovan-TR.srt)

*Demo session with simulated terminal output. AI narration by ElevenLabs. [View the full workspace screenshot](docs/workspace.png).*

## Try it on a small change

Say you want to add CSV export to a reports page. One agent can work on the writer while another builds a set of test fixtures from the same starting commit. You can watch both terminals, inspect each patch and decide what reaches your project.

| What you want to do | Where to go |
| --- | --- |
| Talk directly to an installed CLI | **Terminals** opens interactive sessions side by side. |
| Review a plan before the team starts | **Create plan** lets you edit assignments and approve the sequence. |
| Split independent tasks across 2–6 agents | **Parallel work** gives each agent a separate Git worktree. |
| Ask one agent to consult another | **Chat** supports up to two optional follow-up calls per message. |
| Inspect a patch before applying it | **Changes** shows the diff and checks the target for local edits. |
| Pick models and optional quota fallbacks | **Team settings** keeps those choices under your control. |

<details>
<summary>See the team map</summary>

![Kovan organization view showing two active agents in a demo session](docs/team.png)

Select an agent to focus its terminal. The map shows activity and recent handoffs.

</details>

## Get started

1. Download **[Kovan-0.11.0-win-x64.zip](https://github.com/safeapric0t/Kovan/releases/download/v0.11.0/Kovan-0.11.0-win-x64.zip)**. Extract the entire archive and run **Kovan.exe**. The portable executable does not have a Windows Authenticode signature.
2. Install and sign in to at least one supported CLI. Use **EN** in the top bar for English, then **Setup → Check accounts**. A detected login does not guarantee model access.
3. In **Team settings**, assign installed tools to your agents. You can use one provider for the whole team. Leave the model blank to use its CLI default.
4. Open a trusted project. For a first run, choose a single agent and ask it to summarize the README. For code changes, start with **Separate branch** in a Git repository with a commit.

**Before sending a task:** CLIs can read files, run commands and use your provider quota. Direct sessions work in the selected project. Worktrees separate changes but do not sandbox a process. [Read about data sharing and permissions](docs/guide.md#data-and-permissions).

## Provider support

| Provider | How it connects |
| --- | --- |
| Codex | Local `codex` CLI |
| Claude Code | Local `claude` CLI with an eligible account |
| Antigravity | Local `agy` CLI with an eligible Google account |
| Claude Web | Manual copy and paste through **Tasks**. No browser automation. |

## Build and test

Use Windows x64, Node.js 24 and Git. From the repository root run

```powershell
npm ci
npm test
npm start
```

Run `npm run smoke` for the desktop flow with local test providers. Run `npm run pack` to build the portable folder in `release/`. See the [Windows CI template](docs/windows.yml.example) and [release notes](RELEASE.md).

## Beta scope

The Windows package has been tested with local CLI fixtures and temporary Git repositories. A live Codex planning request succeeded during development. Google verification blocked the Antigravity step. The full multi-provider workflow still needs real-account testing. Some provider messages and task instructions may appear in Turkish.

[Open an issue](https://github.com/safeapric0t/Kovan/issues/new) with your Windows build, CLI version, reproduction steps and expected result. Remove tokens, account details, private paths and project content first.

Kovan is an independent project. Provider accounts, subscriptions and CLI licenses are separate.
