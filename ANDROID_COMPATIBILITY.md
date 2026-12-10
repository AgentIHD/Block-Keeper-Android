# Android compatibility audit

| Source | Dependency or risk | Port approach |
| --- | --- | --- |
| `app/main.js` | Electron app, windows, menus, shortcuts, Touch Bar, window bounds, update service, package metadata and IPC | Keep desktop entry point. Start the renderer from bundled Capacitor assets. |
| `app/index.html`, `setup.js` | Ordered script globals and chained preferences, scramble and event initialization | Preserve order. Establish platform capabilities before dependent scripts. |
| `preferences.js`, `events.js` | Mutable electron-json-storage path, desktop legacy migration, file dialogs, fs, path, clipboard, close-time backup | Retain desktop path. Android uses local transactional storage, previous snapshot recovery and file picker-based interchange. |
| `scrambles.js`, `tnoodle.html` | Hidden window IPC and embedded GWT TNoodle bundle | Use the embedded `tnoodle.Scrambler` worker API on Android. Keep helpers and drawing shared. Test race behavior when switching event or scrambler. |
| `style.js`, `styles/` | Node Less and filesystem reads, fixed desktop panels and dialog dimensions | Use browser Less loads and mobile CSS overrides. Preserve fonts, palette and timer presentation. |
| `timer.js` | Keyboard state polled every 17 ms, Date.now in legacy paths, callback-driven arming/display | Add a pointer path with monotonic event timestamps and explicit cancel. Preserve legacy desktop timing and hardware while testing the Android path. |
| `record.js`, `libs/RecordRTC.js` | Deprecated capture entry point, browser recorder, Buffer and filesystem write | Verify camera capability and permissions on device before supporting recording and export. |
| `libs/stackmat.js` | Web Audio and microphone capture, dependent on routing and hardware | Test phone microphone and wired/USB hardware before enabling. |
| `windowBar.js`, `shortcuts.js`, `update.js`, `utilities.js` | Renderer IPC, Electron zoom, platform window controls and network updates | Keep Electron-only controls in desktop. Use Android native back and app lifecycle. |
| `tools.js`, `libs/mathlib.js`, `libs/solver.js` | DOM/canvas, Web Audio, expensive computation, bundled globals | Reuse, then test canvas sizing, audio activation and performance under large sessions. |

Desktop transfer files are JSON with a top-level `puzzles` array. The internal snapshot also saves `puzzle`, `session`, `tools` and `currentScrambler`. Event/session names and flags, record seconds, result, scramble, comment, date and split values must survive round trips. Validate structure before mutating the live data. Treat imported scramble text as text, with explicit rendering for relay breaks.

Upstream uses Electron 4.0.4, electron-builder 20, vendored jQuery, jQuery UI, Less, TNoodle, cstimer helpers and RecordRTC. AJV is declared but no renderer use was found. Keep Android packages separate from the legacy npm project. Capacitor 8 targets SDK 36 and requires Node 22 or newer. Native touch diagnostics can use `MotionEvent.getEventTime()`; nanosecond precision via `getEventTimeNanos()` requires API 34. Neither timestamp measures the initial physical touch independently.

References: [Upstream](https://github.com/DallasMcNeil/Block-Keeper), [Capacitor 8 environment](https://capacitorjs.com/docs/v8/getting-started/environment-setup), [Android MotionEvent](https://developer.android.com/reference/kotlin/android/view/MotionEvent).
