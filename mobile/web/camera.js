function createMobileRecorder(video) {
    const controls = document.getElementById('mobileCameraControls');
    const status = document.getElementById('mobileCameraStatus');
    const preview = document.getElementById('previewButton');
    const save = document.getElementById('savePreview');
    const exportStatus = document.createElement('p');
    exportStatus.id = 'mobileVideoExportStatus';
    exportStatus.setAttribute('role', 'status');
    save.after(exportStatus);
    let stream, pending, capture, clip, url;
    let generation = 0;
    let suspended = false;
    let saving = false;
    let requestedHeight;

    function update(message = '') {
        status.textContent = message;
        controls.hidden = !preferences.recordSolve && !clip;
        preview.disabled = !clip || !!capture;
        preview.classList.toggle('disabled', preview.disabled);
        save.disabled = !clip || saving;
        document.body.classList.toggle('camera-recording', capture?.recorder.state === 'recording');
    }

    function releaseCamera() {
        if (!stream) return;
        stream.getTracks().forEach(track => track.stop());
        stream = undefined;
    }

    function finish(discard) {
        if (!capture) return;
        capture.discard ||= discard;
        try {
            if (capture.recorder.state !== 'inactive') capture.recorder.stop();
            update();
        } catch (error) {
            capture.discard = true;
            capture = undefined;
            releaseCamera();
            update('Could not finish recording. Reopen Settings to retry.');
        }
    }

    async function setupRecorder() {
        if (!preferences.recordSolve) {
            generation++;
            finish(true);
            releaseCamera();
            update();
            return;
        }
        if (suspended || document.hidden) return;
        const height = Math.max(480, Number(preferences.videoResolution) || 720);
        if (stream && requestedHeight === height) return;
        if (pending) return;
        releaseCamera();
        if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
            update('Video recording is unavailable on this device.');
            return;
        }

        update('Opening camera…');
        const request = ++generation;
        pending = request;
        try {
            const opened = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: { ideal: 'environment' }, height: { ideal: height } },
                audio: false
            });
            if (request !== generation || suspended || document.hidden || !preferences.recordSolve) {
                opened.getTracks().forEach(track => track.stop());
                return;
            }
            stream = opened;
            requestedHeight = height;
            opened.getVideoTracks()[0].addEventListener('ended', () => {
                if (stream !== opened) return;
                finish(true);
                releaseCamera();
                update('Camera disconnected. Reopen Settings to retry.');
            });
            update('Camera ready');
        } catch (error) {
            if (request === generation && !suspended && preferences.recordSolve) {
                update(error.name === 'NotAllowedError'
                    ? 'Allow camera access in Android Settings.'
                    : 'Could not open the camera.');
            }
        } finally {
            pending = undefined;
            if (request !== generation && preferences.recordSolve && !suspended) setupRecorder();
        }
    }

    function startRecorder() {
        if (!preferences.recordSolve || !stream || capture) return;
        try {
            const mimeType = ['video/webm;codecs=vp8', 'video/webm', 'video/mp4']
                .find(type => MediaRecorder.isTypeSupported(type));
            const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
            const current = {recorder, chunks: [], discard: false};
            recorder.addEventListener('dataavailable', event => {
                if (!current.discard && event.data.size) current.chunks.push(event.data);
            });
            recorder.addEventListener('error', () => {
                current.discard = true;
                if (capture === current) capture = undefined;
                update('Recording failed.');
            });
            recorder.addEventListener('stop', () => {
                if (capture !== current) return;
                capture = undefined;
                if (!current.discard && current.chunks.length) {
                    if (url) URL.revokeObjectURL(url);
                    clip = new Blob(current.chunks, {type: recorder.mimeType || current.chunks[0].type});
                    url = URL.createObjectURL(clip);
                    video.src = url;
                    exportStatus.textContent = '';
                    update('Solve video ready');
                } else {
                    update(stream ? 'Camera ready' : '');
                }
            });
            recorder.start(1000);
            capture = current;
            update();
        } catch (error) {
            update('Could not start recording.');
        }
    }

    async function saveVideo() {
        if (!clip || saving) return;
        const selected = clip;
        const type = selected.type.startsWith('video/mp4') ? 'video/mp4' : 'video/webm';
        const name = mobilePlatform.exportName(type === 'video/mp4' ? 'mp4' : 'webm')
            .replace(/\.(mp4|webm)$/, '-' + new Date().toTimeString().slice(0, 8).replace(/:/g, '-') + '.$1');
        saving = true;
        exportStatus.textContent = 'Preparing video…';
        update();
        try {
            const saved = await mobilePlatform.exportVideo(name, selected, type);
            exportStatus.textContent = saved ? 'Video saved' : '';
        } catch (error) {
            exportStatus.textContent = 'Video could not be saved. Try again.';
        } finally {
            saving = false;
            save.disabled = !clip;
        }
    }

    function pause() {
        suspended = true;
        finish(true);
        releaseCamera();
    }

    function resume() {
        suspended = false;
        setupRecorder();
    }

    window.addEventListener('androidpause', pause);
    window.addEventListener('androidresume', resume);
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) pause();
        else resume();
    });

    video.playsInline = true;
    video.preload = 'metadata';

    return {
        setupRecorder, startRecorder,
        stopRecorder: () => finish(false),
        cancelRecorder: () => finish(true),
        hasVideo: () => Boolean(clip),
        recording: () => Boolean(capture),
        saveVideo
    };
}
