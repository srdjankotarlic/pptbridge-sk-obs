# PPTBridge SK for OBS Setup Guide

**Created by Srđan Kotarlić** | Windows v0.5.10 / Apple Silicon v0.5.13

For the fastest install path, start with [QUICKSTART.md](QUICKSTART.md). To see every click first, [watch the 3:11 tutorial on YouTube](https://www.youtube.com/watch?v=DnbcBvMHVzM). This guide is the fuller walkthrough for setup, controls, multiple decks, and troubleshooting.

## What This Is

PPTBridge SK for OBS is a native OBS plugin that adds two real source types:

- `PPTBridge SK Slide`
- `PPTBridge SK Presenter`

Use it when you want:

- direct PDF pages in OBS without PowerPoint, a PDF reader, or desktop capture
- a clean PDF or PowerPoint feed in Program
- a separate current/next preview, timer, cue list, and available PowerPoint notes on a stage monitor
- slide control from OBS hotkeys, source buttons, Companion, local OSC, or a show-control surface
- OBS to open quietly until you choose to start PowerPoint

The official PPTBridge SK installers support Windows 10/11 x64 and Apple Silicon macOS.

## Requirements

You need:

- Windows 10/11 x64 or Apple Silicon macOS 12+
- OBS Studio 30 or newer, 64-bit
- at least one `.pptx` or `.pdf` file
- desktop Microsoft PowerPoint for PowerPoint files and live mode; PDF decks do
  not require PowerPoint

Recommended:

- install Microsoft PowerPoint only if you need PowerPoint files and their live features
- download the package that matches your platform from the
  [Download and Install table](README.md#download-and-install)

## Install The Plugin

[GitHub Sponsors · $2 once](https://github.com/sponsors/srdjankotarlic/sponsorships?tier_id=691583) requires a personal account. The invitation can take time. [itch.io · Instant download](https://srdjankotarlic.itch.io/pptbridge-sk?utm_source=github&utm_medium=referral&utm_campaign=pptbridge_sk&utm_content=setup_guide) gives you the installer immediately after payment. [Gumroad](https://kotagimna.gumroad.com/l/pptbridge-sk) sends a receipt link.

[Already paid? Open your downloads](https://srdjankotarlic.github.io/pptbridge-sk-obs/#install). The Intel Mac build is separate and unavailable on itch.io. Review [Intel test coverage](qa/INTEL-MACOS-V0514-QA.md) before buying.

### Windows 10/11 x64

1. Download and extract the
   [Windows v0.5.10 ZIP](https://srdjankotarlic.github.io/pptbridge-sk-obs/#buy-installers)
2. Quit OBS if it is open
3. Double-click `INSTALL.cmd` and approve the administrator prompt
4. Open OBS Studio 30 or newer

Full Windows details: [native-plugin/INSTALL-Windows.md](native-plugin/INSTALL-Windows.md)

### macOS

1. Download and unzip the right ZIP for your Mac:
   - [Apple Silicon v0.5.13 stable](https://srdjankotarlic.github.io/pptbridge-sk-obs/#buy-installers)
2. Quit OBS if it is open
3. Open `START-HERE-macOS.txt`
4. Double-click `1-Install-PPTBridge-SK.command`
5. If macOS blocks the command, right-click it and choose `Open`
6. Let the installer copy the plugin and open OBS
7. If OBS asks about Safe Mode, choose normal launch so third-party plugins load

### macOS Manual Fallback

Copy `pptbridge-obs.plugin` into:

```text
~/Library/Application Support/obs-studio/plugins/
```

Then restart OBS.

## Add The Sources In OBS

After restart:

1. Open OBS
2. In `Sources`, click `+`
3. Add `PPTBridge SK Slide`
4. Add `PPTBridge SK Presenter`
5. Point both sources to the same `.pptx` or `.pdf`

Recommended setup:

- `PPTBridge SK Slide` in the program scene
- `PPTBridge SK Presenter` in the stage/confidence scene

## Present A PDF Without PowerPoint

After installation, select a `.pdf` in `PPTBridge SK Slide`. Pages are rendered directly by the platform PDF engine on Windows or macOS; no PDF-reader window or PowerPoint session is opened. Fit the source to the intended audience scene, then check Next/Previous, First/Last, and Black Screen.

For a confidence monitor, add `PPTBridge SK Presenter` to a separate scene and select the same PDF. Its current/next-page preview, timer, and cue list let the operator or speaker follow the deck while the audience sees only the clean Slide source. Keep the Presenter scene out of the audience output.

Use source buttons, focused OBS hotkeys, optional clicker capture, or Companion / local OSC for navigation. For several PDFs, use one Program scene per deck. PowerPoint startup controls and the macOS Stage Manager workaround do not apply to PDF rendering.

PDF is useful for static conference slides, training pages, agendas, diagrams, or a backup export of a deck. It displays exported pages; it does not restore PowerPoint animations, embedded video/audio, or speaker notes from an ordinary PDF. Check the exact file, page order, small text, and output fit before the event. Windows requires an unprotected PDF.

Full walkthrough: [PDF slides with a presenter view in OBS](https://srdjankotarlic.github.io/pptbridge-sk-obs/guides/pdf-slides-presenter-view-obs.html).

## Set Up Hotkeys

1. Open `Settings > Hotkeys`
2. Search for `PPTBridge SK`
3. Bind:
   - `PPTBridge SK: Next Slide`
   - `PPTBridge SK: Previous Slide`
   - `PPTBridge SK: Toggle Black Screen`
   - optional `First Slide` and `Last Slide`

Safe default mapping:

- next = `2`
- previous = `1`

PPTBridge only acts on those hotkeys while OBS is the active app. You can bind
different keys or a clicker in OBS, but typing in another app will not move the
presentation.
If you want `PageDown`/`PageUp` only while OBS is focused, add them to
`PPTBridge SK: Next Slide` and `PPTBridge SK: Previous Slide` in
`Settings > Hotkeys`.

For a Logitech Spotlight or another stage clicker that must work while the
operator uses Chrome, OBS, or another app, enable:

`Tools > PPTBridge SK: Spotlight/Clicker Capture On/Off`

This captures common presenter remote keys globally, routes them to the
PPTBridge source in the current OBS program scene, and suppresses those captured
keys from the focused app. It works for PPTX live mode and PDF/cached decks. If
macOS asks, allow OBS in `System Settings > Privacy & Security > Accessibility`
and `Input Monitoring`, then restart OBS or toggle the feature again.

Out of the box it captures `PageDown` for next and `PageUp` for previous.
You can still bind supported custom PPTBridge hotkeys in OBS Settings if your
clicker sends unusual keys. Plain typing keys, Space, Return, Tab, Delete, and
normal left/right arrows are deliberately excluded from global capture so the
operator can continue typing and navigating while OBS is open.

## PowerPoint Startup And Shutdown

`PPTBridge SK Slide` source properties include the PowerPoint lifecycle controls:

| Control | What it does |
|---|---|
| `Start / Restart PowerPoint Live Mode` | Opens PowerPoint if needed, starts the slideshow only when you click it, and recovers if the slideshow window was closed |
| `Auto Start PowerPoint When OBS Opens` | Starts the slideshow automatically when OBS loads the source |
| `Auto Recover Live PowerPoint Session` | Restarts a slideshow that closes unexpectedly after the live capture was working |
| `Close PowerPoint Slideshow When OBS Closes` | Closes the live slideshow when OBS quits |
| `Stop PowerPoint Live Mode` | Stops the live slideshow without quitting OBS from the highlighted `PowerPoint Live Start / Stop` group |
| `Reattach Live PowerPoint Window` | Recreates the OBS video connection when PowerPoint is still live but the captured window is missing |
| `PowerPoint Resize Behavior` | Keeps OBS locked to its canvas or lets OBS follow the PowerPoint window shape |
| `Lock OBS Size Against PPT Resize` | Keeps the OBS output stable while you shrink the PowerPoint window on your desktop |
| `Follow Current PPT Window Size` | Makes the OBS output intentionally follow the current PowerPoint window shape |

Default behavior is manual. Leave `Auto Start PowerPoint When OBS Opens` off if
you want OBS to open quietly, then click `Start / Restart PowerPoint Live Mode`
only when you are ready.
If the PowerPoint slideshow window was closed but PowerPoint itself is still
open, click the same `Start / Restart PowerPoint Live Mode` button to
reattach/restart the live session.

Default resize behavior is locked. Use `Lock OBS Output Size` for live shows so
the PowerPoint window can be made smaller on the desktop without changing the
program feed in OBS.

## Multiple Decks In Multiple Scenes

Use this setup when one show has several different presentations:

1. Create one OBS scene per presentation.
2. In each scene, add `PPTBridge SK Slide` for the audience/program output.
3. Add `PPTBridge SK Presenter` for the presenter/confidence view if needed.
4. Select the same `.pptx` in that scene's slide and presenter sources.
5. Click `Start / Restart PowerPoint Live Mode` for each deck you want ready.
6. Change OBS scenes during the show.

PPTBridge identifies each live PowerPoint session by the exact selected deck path
(or its fallback copy), not by whichever PowerPoint window is currently active.
This lets several PPTX decks stay open at the same time while the current OBS
program scene controls the right deck.

## Presenter Workflow

Typical live workflow:

1. Scene A sends `PPTBridge SK Slide` to stream / projector / switcher
2. Scene B sends `PPTBridge SK Presenter` to the speaker monitor
3. The speaker changes slides using the clicker
4. OBS hotkeys move the active presentation

For Companion or Stream Deck control, avoid keyboard simulation. Use OBS
WebSocket or PPTBridge's local OSC listener so slide control still works when
another app has keyboard focus.

## What The Presenter View Shows

- current slide
- next slide preview
- presenter notes
- running timer
- black screen badge when enabled

## Presenter Customization

`PPTBridge SK Presenter` source properties include layout presets for balanced,
large-preview, large-notes, compact, and confidence-monitor views. You can also
adjust the split between the main slide and the right presenter panel, slide
preview fit/fill/crop behavior, preview scale and position, notes font size,
notes zoom, notes text position, and the split between next-slide preview and
notes. The presenter source also lets you choose a background color, add a
background image or logo, show a compact cue list, and export that cue list as
a `.txt` file from source properties.

PowerPoint builds, animations, and embedded video are shown through
`PPTBridge SK Slide`. `PPTBridge SK Presenter` stays lightweight and static for
notes, next slide, timer, and layout customization. Live-video presenter
preview is postponed until it can be verified without adding crash risk.

## Current Limitations

- true live PowerPoint mode is the preferred path for builds, animations, and embedded media on macOS
- presenter notes appear only when the `.pptx` actually contains notes pages
- PDF decks do not require PowerPoint, but they do not contain live PowerPoint animations or embedded media playback
- for strict OBS control over locally monitored PowerPoint audio, use the pro routing guide in `native-plugin/PRO-AUDIO-MODE.md`

## Troubleshooting

On macOS 26 (Tahoe), use OBS Studio 32.2.2 or newer. We reproduced UI/shutdown
crashes with OBS 32.1.1 and its older Qt runtime on this system; the plugin
installer does not update OBS itself.

For live PowerPoint animation and video in the background, turn off Stage
Manager in `System Settings > Desktop & Dock`. With Stage Manager enabled,
PPTBridge shows the current slide preview while PowerPoint is in the background.
The slideshow and navigation controls keep running. PDF decks work with either
setting.

On macOS, the static PPTX preview cache is checked against the contents of both
the presentation and its exported PDF. After replacing a PPTX at the same path,
click `Reload Presentation` to load the replacement. Unchanged files reuse the
cache; damaged cache files are exported again. Caches from older builds without
content verification are exported once on their first load after this update.

| Problem | What to do |
|---|---|
| Plugin does not appear in OBS | Restart OBS normally, not Safe Mode |
| Slides do not load | Confirm the `.pptx` or `.pdf` exists and try `Reload Presentation` |
| PowerPoint live mode does not start | Confirm Microsoft PowerPoint is installed and allowed to open the deck |
| Clicker does not move slides | Enable `Tools > PPTBridge SK: Spotlight/Clicker Capture On/Off` and grant macOS permissions if prompted. For unusual clickers, also bind the clicker's keys in OBS Hotkeys |
| Notes are missing | Check whether presenter notes exist inside the original `.pptx` |

## Public Release Notes

For public sharing, use the native plugin release asset:

- `native-plugin/release/pptbridge-obs-macos-apple-silicon.zip`

The legacy Python script remains in this repo only as historical reference.
