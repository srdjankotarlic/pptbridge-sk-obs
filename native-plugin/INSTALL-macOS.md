# Install PPTBridge SK on macOS

Separate installers are available for Apple Silicon and Intel Macs. Open `Apple menu > About This Mac`. An Apple M-series chip needs the Apple Silicon ZIP; an Intel processor needs the Intel ZIP.

## Fast Install

For Apple Silicon, [GitHub Sponsors · $2 once](https://github.com/sponsors/srdjankotarlic/sponsorships?tier_id=691583) requires a personal account. The invitation can take time. [itch.io · Instant download](https://srdjankotarlic.itch.io/pptbridge-sk?utm_source=github&utm_medium=referral&utm_campaign=pptbridge_sk&utm_content=mac_install) gives you the installer immediately after payment. [Gumroad](https://kotagimna.gumroad.com/l/pptbridge-sk) sends a receipt link.

The Intel v0.5.14 build is separate. It is not available on itch.io. Before buying for an Intel Mac, check the [Intel test scope](../qa/INTEL-MACOS-V0514-QA.md).

1. Use your original receipt for a store purchase. If you used GitHub Sponsors, accept your invitation and choose `pptbridge-obs-macos-apple-silicon.zip` or `pptbridge-obs-macos-intel.zip` for your processor from the [PPTBridge installer release](https://github.com/protimer-downloads/pptbridge-installers/releases/tag/installers-v1).
2. Unzip it.
3. Double-click `1-Install-PPTBridge-SK.command`.
4. If OBS is open, quit OBS manually and run the installer again.
5. The installer will copy the plugin and open OBS.
6. If OBS asks about Safe Mode, choose normal launch so third-party plugins load.
7. Add one of these sources:

   - `PPTBridge SK Slide`
   - `PPTBridge SK Presenter`

If macOS blocks the command the first time, right-click it and choose `Open`.

The current Intel v0.5.14 binary targets macOS 12.0 and is checked with Intel OBS 32.0.2 and 33.0.1. OBS 33 requires macOS 13 or newer. The old Intel v0.4.4 package required macOS 26 despite its incorrect README; use Intel v0.5.14 instead. The packages are ad-hoc signed and not notarized. See [Intel QA coverage](../qa/INTEL-MACOS-V0514-QA.md).

Turn off Stage Manager in `System Settings > Desktop & Dock` for live
animation and video while using other apps. With Stage Manager enabled,
PPTBridge shows the current slide preview when PowerPoint is in the background.
PDF decks work with either setting. Use OBS Studio 32.2.2 or newer on macOS 26. On macOS 27, use OBS Studio 33.0.1 or newer.

## What To Add In OBS

| OBS source | Use it for |
| --- | --- |
| `PPTBridge SK Slide` | Clean audience/program slide output |
| `PPTBridge SK Presenter` | Presenter confidence view with current slide, next slide, timer, notes, and layout customization |

Typical setup:

1. Add `PPTBridge SK Slide` to the scene that goes to the projector, stream, or recording.
2. Add `PPTBridge SK Presenter` to the scene or monitor used by the speaker.
3. Select the same `.pptx` or `.pdf` file in both sources.
4. For `.pptx` live mode, open `PPTBridge SK Slide` properties and click `Start / Restart PowerPoint Live Mode` in the highlighted `PowerPoint Live Start / Stop` group when you are ready.
5. For PDF decks, PowerPoint is not required.

If the presenter/operator monitor should show live builds, animations, or
embedded video, keep those in `PPTBridge SK Slide`. `PPTBridge SK Presenter`
stays lightweight and static for notes, next-slide preview, timer, and layout
customization. Live-video presenter preview is postponed until it can be
verified without adding crash risk.

## Manual Install

If you prefer to install by hand, copy:

```text
pptbridge-obs.plugin
```

into:

```text
~/Library/Application Support/obs-studio/plugins/
```

Then restart OBS.

## After Install

Open `Settings > Hotkeys` in OBS and search for `PPTBridge SK`.

Default bindings are:

- Next Slide: `2`
- Previous Slide: `1`

PPTBridge only moves slides from hotkeys while OBS is the active app.
You can bind different keys in OBS Settings > Hotkeys if needed.
If you want `PageDown`/`PageUp` to work only while OBS is focused, bind them to
`PPTBridge SK: Next Slide` and `PPTBridge SK: Previous Slide`.

For a Logitech Spotlight or another stage clicker while the operator works in
Chrome, OBS, or another app, enable `Tools > PPTBridge SK: Spotlight/Clicker
Capture On/Off`. It captures `PageDown` for next and `PageUp` for previous by
default, sends those keys to the current OBS program scene deck, and suppresses
them from the focused app. Normal left/right arrows stay free for OBS controls
and other apps. It also captures custom PPTBridge hotkeys if you bind them in
OBS Settings, except plain typing/navigation keys that should remain available
to the operator.
This works in PPTX live mode and PDF/cached mode.

If macOS asks, allow OBS in `System Settings > Privacy & Security >
Accessibility` and `Input Monitoring`, then restart OBS or toggle the feature
again. Plain typing keys, Space, Return, Tab, Delete, and normal left/right
arrows are deliberately excluded from global capture so the operator can keep
typing and navigating while this option is enabled.

## PowerPoint Startup / Shutdown

In `PPTBridge SK Slide` source properties:

- Keep `Auto Start PowerPoint When OBS Opens` off if OBS should open quietly.
- Click `Start / Restart PowerPoint Live Mode` in the highlighted `PowerPoint Live Start / Stop` group when you are ready to launch the slideshow. If PowerPoint is not open yet, PPTBridge opens it for you.
- Leave `Auto Recover Live PowerPoint Session` enabled to restart a slideshow that closes unexpectedly after live capture was working.
- If the slideshow window was closed but PowerPoint is still open, wait a few seconds for Auto Recover or click `Start / Restart PowerPoint Live Mode` to recover immediately.
- Use `Reattach Live PowerPoint Window` when PowerPoint is still showing the deck but OBS lost only the captured video connection.
- Turn `Auto Start PowerPoint When OBS Opens` on if you prefer the slideshow to launch as soon as OBS loads the source.
- Keep `Close PowerPoint Slideshow When OBS Closes` on if the slideshow should close when OBS quits.
- Use `Stop PowerPoint Live Mode` in the same highlighted group if you want to end the running slideshow without quitting OBS.
- An intentional Stop does not trigger Auto Recover.
- Keep `PowerPoint Resize Behavior` on `Lock OBS Output Size` if you want to shrink the PowerPoint window on your desktop without changing its size in OBS.
- Click `Follow Current PPT Window Size` only when you intentionally want OBS to reflect the current PowerPoint window shape.

Default behavior is manual: OBS opens without immediately popping up the PowerPoint slideshow.

## Multiple PowerPoint Decks

For several decks in one show, create one OBS scene per deck. Add `PPTBridge SK Slide` and, if needed, `PPTBridge SK Presenter` to each scene, then select that scene's `.pptx` in both sources.

Click `Start / Restart PowerPoint Live Mode` on each deck you want ready. PPTBridge locks each live session to the exact selected deck path (or its fallback copy), so several slideshow windows can stay open and the current OBS program scene controls the right deck.

## Companion / OSC Control

For Stream Deck or Bitfocus Companion control without keyboard focus:

1. In OBS, open `Tools > PPTBridge SK: Local OSC Control On/Off`.
2. In Companion, add a `Generic OSC` connection:
   - Host: `127.0.0.1`
   - Port: `57130`
   - Protocol: `UDP`
3. Add Companion buttons that send OSC paths such as:
   - `/pptbridge/next`
   - `/pptbridge/previous`
   - `/pptbridge/first`
   - `/pptbridge/last`
   - `/pptbridge/black`
   - `/pptbridge/reload`

The release ZIP also includes `COMPANION-CONTROL.md` and `scripts/send-osc.sh` for setup/testing.
The repo also includes `companion/PPTBridge-SK-Companion-OSC-Template.json` as a Companion/Generic OSC starter map with common buttons and status feedback paths.

## Requirements

- macOS 12 or newer
- OBS Studio 30 or newer
- Microsoft PowerPoint for `.pptx` live mode
- Matching Apple Silicon or Intel ZIP for your Mac

PDF decks can be used without PowerPoint.

## If It Does Not Show Up in OBS

1. Make sure OBS was fully restarted after installation.
2. Make sure OBS did not start in Safe Mode.
3. Open `Help > Log Files > View Current Log`.
4. Search for:

   ```text
   PPTBridge SK
   ```

If the log does not show `Native plugin loaded`, open a GitHub issue and include the OBS log.
