# PPTBridge SK Quickstart

This is the shortest path from download to a working PDF or PowerPoint scene in OBS. **PDFs work directly on Windows and macOS, without PowerPoint or a separate PDF reader.**

Prefer to watch? [The 4:42 tutorial on YouTube](https://www.youtube.com/watch?v=Ft_qaUFKMhE) shows the whole setup on a Mac.

## 1. Download The Right ZIP

[GitHub Sponsors · $2 once](https://github.com/sponsors/srdjankotarlic/sponsorships?tier_id=691583) requires a personal account. The invitation can take time. [itch.io · Instant download](https://srdjankotarlic.itch.io/pptbridge-sk?utm_source=github&utm_medium=referral&utm_campaign=pptbridge_sk&utm_content=quickstart) gives you the installer immediately after payment. [Gumroad](https://kotagimna.gumroad.com/l/pptbridge-sk) sends a receipt link.

[Already paid? Open your downloads](https://srdjankotarlic.github.io/pptbridge-sk-obs/#install). The Intel Mac build is separate and unavailable on itch.io. Review [Intel test coverage](qa/INTEL-MACOS-V0514-QA.md) before buying.

| Platform | Download | Status |
| --- | --- | --- |
| Windows 10/11 x64 | [Windows v0.5.10 ZIP](https://srdjankotarlic.github.io/pptbridge-sk-obs/#buy-installers) | Stable |
| Apple Silicon Mac (M-series) | [Apple Silicon v0.5.13 ZIP](https://srdjankotarlic.github.io/pptbridge-sk-obs/#buy-installers) | Stable |

To check your Mac type, open `Apple menu > About This Mac`. Choose the ZIP for your platform from the installer release.

## 2. Install

### Windows

1. Extract the Windows ZIP.
2. Quit OBS if it is open.
3. Double-click `INSTALL.cmd` and approve the administrator prompt.
4. Open OBS Studio 30 or newer.

### macOS

1. Unzip the Mac download.
2. Open `START-HERE-macOS.txt`.
3. Quit OBS if it is open.
4. Double-click `1-Install-PPTBridge-SK.command`.
5. If macOS blocks it, right-click the command and choose `Open`.
6. Let the installer copy the plugin and open OBS.
7. If OBS asks about Safe Mode, choose normal launch so third-party plugins load.

## 3. Add The OBS Sources

In OBS, open the `Sources` panel and click `+`.

Add:

- `PPTBridge SK Slide`
- `PPTBridge SK Presenter`

Use `PPTBridge SK Slide` for the audience feed. Use `PPTBridge SK Presenter` for the speaker monitor or operator preview.

## 4. Select Your Deck

Open each PPTBridge source's properties and select the same presentation file:

- `.pptx` for PowerPoint decks
- `.pdf` for PDF decks on Windows or macOS

**For PDF:** the pages load directly when you choose the file. Fit the Slide source to your scene and use its Next/Previous buttons. For a speaker monitor, use Presenter with the same PDF to see current/next page, timer, and cues. **Skip step 5 and continue to slide control.**

No PowerPoint Live Mode, PDF-reader window, or display capture is needed. See the [PDF-in-OBS guide](https://srdjankotarlic.github.io/pptbridge-sk-obs/guides/pdf-slides-presenter-view-obs.html) for the full workflow.

For `.pptx` live mode, Microsoft PowerPoint must be installed.

## 5. Start PowerPoint Live Mode (PowerPoint Files Only)

On macOS, turn off Stage Manager in `System Settings > Desktop & Dock` before
live mode so the background slideshow remains full-size in OBS. On macOS 26,
use OBS 32.2.2 or newer. These steps are not needed for static PDF rendering.

For PowerPoint decks:

1. Open `PPTBridge SK Slide` properties.
2. Find the highlighted `PowerPoint Live Start / Stop` section.
3. Click `Start / Restart PowerPoint Live Mode`.

By default, OBS opens quietly and does not start PowerPoint until you click `Start / Restart`.
Leave `Auto Recover Live PowerPoint Session` enabled for live shows. After a live capture has worked once, PPTBridge will restart a slideshow that closes unexpectedly. You can still click `Start / Restart PowerPoint Live Mode` to recover manually, or `Reattach Live PowerPoint Window` if PowerPoint is running but OBS lost only the video connection.

Live builds, animations, and embedded video are handled by `PPTBridge SK Slide`. `PPTBridge SK Presenter` stays lightweight and static for notes, next slide, timer, and confidence-monitor layouts.

## 6. Control Slides

Default OBS hotkeys:

- `2` = next slide
- `1` = previous slide

To change them:

1. Open `OBS Settings > Hotkeys`.
2. Search for `PPTBridge SK`.
3. Set `Next Slide` and `Previous Slide`.
4. Click `Apply`.

PPTBridge only accepts normal OBS hotkeys while OBS is the active app, so typing in another app will not move slides.
The OBS entries are `PPTBridge SK: Next Slide` and `PPTBridge SK: Previous Slide`; add your own keys there only if they should control slides while OBS is focused.

## 7. Use A Stage Clicker While Another App Is Focused

If a presenter clicker must work while the operator uses Chrome, OBS, or another app:

1. In OBS, open `Tools > PPTBridge SK: Spotlight/Clicker Capture On/Off`.
2. Use the clicker's normal next/previous buttons. PPTBridge captures `PageDown` for next and `PageUp` for previous by default.
3. If macOS asks, allow OBS in:
   - `System Settings > Privacy & Security > Accessibility`
   - `System Settings > Privacy & Security > Input Monitoring`
4. Restart OBS or toggle the feature again.

You can still add custom bindings in `OBS Settings > Hotkeys` if your presenter sends unusual keys. Plain typing keys and normal left/right arrows are kept free so the operator can still type and navigate while OBS is open.

## 8. Companion Or Stream Deck

For Bitfocus Companion or Stream Deck, avoid keyboard simulation. Use one of these:

- OBS WebSocket `PressInputPropertiesButton`
- PPTBridge local OSC listener

Local OSC:

- enable `Tools > PPTBridge SK: Local OSC Control On/Off`
- send UDP OSC to `127.0.0.1:57130`
- use paths such as `/pptbridge/next` and `/pptbridge/previous`
- use `native-plugin/companion/PPTBridge-SK-Companion-OSC-Template.json` as a Generic OSC starter map
- optional status feedback can send slide number, deck/source name, loading/error state, timer, live state, and cue checked state to `127.0.0.1:57131`

Full guide: [native-plugin/COMPANION-CONTROL.md](native-plugin/COMPANION-CONTROL.md)

## 9. Multiple Decks

For several presentations in one show:

1. Create one OBS scene per deck.
2. Add `PPTBridge SK Slide` to each scene.
3. Add `PPTBridge SK Presenter` for current/next preview, timer, cues, and available PowerPoint notes.
4. Select that scene's `.pdf` or `.pptx` in both sources.
5. PDFs load directly. Start live mode only for PowerPoint decks you want ready.

Hotkeys, OSC, and clicker capture follow the current OBS Program scene.

## 10. If Something Fails

| Problem | First thing to try |
| --- | --- |
| PPTBridge sources do not appear | Restart OBS normally, not Safe Mode; on Windows, run `INSTALL.cmd` again with OBS closed |
| macOS blocks the installer | Right-click the command and choose `Open` |
| Slides do not load | Check the file path and click `Reload Presentation` |
| Selected filename starts with `~$` | This is PowerPoint's temporary lock file, not the deck. Use `Browse` to select the real `.pptx` without that prefix |
| A deck was moved or renamed | Use `Browse` to select its current location in both the Slide and Presenter sources that use it |
| PowerPoint does not start | Confirm Microsoft PowerPoint is installed |
| A live slideshow closed unexpectedly | Wait a few seconds for Auto Recover, then use `Start / Restart` if you intentionally disabled it |
| PowerPoint is live but its OBS video is missing | Click `Reattach Live PowerPoint Window` in source properties |
| Clicker does not work globally | Enable Spotlight/Clicker Capture and grant macOS permissions |
| Notes are missing | Check whether the original `.pptx` actually contains presenter notes |
| Deck is rejected immediately | Confirm it is an existing, readable `.pptx` or `.pdf`; corrupt and unsupported files are rejected with a clear status message |

More help:

- [SETUP-GUIDE.md](SETUP-GUIDE.md)
- [FAQ.md](FAQ.md)
- [SUPPORT.md](SUPPORT.md)
