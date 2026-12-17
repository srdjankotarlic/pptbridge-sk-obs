# Intel Mac v0.5.14 validation

Checked December 17, 2026. This package replaces Intel v0.4.4 and retains the
Apple Silicon v0.5.13 feature set, plus an early check for empty/non-PDF files.

## Requirements and build

- Intel x86_64 OBS and an Intel Mac. Choose `pptbridge-obs-macos-intel.zip` in
  the [private installer release](https://github.com/protimer-downloads/pptbridge-installers/releases/tag/installers-v1).
- The plugin's Mach-O deployment target and `LSMinimumSystemVersion` both
  specify macOS 12.0. This is a build target, not evidence of a macOS 12 runtime
  test. OBS 33.0.1 itself requires macOS 13.0 or newer.
- Release headers and libraries come from OBS 32.0.2, commit
  `c025f210d36ada93c6b9ef2affd0f671b34c9775`, to keep OBS 32's source ABI.
  Building against newer OBS 33 headers caused source-registration rejection
  on OBS 32 even when the module loaded. The new test checks both registrations.
- The package is ad-hoc signed. It is not Developer ID signed or notarized.
  The installer checks the signature before replacing an existing installation.

The old Intel v0.4.4 binary actually targeted macOS 26.0 despite advertising
macOS 12. The new release checks the executable against the plist before
packaging and rejects an incorrect CPU, version or minimum-system declaration.
The release also uses a host-relative framework search path rather than an
absolute path to the build machine's temporary OBS installation.

## Native Intel checks

The [Intel macOS QA workflow](https://github.com/srdjankotarlic/pptbridge-sk-obs/actions/workflows/macos-intel-qa.yml)
runs on `macos-15-intel` with OBS 32.0.2 and 33.0.1. It rejects Rosetta execution.
The [initial native run](https://github.com/srdjankotarlic/pptbridge-sk-obs/actions/runs/50130074451)
passed the module, document, OSC and packaging checks in both jobs. The
[installer run](https://github.com/srdjankotarlic/pptbridge-sk-obs/actions/runs/50130396026)
also passed fresh installation, reinstall, rejection and rollback checks.

| Check | Coverage |
| --- | --- |
| Dynamic plugin loading | Both Slide and Presenter source registrations, through the actual Intel libobs |
| Native PDF rendering | Three pages, portrait/landscape/rotation, all-page Slide and Presenter output |
| Presenter | Rendering/layout matrix, navigation, black screen, cue state and cue export |
| Invalid input | Missing, unsupported, corrupt PDF/PPTX and temporary PowerPoint lock files |
| Routing/control | Document registry sharing/isolation, OSC commands and feedback |
| Installer | Fresh install, reinstall, wrong CPU, old OS, invalid signature, activation rollback and concurrent activation |
| Package | x86_64 only, matching version/minimum OS, complete locales, signature, ZIP integrity and SHA-256 |

The [full native OBS run](https://github.com/srdjankotarlic/pptbridge-sk-obs/actions/runs/50131239549)
passed with both OBS 32.0.2 and 33.0.1. It launched each full Intel OBS app,
rendered three distinct PDF pages, rendered the separate Presenter layout,
and verified that an extra Next command leaves the final PDF page on air.

## Additional local x86_64 checks

An M1 Pro on macOS 27.2.1 executed the Intel test binaries under Rosetta with
desktop Microsoft PowerPoint. These checks are **translated Intel-code tests**,
not native Intel PowerPoint or screen-capture validation.

- PPTX export/loading with spaces and Unicode filenames, all-page Slide and
  Presenter rendering, cue export and navigation passed.
- Manual preview, rapid Start/Stop and Stop/Start ordering passed.
- Live First/Next/Last/final-slide guard/Previous, black-screen ordering and
  cleanup passed.
- Two live decks kept independent slideshow windows and navigation, then
  cleaned up their own sessions.
- Slide 2 and blackout survived asynchronous notes preparation.
- Cache replacement, corrupt cached-PDF recovery, invalid manifest recovery
  and legacy-cache migration passed.
- The OBS-32-built package also loaded and registered both sources with
  OBS 33.0.1's Intel libraries under Rosetta.

An additional malformed-file regression found a CoreGraphics/PDFKit crash under
Rosetta when a plain text file was named `.pdf`. v0.5.14 rejects files without
a PDF header before calling that parser, including empty files. Valid PDFs
with a header in the first 1024 bytes remain eligible for normal PDFKit loading.

## Remaining production checks

Native Intel PowerPoint video/animations/audio capture, real clicker hardware,
multiple display configurations, and macOS 12 runtime testing are not covered
by the CI runner. Rehearse the actual presentation on the production machine.
The shared feature set does not mean every hardware/OS combination has been
tested. For a loading problem, include the macOS version, Intel OBS version
and OBS log from `Help > Log Files`.

## Reproduce

Point `OBS_APP_DIR` to Intel OBS and `OBS_SOURCE_DIR` to the pinned OBS 32.0.2
headers, then run `bash qa/intel-macos-smoke.sh`. For release packaging, set
`PPTBRIDGE_BUNDLE_PATH` to the `native-plugin/build-intel/bundle/pptbridge-obs.plugin`
directory, `PPTBRIDGE_RELEASE_SUFFIX=macOS-Intel`,
`PPTBRIDGE_DOWNLOAD_LABEL='Intel Mac'`, and
`PPTBRIDGE_ZIP_NAME=pptbridge-obs-macos-intel.zip`, then run
`bash native-plugin/scripts/make-release.sh`.

`python3 qa/macos-installer-smoke.py PACKAGE_FOLDER INTEL_OBS_APP` checks the
installer in temporary folders without changing a user's OBS installation.
`qa/intel-obs-runtime.sh` is restricted to disposable native Intel CI runners.
