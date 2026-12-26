<img src="docs/assets/icon-512.png" width="200" height="200" alt="PPTBridge SK logo">

# PPTBridge SK

[![PPTBridge SK running inside OBS with clean Slide and Presenter sources](docs/assets/pptbridge-obs-3200.webp)](https://srdjankotarlic.github.io/pptbridge-sk-obs/#demo)

**Present PDFs and live PowerPoint decks directly in OBS. Send clean slides to your audience while the presenter sees the current slide, what comes next, and the timer. PDFs run on Windows and macOS without PowerPoint or a separate PDF reader.**

[Anleitung auf Deutsch – PowerPoint und PDF in OBS mit separater Referentenansicht präsentieren](https://srdjankotarlic.github.io/pptbridge-sk-obs/de/)

By **[Srdjan Kotarlic](https://github.com/srdjankotarlic)**, live event director and software developer.

Built for and used in real live-event production. PPTBridge SK is an independent third-party plugin and is not affiliated with the OBS Project.

Windows x64 [v0.5.10 stable](https://srdjankotarlic.github.io/pptbridge-sk-obs/#buy-installers) · macOS Apple Silicon [v0.5.13 stable](https://srdjankotarlic.github.io/pptbridge-sk-obs/#buy-installers) · OBS Studio 30+

[Try the free two-slide speaker notes check](https://srdjankotarlic.github.io/guides/obs-powerpoint-speaker-notes/) with your current OBS setup. Record both slides and play the recording back to check what the audience sees.

**Official installers for Windows x64 and Apple silicon Mac**

1. **[GitHub Sponsors · $2 once](https://github.com/sponsors/srdjankotarlic/sponsorships?tier_id=691583)** — use your personal GitHub account. Your download invitation may take some time to arrive.
2. **[itch.io · Instant download](https://srdjankotarlic.itch.io/pptbridge-sk?utm_source=github&utm_medium=referral&utm_campaign=pptbridge_sk&utm_content=readme)** — get your files as soon as payment is confirmed. No GitHub account or invitation needed.
3. [Gumroad](https://kotagimna.gumroad.com/l/pptbridge-sk) — another option if neither checkout works for you.

You pay for the official prebuilt installers. The [native OBS plugin](native-plugin/LICENSE) is GPL-2.0-or-later. The repository also contains [MIT-licensed code](LICENSE). You can [build from source](BUILDING.md) for free.

[![Watch the PPTBridge tutorial on YouTube](docs/assets/tutorial-thumbnail.jpg)](https://www.youtube.com/watch?v=Ft_qaUFKMhE)

**[Watch the full tutorial, 4:41](https://www.youtube.com/watch?v=Ft_qaUFKMhE)**: install, slide and presenter sources, notes, clicker, animations, PDFs and Stream Deck.

PPTX files require desktop PowerPoint. PDFs work without Office. [5-minute quickstart](QUICKSTART.md) · [Watch the 20-second demo](https://srdjankotarlic.github.io/pptbridge-sk-obs/#demo)

## Why I charge for the official installers

I started PPTBridge SK as an open-source project and made the first installers available for free. As more people started using it, I spent more of my own time testing Windows and Mac builds, investigating OBS and PowerPoint compatibility, and fixing issues that show up during real productions.

Charging once for the official installers helps me keep doing that work. Your payment supports ongoing testing, fixes, and research into better ways to run PDF and PowerPoint presentations in OBS. The source code remains public.

## Present PDFs Directly In OBS

![A PDF page in OBS Studio: the presenter view in Preview and the clean page in Program](docs/assets/pptbridge-pdf-3200.webp)

[Send your speaker a three-page camera and caption check](docs/guest-check/) in English or German. A remote viewer can test the room codes on a phone before the talk.

**Have a PDF deck? You can use PPTBridge SK without installing PowerPoint.** Open the PDF as a native OBS source, navigate its pages, and keep the desktop and PDF-reader controls out of the audience feed.

- **Clean pages for the audience:** use `PPTBridge SK Slide` in your stream, recording, or projector scene. No display capture, PDF-reader window, or manual export of every page to an image is needed.
- **A separate view for the operator or speaker:** `PPTBridge SK Presenter` can show the current page, next page, timer, and cue list. Select the same PDF in both sources.
- **Page control from OBS:** next, previous, first, last, and blackout, plus optional clicker capture or Companion / local OSC control.
- **Windows and macOS:** PDF rendering uses the operating system's PDF engine. PowerPoint Live Mode is not needed for PDFs.

Useful for conference slide decks, training material, agendas, diagrams, and a static PDF backup of a presentation. Keep the exported page layout and operate the show from OBS without opening the authoring app.

**Quick setup:** install the plugin → add `PPTBridge SK Slide` → select your `.pdf` → fit it to the scene → change pages with the source buttons. Add `PPTBridge SK Presenter` in a separate confidence-monitor scene if needed.

PDF playback displays static pages. Use the original PowerPoint deck for live animations, click-builds, embedded media, or embedded speaker notes. Ordinary PDF exports do not carry those notes into the presenter view.

**[Open the PDF-in-OBS guide](https://srdjankotarlic.github.io/pptbridge-sk-obs/guides/pdf-slides-presenter-view-obs.html)** · [PDF questions](FAQ.md#can-i-use-pdf-files)

## Download and Install

Choose one option. If you already paid, use your original purchase link or invitation.

1. **[GitHub Sponsors](https://github.com/sponsors/srdjankotarlic/sponsorships?tier_id=691583)** — wait for the invitation and accept it with the personal account you used to pay. Then [open your downloads](https://github.com/protimer-downloads/pptbridge-installers/releases/latest).
2. **[itch.io · Instant download](https://srdjankotarlic.itch.io/pptbridge-sk?utm_source=github&utm_medium=referral&utm_campaign=pptbridge_sk&utm_content=install)** — download on the confirmation page immediately after payment or use the link in your receipt.
3. [Gumroad](https://kotagimna.gumroad.com/l/pptbridge-sk) — if you use this alternative, keep the download link in your receipt.

| Platform | Installer | Status |
| --- | --- | --- |
| Apple Silicon Mac | v0.5.13 ZIP | Stable, locally runtime-tested |
| Windows 10/11 x64 | v0.5.10 ZIP | Stable, runtime-tested PowerPoint and native PDF workflows |

**Intel Mac owners** should check the [Intel test coverage and requirements](qa/INTEL-MACOS-V0514-QA.md). The itch.io file list does not include an Intel installer.

Already bought through GitHub? Sign in with the account that accepted the invitation and open [your downloads](https://github.com/protimer-downloads/pptbridge-installers/releases/tag/installers-v1).

### Install on macOS

1. Download and unzip the ZIP for your Mac.
2. Quit OBS, then open `START-HERE-macOS.txt`.
3. Double-click `1-Install-PPTBridge-SK.command`.
4. If macOS blocks it, right-click the installer and choose `Open`.
5. Let the installer copy the plugin and open OBS. Choose normal launch if OBS offers Safe Mode.

The stable ZIP contains only the plugin, installer, start file, user README, Companion guide/template, and OSC helper needed to install and use PPTBridge SK.

### Install on Windows

1. Download and extract the Windows x64 ZIP.
2. Double-click `INSTALL.cmd`.
3. Open OBS Studio 30+. Install desktop Microsoft PowerPoint only if you use PowerPoint files.
4. Add `PPTBridge SK Slide` from the Sources `+` menu.

Windows supports live PowerPoint, native PDF decks, Presenter, animations, embedded media/audio, multiple decks, nested Program-scene clicker routing, resize-safe capture, and legacy `.ppt` files. PDFs open directly through the built-in Windows PDF engine, with no PowerPoint or separate PDF application required.

## Your First Deck

1. Add `PPTBridge SK Slide` to the audience/program scene.
2. Add `PPTBridge SK Presenter` to the stage-monitor or operator scene.
3. Select the same `.pptx` or `.pdf` file in both sources.
4. For animated `.pptx` playback, open either source's properties and click `Start / Restart PowerPoint Live Mode`.
5. Control the deck with OBS hotkeys, source buttons, a stage clicker, Companion, or local OSC.

PDF decks render directly on Windows and macOS and do not require PowerPoint. Desktop Microsoft PowerPoint is required only for PowerPoint files and their live animations, click-builds, video, and audio.

## Two Sources, One Deck

![The clean slide for the audience next to the presenter view with the next slide, notes and timer](docs/assets/pptbridge-two-views-3200.webp)

| OBS source | What it shows | Put it here |
| --- | --- | --- |
| `PPTBridge SK Slide` | Clean PDF pages or PowerPoint slides; animations/video in PowerPoint live mode | Program scene, projector, stream, or recording |
| `PPTBridge SK Presenter` | Current/next page or slide, timer, cue list, and available PowerPoint notes | Speaker monitor, confidence monitor, or operator preview |

The presenter view is rendered by PPTBridge inside OBS. It is not a screen capture of PowerPoint Presenter View, so it can be resized, cropped, and customized like a normal OBS source.

## What It Solves

- Displays PDF pages directly in OBS without PowerPoint, a PDF-reader window, or desktop capture.
- Keeps the desktop, PowerPoint chrome, and presenter notes out of the audience feed.
- Keeps OBS output stable when the desktop PowerPoint window is moved or resized.
- Shows notes, the next slide, timer, and cues on a separate confidence monitor.
- Loads a static preview first while notes and media metadata finish in the background.
- Supports multiple open decks and routes controls to the deck in the current Program scene.
- Prevents normal typing and left/right arrows from moving slides accidentally.
- Routes supported embedded media audio through the `PPTBridge SK Slide` source.
- Recovers or reattaches a live slideshow without restarting the whole OBS session.

## PowerPoint Live Mode

![Source settings in OBS: a PowerPoint deck with the Live Mode buttons, and a PDF with page buttons](docs/assets/pptbridge-settings-3200.webp)

**macOS:** turn off Stage Manager in `System Settings > Desktop & Dock` for
live animation and video while working in other apps. With Stage Manager on,
PPTBridge shows the current slide preview when PowerPoint is in the background.
Use OBS 32.2.2 or newer on macOS 26. On macOS 27, use OBS 33.0.1 or newer.
[macOS troubleshooting notes](SETUP-GUIDE.md#troubleshooting).

`PPTBridge SK Slide` and `PPTBridge SK Presenter` expose a highlighted **PowerPoint Live Start / Stop** group when a `.pptx` deck is selected.

| Control | What it does |
| --- | --- |
| `Start / Restart PowerPoint Live Mode` | Opens PowerPoint if needed, starts the slideshow, or recovers a closed live session |
| `Stop PowerPoint Live Mode` | Stops the slideshow without quitting OBS |
| `Auto Start PowerPoint When OBS Opens` | Optionally starts the slideshow when OBS loads the source |
| `Auto Recover Live PowerPoint Session` | Restarts a slideshow that closes unexpectedly after live capture was working |
| `Close PowerPoint Slideshow When OBS Closes` | Optionally cleans up the slideshow when OBS quits |
| `PowerPoint Resize Behavior` | Locks OBS to its canvas or follows the live window shape |
| `Reattach Live PowerPoint Window` | Rebuilds the OBS capture connection without restarting OBS |

Manual startup is the production-safe default. Extra next commands on the final slide are ignored so PowerPoint stays open in OBS at the end of the deck.

## Slide Control

| Method | Best for |
| --- | --- |
| OBS hotkeys | Operator control while OBS is focused |
| Source-property buttons | Setup and quick testing |
| Spotlight/Clicker Capture | A stage remote while the operator works in another app |
| Bitfocus Companion / Stream Deck | Dedicated show-control surfaces |
| Local OSC | Companion, QLab, TouchDesigner, or custom control systems |

Default focused OBS hotkeys are `2` for next and `1` for previous. Normal left/right arrows remain free. PPTBridge ignores those OBS hotkeys while another app has keyboard focus.

For a physical presenter remote, enable `Tools > PPTBridge SK: Spotlight/Clicker Capture On/Off`. It captures `PageDown` and `PageUp` by default, routes them to the PPTBridge source in the current Program scene, and leaves ordinary typing keys alone.

Enable local OSC from `Tools > PPTBridge SK: Local OSC Control On/Off`. Commands listen on `127.0.0.1:57130`:

- `/pptbridge/next`
- `/pptbridge/previous`
- `/pptbridge/first`
- `/pptbridge/last`
- `/pptbridge/black`
- `/pptbridge/reload`

OSC feedback can report current/total slide, titles, timer, deck/file/source names, loading or error state, live status, black-screen state, and cue checked state on port `57131`. A ready-to-import Generic OSC template is included in the package and repository.

## Multiple Decks

Create one OBS scene per deck and add that deck's Slide/Presenter sources to it. Start each `.pptx` you want ready, then switch Program scenes during the show. Hotkeys, OSC, and clicker capture follow the PPTBridge source in the current Program scene, not whichever source happened to render last.

## Presenter Customization

![Presenter view with the current slide, the next slide, speaker notes and the cue list](docs/assets/pptbridge-cues-2400.webp)

`PPTBridge SK Presenter` includes:

- balanced, large-preview, large-notes, compact, and confidence-monitor layouts
- preview fit, fill, crop, scale, and position
- notes font size, zoom, area size, and vertical position
- background color and optional background image/logo
- fit, fill, or watermark background placement
- cue-list display, check/uncheck controls, and `.txt` export

Live animation and embedded video remain in `PPTBridge SK Slide`; Presenter stays a lightweight confidence view for stability.

## Requirements

| Requirement | Apple Silicon stable | Intel Mac v0.5.14 | Windows stable |
| --- | --- | --- | --- |
| OS requirements | macOS 12+ | macOS 12 build target, see test scope below | Windows 10/11 x64 |
| OBS Studio | 30+ | Intel OBS 32.0.2 or 33.0.1 tested | 30+ |
| PowerPoint | Required for live `.pptx` | Required for live `.pptx` | Required for PowerPoint files; not for PDF |
| PDF decks | Supported without PowerPoint | Supported without PowerPoint | Supported without PowerPoint |

The Apple Silicon v0.5.13 build was tested on an M1 Pro with OBS Studio 33.0.1, desktop PowerPoint, PDF and PPTX decks, live embedded video and audio, Presenter, OSC, cache recovery and fresh ZIP installation. See the [v0.5.13 QA notes](qa/V0513-PLATFORM-QA.md).

Intel v0.5.14 replaces the older v0.4.4 beta and retains the Apple Silicon v0.5.13 feature set and adds malformed-PDF validation. The Intel binary targets macOS 12.0; OBS 33 itself requires macOS 13+. Read the [Intel QA notes](qa/INTEL-MACOS-V0514-QA.md) for the checks performed and the remaining live PowerPoint hardware checks. Sign in with the GitHub account that accepted the installer invitation to download the private ZIP.

The Windows stable build is runtime-tested on Windows 11 x64 with OBS Studio 32.1.2 using native PDF decks plus desktop PowerPoint 2010 for animations, notes, embedded video/audio, Spotlight-style `PageDown`/`PageUp` clicker input, OSC, nested Program/Preview isolation, multiple simultaneous and same-named decks, legacy `.ppt`, real event decks, repeated Start/Stop cycles, a media-heavy 8 GB deck, PDF concurrency, cache recovery, and installer rollback. The Windows DLL and installer are not code-signed yet, so Windows may ask for confirmation. Rehearse every event deck on the production PC before show day.

## Documentation and Help

| Need | Guide |
| --- | --- |
| Present a PDF without PowerPoint | [PDF-in-OBS guide](https://srdjankotarlic.github.io/pptbridge-sk-obs/guides/pdf-slides-presenter-view-obs.html) |
| Fastest setup | [QUICKSTART.md](QUICKSTART.md) |
| Full setup and troubleshooting | [SETUP-GUIDE.md](SETUP-GUIDE.md) |
| Common questions | [FAQ.md](FAQ.md) |
| macOS installation details | [native-plugin/INSTALL-macOS.md](native-plugin/INSTALL-macOS.md) |
| Windows installation | [native-plugin/INSTALL-Windows.md](native-plugin/INSTALL-Windows.md) |
| Companion / Stream Deck / OSC | [native-plugin/COMPANION-CONTROL.md](native-plugin/COMPANION-CONTROL.md) |
| Companion starter template | [PPTBridge-SK-Companion-OSC-Template.json](native-plugin/companion/PPTBridge-SK-Companion-OSC-Template.json) |
| Production rehearsal | [PPTBridge-SK-Show-Checklist.md](native-plugin/companion/PPTBridge-SK-Show-Checklist.md) |
| Audio routing | [native-plugin/PRO-AUDIO-MODE.md](native-plugin/PRO-AUDIO-MODE.md) |
| Report a problem | [SUPPORT.md](SUPPORT.md) |
| Build or contribute | [CONTRIBUTING.md](CONTRIBUTING.md) / [BUILDING.md](BUILDING.md) |

Before reporting a bug, check [SUPPORT.md](SUPPORT.md). Include the OS, CPU/Mac type, OBS/PPTBridge/PowerPoint versions, deck type, what you expected, and the OBS log from `Help > Log Files > View Current Log`.

Use [GitHub Discussions](https://github.com/srdjankotarlic/pptbridge-sk-obs/discussions) for setup questions, workflow ideas, and general feedback. Use [GitHub Issues](https://github.com/srdjankotarlic/pptbridge-sk-obs/issues) for reproducible bugs and feature requests.

### Practical Guides

- [Set up an OBS PowerPoint plugin with clean slides and presenter view](https://srdjankotarlic.github.io/pptbridge-sk-obs/guides/obs-powerpoint-plugin.html)
- [Keep PowerPoint presenter notes out of the OBS audience feed](https://srdjankotarlic.github.io/pptbridge-sk-obs/guides/powerpoint-presenter-notes-obs.html)
- [Control PowerPoint in OBS with Bitfocus Companion and Stream Deck](https://srdjankotarlic.github.io/pptbridge-sk-obs/guides/companion-stream-deck-powerpoint-obs.html)
- [Use PowerPoint in OBS without display capture or a second computer](https://srdjankotarlic.github.io/pptbridge-sk-obs/guides/powerpoint-obs-without-display-capture.html)
- [Show PDF slides with a Presenter view in OBS](https://srdjankotarlic.github.io/pptbridge-sk-obs/guides/pdf-slides-presenter-view-obs.html)

## Releases

The current stable releases are **[v0.5.13 for Apple Silicon](https://srdjankotarlic.github.io/pptbridge-sk-obs/#buy-installers)** and **[v0.5.10 for Windows x64](https://srdjankotarlic.github.io/pptbridge-sk-obs/#buy-installers)**. Choose the ZIP that matches your operating system.

See [CHANGELOG.md](CHANGELOG.md) for the release history.

## Repository Structure

| Path | Purpose |
| --- | --- |
| `native-plugin/` | Native plugin source, build scripts, release docs, media, and packaging helpers |
| `native-plugin/src/` | C++, Objective-C++, and Windows backend source |
| `native-plugin/companion/` | Companion / Generic OSC starter template |
| `native-plugin/scripts/` | Build, packaging, install, OSC, signing, and cleanup helpers |
| `docs/` | Static project website and discovery metadata |
| `pptbridge_obs.py` | Legacy Python MVP kept for historical reference |

## Roadmap

- Signed and notarized macOS installer
- More real Intel Mac and Windows live-production validation
- Code-signed Windows installer
- Companion preset import/export polish across Companion versions
- Video remaining-time support where PowerPoint/media state can be read reliably

## Support the Project

The PPTBridge SK source remains open. A [GitHub star](https://github.com/srdjankotarlic/pptbridge-sk-obs), a real-world test report, or sharing it with another AV operator helps the project grow.

For speaker timing alongside presentation playback, use ProTimer to send a speaker countdown to stage displays or OBS. [Get the standalone ProTimer app](https://srdjankotarlic.github.io/protimer/).

For a projector setup without OBS, [StageDeck](https://github.com/srdjankotarlic/stagedeck) plays PowerPoint decks and PDFs full screen with a separate Presenter View. Free supports three files per event. Pro supports 32.

## License

The original project is covered by the MIT license in the repository root. The native plugin under `native-plugin/` is distributed as GPL-2.0-or-later because it links against OBS Studio components. See [LICENSE](LICENSE) and [native-plugin/LICENSE](native-plugin/LICENSE).

## Credits

Built by [Srdjan Kotarlic](https://github.com/srdjankotarlic) for real live-production work on stage and in broadcast.

The pictures show PPTBridge SK in OBS Studio on a Mac. The conference and its talks are made up. [Picture credits](docs/CREDITS.md)
