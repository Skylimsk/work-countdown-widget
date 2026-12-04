# Workday 3

A small Windows widget that counts down your workday, with an F1 car that races along it.

<p>
  <img src="docs/countdown-window.png" alt="Countdown window with the F1 car" width="260">
  &nbsp;
  <img src="docs/ai-music-window.png" alt="AI and music window" width="260">
</p>

**What it does**

- ⏱ Counts down to the start of work, lunch and home time
- 🏎 Shows an F1 car that drives while you work and stops at breaks
- 🤖 Shows how much Claude, Codex and Antigravity usage you have left
- ☕ Keeps your PC awake during work hours
- 🔔 Reminds you to take a break, with a "Box, box" radio call
- 🎵 Controls Spotify

---

## Install

1. Download **`WorkCountdownWidgetSetup.exe`** from the [latest release](https://github.com/Skylimsk/work-countdown-widget/releases/latest).
2. Run it. If Windows says it protected your PC, click **More info → Run anyway**. (The installer isn't signed.)

You need **Windows** and **Python** (the Claude and Spotify parts use it).

---

## The two windows

| Window | Shows |
|---|---|
| **Countdown** | The time left, the F1 car and the Start / Lunch / Home stages |
| **AI and music** | AI usage cards and the Spotify player |

Move or hide each window on its own. If the AI and music window is gone, click **▤** on the countdown or use the tray menu.

Prefer one window? Turn off **Settings → Appearance → Separate countdown window**.

### Buttons

| Button | Does |
|---|---|
| ☕ | Turn Caffeine on or off |
| ▤ | Show or hide the AI and music window |
| ♫ | Open your Spotify library |
| ⚙ | Open Settings |
| − | Hide the window (bring it back from the tray icon) |

---

## The F1 car

| When | The car |
|---|---|
| Working | Drives. The further it goes, the closer you are to home time |
| Lunch | Stops in the **PIT** box |
| Break reminder | Pits with **BOX BOX** for a minute, and you hear a "Box, box" radio call |
| Before work | Waits on the grid |
| After work | Waits at the chequered flag |
| Day off | Parks in the garage and shows when your next shift starts |

<img src="docs/rest-day.png" alt="Rest day: the car parked in the garage" width="260">

---

## Features

**⏱ Countdown.** Set your hours, lunch and workdays in *Settings → Work & overtime*. Night shifts work too. After work, press **Start overtime** to see the overtime pay you're earning.

**🤖 AI usage.** One card at a time, changing every few seconds. A card shows while its app is open; you can set it to always show or hide instead. Press **Refresh** to update straight away, for example after a limit reset.

| Card | Needs |
|---|---|
| Claude | Signed in to Claude Desktop or Claude Code |
| Codex / ChatGPT | The Codex desktop app, signed in |
| Antigravity | Antigravity open |

**☕ Caffeine.** Stops your PC from sleeping during work hours, then turns itself off. It can also stop the screen saver and lock screen. This doesn't keep you "online" in Teams.

**🔔 Break reminders.** Every 30 minutes (you can change this), a notification and a "Box, box" call remind you to stand up. Try the sound with **Play "Box, box"** in *Settings → System & alerts*.

**🎵 Spotify.** Play, pause, skip and see what's next. Open the library to play your playlists, liked songs or an artist. Controlling playback needs **Spotify Premium**.

**💗 TWICE.** TWICE songs change the widget's colours and play fun effects. Turn them off in *Settings → Music*.

---

## Settings

| Tab | What you can change |
|---|---|
| Appearance | Theme, size, opacity, F1 car, one or two windows |
| Work & overtime | Work hours, lunch, workdays, overtime pay |
| Caffeine | When to keep the PC awake |
| AI workspace | Which AI cards to show |
| Music & fan effects | Spotify and TWICE effects |
| System & alerts | Start with Windows, break reminders, "Box, box" sound |
| Diagnostics & backup | Connection details, export or import your settings |

Everything stays on your PC. Exported settings never include sign-in tokens.

---

## Something not working?

| Problem | Try this |
|---|---|
| AI and music window is missing | Click **▤** on the countdown, or use the tray menu |
| Claude says no sign-in found | Open Claude Desktop (or run `claude`) and sign in |
| Claude shows an old number | Click **Refresh** on the card |
| Claude shows **Cached** | The last check failed; the card shows the last good number and retries by itself |
| An AI card is missing | Open its app, or set the card to **Always show** in Settings |
| No "Box, box" voice | Check that a Windows voice is installed (*Windows Settings → Time & language → Speech*) |
| Spotify buttons do nothing | Open Spotify and pick a device in the library. Needs Premium |

---

<details>
<summary><b>For developers</b></summary>

### Commands

```bash
npm install
npm start                # run from source
npm test                 # unit tests
npm run test:ui          # Electron smoke test with sample data (screenshots in dist/verification)
npm run build            # → dist/win-unpacked/WorkCountdownWidget.exe
npm run build:installer  # → dist/installer/WorkCountdownWidgetSetup.exe
```

Builds are unsigned. `npm run obfuscate` writes a separate copy to `dist/obfuscated`.

### Project layout

```
src/        App windows, services and AI providers
  core/     Settings, schedule, F1 car views, AI visibility, Caffeine, Spotify and TWICE logic
scripts/    Build, packaging and smoke-test scripts
tests/      Unit tests
docs/       README screenshots
```

### How some parts work

- **Overtime pay:** hours × hourly pay × multiplier (default 1.5×). Hourly pay is your hourly rate, or monthly salary ÷ (workdays per month × hours per day).
- **Claude usage** is checked at most every 5 minutes, because Anthropic rate-limits it. **Refresh** skips the wait (at most every 30 s). The card looks for sign-ins in Claude Desktop's data folder and in `~/.claude/.credentials.json`, and skips any that are expired or rate limited.
- **"Box, box"** is spoken once by Windows text-to-speech, saved in your settings folder, and played through a radio filter.
- **TWICE colours:** songs titled like `Song (SANA, JIHYO, TZUYU)` rotate through those members' colours. Sources: [JYP](https://twice.jype.com/Mobile/NoticeView?AnSeq=5676&NoticeNumber=31), [Oricon](https://www.oricon.co.jp/special/69842/).

</details>
