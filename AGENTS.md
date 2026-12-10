# Block Keeper Android development

- Treat `ANDROID_PORT_PLAN.md`, `ANDROID_FEATURE_PARITY.md` and `ANDROID_COMPATIBILITY.md` as the port brief and update them when evidence changes.
- Keep the Electron entry point, storage layout, keyboard and Stackmat behavior, and desktop distribution working. Run desktop checks against an isolated profile and use synthetic fixtures unless the user requests their own data.
- Share current timer, scramble, statistics and session logic. Limit platform-specific code to capabilities and layout with a concrete Android requirement. Preserve upstream notices.
- Keep the core app offline. Preserve the Block Keeper session exchange format and validate imported files without discarding existing data. Commit completed records promptly and retain a recoverable prior snapshot.
- Calculate touch elapsed times from monotonic input event timestamps. Keep rendering and heavy computation outside start/stop measurement. Follow measured physical-device results before adding native capture or making accuracy claims.
- Keep changes small and independently verifiable. Limit dependency updates to the needs of the port. State the device or runtime used for all smoke and timing results.
