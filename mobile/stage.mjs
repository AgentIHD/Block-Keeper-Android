import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';

const app = new URL('../app/', import.meta.url);
const web = new URL('./www/', import.meta.url);
await mkdir(web, { recursive: true });

for (const folder of ['fonts', 'images', 'scripts', 'sounds', 'styles']) {
    await cp(new URL(folder, app), new URL(folder, web), {
        recursive: true,
        filter: source => !source.endsWith('.DS_Store')
    });
}

await cp(new URL('../LICENSES/', import.meta.url), new URL('licenses/', web), { recursive: true });
await cp(new URL('./web/', import.meta.url), web, { recursive: true });

const html = await readFile(new URL('index.html', app), 'utf8');
const mobileHtml = html
    .replace('<head>', '<head>\n    <meta charset="utf-8">\n    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">')
    .replace('<body>', '<body class="mobile" data-ui-style="classic">')
    .replace('<p id="timerSplit"></p>', '<p id="timerSplit"></p><p id="touchHint">Hold, then release to start</p><p id="mobileRecording" aria-live="polite">● Recording</p>')
    .replace(/(<button id="scramblePrevious"[^>]*>)<\/button>/, '$1‹</button>')
    .replace(/(<button id="scrambleNext"[^>]*>)<\/button>/, '$1›</button>')
    .replace('    <script src="scripts/utilities.js"></script>', '    <script src="platform.js"></script>\n    <script src="scripts/utilities.js"></script>')
    .replace('<div id="windowBar"></div>', '<nav id="mobileNav" aria-label="Block Keeper"><button type="button" data-panel="timer">Timer</button><button type="button" data-panel="solves">Solves</button><button type="button" data-panel="tools">Tools</button><button type="button" id="mobileSettings">Settings</button></nav>')
    .replace('<div id="content">', '<div id="content"><header id="mobileHeader"><h1>Block Keeper</h1><div id="mobileSelection"></div></header>')
    .replace('<div id="sessionRecordsContainer">', '<canvas id="mobileSessionTrend" width="300" height="200" role="img" aria-label="Session trend"></canvas><div id="sessionRecordsContainer">')
    .replace(/<div id="dialogManageEvents">[\s\S]*?<\/div>/, '<div id="dialogManageEvents"><header class="mobileDialogHeader"><h2>Events</h2></header><ul id="eventsList" aria-label="Puzzle events"></ul><footer class="mobileDialogFooter"><button type="button" onclick="events.createNewEvent()">Add event</button><button type="button" onclick="events.closeEvents()">Done</button></footer></div>')
    .replace(/<button id="closePreferences"[^>]+><\/button>/, '<header class="mobileDialogHeader"><h2>Settings</h2><button id="closePreferences" class="cross" type="button" aria-label="Close Settings" onclick="prefs.closePreferences()"></button></header>')
    .replace(/<p>Created by Dallas McNeil, ([^\n]+)<\/p>\s*(<button[^>]+id="savePreferences"[^>]+>Save<\/button>)/, '<footer class="mobileDialogFooter">$2<p>Created by Dallas McNeil, $1</p></footer>')
    .replace('<div id="stats">', '<section id="mobileQuick" aria-label="Latest solve and session averages"><div id="mobileCameraControls" hidden><span id="mobileCameraStatus" role="status"></span></div><div id="mobileResults"><button type="button" data-result="OK">OK</button><button type="button" data-result="+2">+2</button><button type="button" data-result="DNF">DNF</button><button type="button" data-result="delete" aria-label="Delete latest solve">⌫</button></div><dl><div><dt>Best</dt><dd id="quickBest">–</dd></div><div><dt>Ao5</dt><dd id="quickAo5">–</dd></div><div><dt>Ao12</dt><dd id="quickAo12">–</dd></div></dl></section><div id="stats">')
    .replace('    <script src="scripts/record.js"></script>', '    <script src="camera.js"></script>\n    <script src="scripts/record.js"></script>')
    .replace('<p title="Theme colors of Block Keeper">', '<p title="Layout and scale of Block Keeper"><label for="uiStyle">UI style:</label> <select name="uiStyle" id="uiStyle"><option value="classic">Classic</option><option value="rounded">Rounded</option><option value="comfy">Comfy</option></select></p>\n                    <p title="Theme colors of Block Keeper">')
    .replace('</head>', '    <link rel="stylesheet" href="mobile.css">\n    <link rel="stylesheet" href="mobile-presets.css">\n</head>')
    .replace('    <script src="scripts/setup.js"></script>', '    <script src="mobile-ui.js"></script>\n    <script src="scripts/setup.js"></script>')
    .replace(/^.*scripts\/(update|windowBar|shortcuts)\.js.*\r?\n/gm, '');

await writeFile(new URL('index.html', web), mobileHtml);
