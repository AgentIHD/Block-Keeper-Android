# Block Keeper Android port

Baseline: upstream master at `c34f709a74856c70b23416ec34ecd304b16ab642` (2.2.0). Preserve the existing Electron build, local-first workflow, session format and Block Keeper visual identity. Package the existing renderer in Capacitor with a small Android-specific integration for capabilities that need it.

1. **Audit and baseline.** Inventory desktop dependencies and app features. Use an isolated Electron profile and synthetic fixtures for regression checks. Capture startup, default scramble, keyboard timer, save and reload. Track build and device gaps separately.
2. **Android foundation.** Assemble local renderer assets and add a standalone Android build. Use the worker already bundled in TNoodle and preserve the renderer's puzzle handles for drawing. Verify all TNoodle identifiers including fast variants and relays, plus the shared training and large-cube scramblers. Exercise startup and switching events with no internet.
3. **Touch timing.** Use pointer event timestamps. Start on a qualified release, stop or split on press, handle cancel and app interruptions, and preserve the keyboard and Stackmat paths. Verify the release threshold when handler dispatch is delayed. Gather down/up dispatch time and jitter separately. Compare WebView, native capture if warranted, and desktop keyboard behavior on real hardware. An external reference is required to quantify absolute physical input bias. Agree on the acceptable bias and jitter before treating the benchmark as a release gate.
4. **Practice APK.** Keep solves and settings local, commit solves promptly, retain a prior good snapshot, and verify reload and recovery. Round-trip desktop JSON and compare statistics from identical records. Check orientation, app backgrounding, process death, large sessions and 1,000 simulated solves. Build and test an installable APK.
5. **Parity.** Complete the remaining controls, tools, themes, csTimer exchange, video and Stackmat paths. Test camera, audio input and attached hardware on physical devices. Include corresponding source and notices with any distributed APK.

The minimum OS target is provisionally Android 8.0 (API 26). Device tests and actual WebView behavior determine the supported floor. Portrait should prioritize the timer and preserve access to stats and tools. Landscape may retain more of the desktop arrangement.
## Preview verification

- Built and signature-verified the Android debug APK. ADB installed and opened the app on an Infinix X6895 running Android 16. The on-device WebView loaded the main screen, generated 3×3 scrambles, and recorded physical hold-release-press solves.
- Browser tests used a mobile Chromium viewport with external requests blocked. They exercised all 16 TNoodle puzzle variants, both relays, large cubes, training cases, the None scrambler, short-hold rejection, touch timing, interruption cancellation, and desktop-format JSON round-trip.
- A regression test appended 1,000 synthetic records, waited for local commits and reloaded the same session. The desktop baseline and changed Electron source both passed a first-scramble and keyboard solve smoke test with disposable profiles.
- The available Android dispatch readings measure the gap from a WebView event timestamp to JavaScript handling. A few samples cannot establish physical touch latency, consistent hundredth-second accuracy or a native-versus-WebView performance decision.
- Physical testing of Stackmat, recording, the broader Android-version matrix, and the remaining parity items is open.


The Timer and Solves layouts follow the reference mockups. Timer includes the event and session selectors, latest-result actions and Best, Ao5 and Ao12 summaries. Solves includes the live session statistics, existing trend chart and record table. The port keeps Block Keeper's seven-segment timer and uses real session values.

The updated layout was opened on the connected Infinix. The Timer controls, live best time and Solves chart were present, and all four earlier test solves were still in their saved session after the APK update.

### Follow-up verification

- An actual export from the Android Downloads folder was imported and exported by upstream Electron. The two populated sessions and all nine records matched the original phone file field for field.
- Android export filenames now use the device's local calendar date. Mobile Settings includes csTimer timed-session imports and Block Keeper CSV export. Tests covered both string-encoded and array sessions, original timestamps, penalties, reversed cumulative phase splits, and multiline quoted comments.
- Chromium tests verified unpenalized, +2, and DNF inspection, Android-pause event cancellation without recording a solve, and the Neon Green theme after a reload. The updated APK installed on the Infinix while its screen was locked. A repeat native launch and interruption test remains open.

### Android control polish

Restore the original themed SVG icons on Android, including Events, Session and Add tool. Android selection menus use the active app theme with a blue selected row. Session editing keeps its four actions active while dimming the rest of Solves, and a tap outside closes and saves the session name. Android UI scale is 90%. The touch latency benchmark is deferred for the practice preview.

Android modal dismissal now covers the full screen for the event editor, including taps over the bottom navigation. Session actions close in the same frame as their backdrop. A mobile Chromium touch test exercised both dismissal paths and sampled 18 post-dismissal frames with no visible session-action row.

### Infinix timing and audio check

On an Infinix X6895 over wireless ADB, simulated touches delivered to the actual Android WebView verified that one finger did not arm two-contact mode, holding both armed it, release started timing, and a second contact stopped the timer with two-contact stop enabled. Inspection played each bundled voice clip to completion at the expected 8- and 12-second cue. Temporary test settings were restored and the solve history was untouched.

### Android solve recording

Android uses the rear camera where available and records video without microphone access. Normal timer start and stop control capture. A finished clip can be played inside the app and saved through Android’s file picker. App backgrounding releases the camera and discards an in-progress clip. Chromium fake-camera testing covered timer capture, playback, a valid WebM export, interruption, and camera resume.

- On the Infinix X6895, Android granted the camera request, the solve timer produced a short clip, and the in-app preview decoded and played the 720 × 720 recording. The Android Save picker was requested. Wireless debugging dropped before the final file write could be confirmed.
- A bridge test checked three chunks totaling 630,000 bytes and verified byte-for-byte preservation and staging cleanup calls.

### Release hardening

Remove the touch dispatch diagnostics from ordinary Android Settings while retaining the debug-only platform methods. Keep manual solve recording. Android now queues a completed solve before finalizing its clip. The preview reports failed saves and keeps the clip available for a retry. In isolated mobile Chromium, Settings and the Events editor were centered in portrait and landscape. Camera permission denial, recorder-finalization failure, failed video staging, and failed JSON export were injected. All three test solve records matched the persisted session after reload. Native fresh-install and upgrade checks remain open.

### Android UI presets

Interface settings has a UI style chooser above Theme. Classic preserves the original Android preview layout at 90% and is the default for existing settings. Rounded uses larger corner radii and a 15% relative scale increase. Comfy uses the supplied timer and Solves mockups for its controls, spacing, timer typography and chart presentation at Classic scale. The Theme setting remains independent. Chromium tests verified style preview, cancel, save, reload, portrait and landscape navigation, and session retention.

### Android dialog and tool layout

Settings and Events use centered, responsive frames with clipped corners, scrollable bodies and fixed footers. The Android event editor uses labeled cards and touch-friendly reorder buttons. Tools are horizontally centered. Exercised Classic, Rounded and Comfy in portrait and landscape and verified custom event creation and reordering.
