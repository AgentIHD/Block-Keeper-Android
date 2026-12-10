# Android feature parity checklist

Check off items after verification. The baseline is desktop 2.2.0.

- [ ] Offline boot, first-run defaults, bundled fonts, media, themes, scramble and solver operation.
- [ ] Hold-to-arm, release-to-start, press-to-stop, external keyboard, two-contact timing, one-handed behavior, configurable hold, split capture, inspection and 8/12-second announcements, automatic penalties, blind result dialog, hide timing, display precision and screen awake.
- [ ] TNoodle puzzle families, blind variants, fast 4×4 and Square-1, relays, large cubes through 17×17, training cases, None and custom scrambles.
- [ ] Scramble navigation, prefetch, event-recommended scramblers and visualization.
- [ ] Create, select, edit, reorder and enable events. Preserve flags for event type and splits.
- [ ] Create, select, move, clear and delete sessions. Add/edit/delete records with penalties, notes, scrambles, dates and split times.
- [ ] Current and best statistics, mean, median, standard deviation, DNF handling, personal best, graphs, distribution, and copyable results.
- [ ] Scramble display, event/session trends, split graph, cross, EOLine and first-block solvers, and metronome.
- [ ] Theme and timer configuration, layout and type sizes, background image and preference persistence.
- [ ] Block Keeper JSON import/export, csTimer import/export, recovery from a failed save, and backup behavior.
- [ ] Camera preview, recording, save/share and optional automatic saving.
- [ ] Stackmat microphone input, audio permission and real hardware tests.
- [ ] Android file access, safe areas, orientation, keyboard navigation, dialog dismissal, background behavior, and local data durability.
- [ ] Desktop regression across changed shared paths. Native desktop menus, updater and window chrome stay with Electron.

## Preview build evidence

- [x] Android 16 phone install, startup, 3×3 scrambles and physical single-contact solves.
- [x] Chromium offline renderer smoke test for 16 TNoodle variants plus relays, large cubes and training cases.
- [x] Chromium desktop-format JSON round-trip with penalty, comment and split data.
- [x] Chromium 1,000-record persistence and saved-session restoration.
- [x] Upstream and ported Electron keyboard timer smoke test.

## Follow-up evidence

- [x] Physical phone export via Android Downloads and exact field comparison after desktop import/export.
- [x] Chromium inspection boundaries, pause cancellation, Neon Green reload, timed csTimer imports, and quoted CSV export.
- [ ] Repeat native pause, import, and CSV verification on an unlocked phone.

## Camera preview evidence

- [x] Physical Infinix capture and in-app playback of a timer-controlled clip.
- [x] Chromium browser capture, WebM download and interrupted-clip discard.
- [ ] Confirm saved video in Android Downloads after the native file picker.
- [ ] Extended capture and auto-save parity.
