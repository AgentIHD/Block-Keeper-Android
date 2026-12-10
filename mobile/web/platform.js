window.mobilePlatform = (() => {
    const database = new Promise((resolve, reject) => {
        const request = indexedDB.open('block-keeper', 1);
        request.onupgradeneeded = () => request.result.createObjectStore('snapshots');
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
        request.onblocked = () => reject(new Error('The Block Keeper database is open in another window.'));
    });
    database.catch(() => {});

    let tail = Promise.resolve();
    function transact(mode, run, callback) {
        const operation = tail.then(() => database).then(db => new Promise((resolve, reject) => {
            const tx = db.transaction('snapshots', mode, mode === 'readwrite' ? { durability: 'strict' } : {});
            const request = run(tx.objectStore('snapshots'));
            tx.oncomplete = () => resolve(request && request.result);
            tx.onabort = () => reject(tx.error || new Error('The session transaction was interrupted.'));
        }));
        tail = operation.catch(() => {});
        operation.then(value => callback(null, value), error => callback(error));
    }

    const storage = {
        getDefaultDataPath: () => 'On this device',
        setDataPath() {},
        get(key, callback) {
            transact('readonly', store => store.get(key), callback);
        },
        set(key, value, callback) {
            const snapshot = JSON.parse(JSON.stringify(value));
            transact('readwrite', store => {
                if (key === 'puzzles') {
                    const previous = store.get(key);
                    previous.onsuccess = () => {
                        if (JSON.stringify(previous.result) === JSON.stringify(snapshot)) return;
                        if (previous.result && events.validSessionData(previous.result.puzzles)) {
                            store.put(previous.result, 'puzzlesBackup');
                        }
                        store.put(snapshot, key);
                    };
                    return;
                }
                store.put(snapshot, key);
            }, callback);
        }
    };

    function importText(accept, useText) {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = accept;
        input.addEventListener('change', async () => {
            try {
                if (input.files.length) useText(await input.files[0].text());
            } catch (error) {
                alert('Could not import file. ' + error.message);
            }
        });
        input.click();
    }

    function exportName(extension, date = new Date()) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return 'blockkeeper-' + year + '-' + month + '-' + day + '.' + extension;
    }

    async function exportText(name, contents, mimeType = 'application/json') {
        const files = window.Capacitor?.Plugins.BlockKeeperFiles;
        if (files) {
            try {
                await files.saveText({ name, contents, mimeType });
            } catch (error) {
                alert('Could not save file. ' + error.message);
            }
            return;
        }
        download(name, new Blob([contents], { type: mimeType }));
    }

    async function exportVideo(name, blob, mimeType) {
        const files = window.Capacitor?.Plugins.BlockKeeperFiles;
        if (!files) {
            download(name, blob);
            return true;
        }
        await files.beginVideo();
        try {
            const chunkSize = 256 * 1024;
            for (let offset = 0; offset < blob.size; offset += chunkSize) {
                const buffer = await blob.slice(offset, offset + chunkSize).arrayBuffer();
                let binary = '';
                for (const byte of new Uint8Array(buffer)) binary += String.fromCharCode(byte);
                await files.appendVideo({chunk: btoa(binary)});
            }
            const {saved} = await files.saveVideo({ name, mimeType });
            return saved;
        } finally {
            await files.discardStagedVideo();
        }
    }

    function download(name, blob) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = name;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    let diagnosticsEnabled = false;
    const touchLatency = { down: [], up: [] };

    function noteTouch(edge, timestamp, handlerTime) {
        if (!diagnosticsEnabled) return;
        const samples = touchLatency[edge];
        if (samples.length === 120) samples.shift();
        samples.push(Math.max(0, handlerTime - timestamp));
    }

    function timingReport() {
        return ['down', 'up'].map(edge => {
            const sorted = touchLatency[edge].slice().sort((left, right) => left - right);
            if (!sorted.length) return edge + ': no samples';
            const median = sorted[Math.floor((sorted.length - 1) / 2)];
            const p95 = sorted[Math.ceil(sorted.length * .95) - 1];
            return edge + ': median ' + median.toFixed(1) + ' ms, p95 ' + p95.toFixed(1) + ' ms (' + sorted.length + ')';
        }).join(' · ');
    }

    function enableDiagnostics(enabled) {
        diagnosticsEnabled = enabled;
        if (!enabled) {
            touchLatency.down.length = 0;
            touchLatency.up.length = 0;
        }
    }

    return { storage, importText, exportName, exportText, exportVideo, noteTouch, timingReport, enableDiagnostics };
})();
