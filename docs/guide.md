# Kovan user guide

[Home](../README.md) · [Türkçe kullanım kılavuzu](guide.tr.md) · [Download](https://github.com/safeapric0t/Kovan/releases/tag/v0.11.0)

## 1. Set up a provider

Extract the Windows x64 archive and keep the files beside Kovan.exe. You need an installed CLI and an account that can use it. Git is required for separate branches, parallel tasks and diff review. JavaScript launchers installed through npm also need Node.js on PATH.

Open a fresh PowerShell window. Check only the tools you intend to use.

```powershell
git --version
codex --version
claude --version
agy --help
```

Open each CLI once to finish sign-in. Launch Kovan and click **EN** if the interface is in Turkish. **Setup → Check accounts** uses login or usage commands. It does not submit a model prompt. If you just installed a CLI, restart Kovan so it sees your new PATH.

In **Team settings**, choose Software, Research or Marketing to fill in roles, then check each tool and model. The first agent manages plans. A team needs at least two agents. They can use the same CLI. The model field accepts a provider model ID or a blank value for the CLI default. Suggestions do not guarantee access.

## 2. Start with a read-only request

Open a trusted repository. Select a single agent in the bottom bar, enter the following and press **Ctrl + Enter**.

> Read README.md. List the setup commands it documents, then stop. Do not edit files or run commands.

This is a request to the agent. Actual permissions come from your CLI configuration. Open **Tasks** to read the result. If you prefer an interactive session, choose **Open terminal** on a card. Press **Esc** to exit a maximized pane. Close manual sessions before starting automated work.

## 3. Choose an execution mode

### Manager-led work

Select **Entire team**, enable **Separate branch** for changes and optionally **Approve each step**. Ask for a small, testable outcome.

> Add a CSV export function to the reporting module. Cover commas, quotes and empty values. Have a second agent review the diff.

Click **Create plan**. Review agent assignments in **Tasks**, edit any instructions and click **Approve and run**. These steps run in order, sharing the same working folder. The next worker receives earlier worker reports, limited to the last 4,000 characters each. A handoff request can add an extra task and a return step after you approve it. Up to four requests can be accepted per job.

### Independent work

Open **Parallel work** at a Git repository root with a commit. Enter separate assignments for 2–6 CLI agents. For example, ask one to implement an export function and another to prepare CSV fixtures from an agreed specification. Each starts at the same committed snapshot. An agent cannot see another worktree's uncommitted implementation through its own checkout.

Click **Start in parallel**. Monitor the map or switch to **Terminals**. The automatic panes show output. For interactive input, use a manual session after the run ends.

![Demo team map showing concurrent work](team.png)

### Chat

Choose an agent, type a question and click **Send**. The selected provider receives the last 12 completed messages, up to 1,800 characters each. You can message another available agent while waiting. Enable automatic handoffs to allow up to two extra CLI calls per message. Busy agents do not queue new requests. Chat prompts ask agents to avoid tools and edits. CLI permissions still apply.

### Claude Web

Choose **Claude Web** as the agent's provider. In **Tasks**, review the prepared text, copy it, open Claude, choose your model and send the text yourself. Paste the response into Kovan and click **Share response**. Claude Web has no direct access to project files through Kovan.

## 4. Review a change

Open **Changes** and select a worktree. Green lines are additions and red lines are deletions. Check the entire patch. **Approve and apply** checks the preview hash, the starting commit and the main working tree before applying an eligible text patch. It does not create a commit.

If the target has local edits, preserve your work first. If HEAD has moved, review and integrate the remaining worktrees manually. The same can happen after committing the first of several parallel patches. Binary files, large patches and certain file modes require manual review. Worktrees and branches stay on disk. Use `git worktree list` to locate them.

Selecting **Project folder** shows changes already on disk. To review before modifying that folder, use **Separate branch** or **Parallel work** from the start.

## 5. Recover from a failure

| Symptom | Next step |
| --- | --- |
| CLI missing | Check PATH in a new terminal, restart Kovan and scan again. |
| Login detected but requests fail | Check model access, provider verification and quota in the CLI. |
| Agent stopped | Review its output and partial edits. Reassign or retry the step in **Tasks**. |
| Google verification requested | Complete verification in Antigravity. Close the terminal and retry. |
| No cost shown | The CLI may not report costs. A dash does not mean free. |
| No update found | Check the repository name and whether a signed stable release exists. Prereleases may not appear in GitHub's latest-release feed. |

A quota fallback is optional. Set it per agent in **Team settings**. A recognized quota error can forward the assignment to that agent once. This may share content with another provider and consume its quota. Changes already written by the first process remain in the folder.

## Data and permissions

- Local project state is saved in plaintext, normally at `%APPDATA%\kovan\workspace.json`. It may contain goals, answers, notes, chat, paths and usage. Kovan retains up to 40 regular jobs, 200 chat messages and 1,000 usage entries per project. Parallel task records are separate.
- **Setup → Local data** lets you export a project record or delete it locally. Exported files can contain sensitive content. Project files, Git branches and provider histories remain separate.
- Automated tasks share relevant goals, project notes and prior reports with selected providers. Parallel assignments include the other assignments. Keep secrets out of prompts, memory and screenshots.
- Worktrees separate files. They do not sandbox CLI processes. Review project trust, CLI permissions and provider policies before opening unfamiliar repositories.
- Updates are optional. The repository is `safeapric0t/Kovan`. Kovan checks the latest release for a signed manifest and verifies the archive before extracting a new copy. Restart to switch. The portable Windows executable is not Authenticode-signed.

[Report a problem](https://github.com/safeapric0t/Kovan/issues/new) with a minimal example and redacted output.
