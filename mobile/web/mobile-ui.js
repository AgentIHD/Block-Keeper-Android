(() => {
    const picker = document.createElement('dialog');
    picker.id = 'mobileSelectPicker';
    const options = document.createElement('div');
    picker.append(options);
    document.body.append(picker);

    let owner;
    function openPicker(select) {
        if (picker.open || select.disabled || select.multiple || select.size > 1) return;
        owner = select;
        picker.setAttribute('aria-label', select.getAttribute('aria-label') || select.title ||
            select.closest('[title]')?.title || 'Choose an option');
        options.replaceChildren();
        for (const option of select.options) {
            if (option.hidden) continue;
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = option.text;
            button.disabled = option.disabled || option.parentElement.disabled;
            button.setAttribute('aria-pressed', String(option.selected));
            button.addEventListener('click', () => {
                picker.close();
                if (select.selectedIndex !== option.index) {
                    select.selectedIndex = option.index;
                    select.dispatchEvent(new Event('input', { bubbles: true }));
                    select.dispatchEvent(new Event('change', { bubbles: true }));
                }
            });
            options.append(button);
        }
        picker.showModal();
        const selected = options.querySelector('[aria-pressed="true"]:enabled') || options.querySelector('button:enabled');
        selected?.focus();
        selected?.scrollIntoView({ block: 'nearest' });
    }

    picker.addEventListener('click', event => {
        if (event.target === picker) picker.close();
    });
    picker.addEventListener('close', () => {
        if (owner?.isConnected) owner.focus();
    });

    function isPickerSelect(control) {
        return control instanceof HTMLSelectElement && !control.multiple && control.size <= 1;
    }

    document.addEventListener('pointerdown', event => {
        if (isPickerSelect(event.target)) event.preventDefault();
    }, true);
    document.addEventListener('click', event => {
        if (!isPickerSelect(event.target)) return;
        event.preventDefault();
        openPicker(event.target);
    }, true);
    document.addEventListener('keydown', event => {
        if (event.target instanceof HTMLSelectElement && ['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(event.key)) {
            event.preventDefault();
            openPicker(event.target);
        }
    });
})();

(() => {
    const nav = document.getElementById('mobileNav');
    const buttons = [...nav.querySelectorAll('[data-panel]')];
    const settings = document.getElementById('mobileSettings');

    const title = document.querySelector('#mobileHeader h1');
    const selection = document.getElementById('mobileSelection');
    const eventSelect = document.getElementById('eventSelect');
    const eventButton = document.getElementById('eventButton');
    const sessionContainer = document.getElementById('sessionContainer');
    const sessionActions = document.getElementById('sessionButtons');

    const eventRow = document.createElement('div');
    eventRow.id = 'mobileEventRow';
    eventSelect.before(eventRow);
    eventRow.append(eventSelect, eventButton);

    const sessionControls = document.createElement('div');
    sessionControls.id = 'mobileSessionControls';
    sessionContainer.before(sessionControls);
    sessionControls.append(sessionContainer, sessionActions);

    const toolsBar = document.createElement('div');
    toolsBar.id = 'mobileToolsBar';
    const toolSelect = document.getElementById('toolSelect');
    toolSelect.before(toolsBar);
    toolsBar.append(toolSelect, document.getElementById('addToolButton'));

    const backdrop = document.createElement('div');
    backdrop.id = 'sessionActionsBackdrop';
    backdrop.setAttribute('aria-hidden', 'true');
    backdrop.addEventListener('click', () => events.resetUI());
    document.addEventListener('click', event => {
        if (event.target.classList.contains('ui-widget-overlay') && $('#dialogManageEvents').dialog('isOpen')) {
            events.closeEvents();
        }
    }, true);
    document.getElementById('content').append(backdrop);
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && events.sessionButtonsShowing()) {
            event.preventDefault();
            events.resetUI();
        }
    });
    const graph = document.getElementById('mobileSessionTrend').getContext('2d');
    const actions = [...document.querySelectorAll('#mobileResults button')];
    const quickValues = {
        Time: document.getElementById('quickBest'),
        Ao5: document.getElementById('quickAo5'),
        Ao12: document.getElementById('quickAo12')
    };

    function updateSummary() {
        Object.values(quickValues).forEach(value => { value.textContent = '–'; });
        for (const row of document.getElementById('sessionStats').rows) {
            const label = row.cells[0]?.textContent.trim();
            if (quickValues[label]) {
                const cell = row.cells[label === 'Time' ? 2 : 1];
                quickValues[label].textContent = cell.textContent.trim();
            }
        }
        const records = events.getCurrentSession().records;
        actions.forEach(button => { button.disabled = !records.length; });
        if (document.body.dataset.panel === 'solves') tools.drawSessionTrend(graph);
    }

    selection.append(eventSelect, sessionContainer.querySelector('select'));
    function showPanel(name) {
        if (globals.menuOpen || timer.timerRunning()) return;
        document.body.dataset.panel = name;
        title.textContent = name === 'solves' ? 'Session statistics' : name === 'tools' ? 'Tools' : 'Block Keeper';
        if (name === 'solves') {
            eventRow.prepend(eventSelect);
            sessionContainer.prepend(document.getElementById('sessionSelect'));
        } else {
            selection.append(eventSelect, document.getElementById('sessionSelect'));
        }
        updateSummary();
        buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.panel === name)));
        if (name === 'tools') tools.updateTools();
    }

    document.addEventListener('sessionstatsupdated', updateSummary);
    actions.forEach(button => button.addEventListener('click', () => {
        if (globals.menuOpen || timer.timerRunning()) return;
        const count = events.getCurrentSession().records.length;
        if (!count) return;
        if (button.dataset.result === 'delete' && !confirm('Delete the latest solve?')) return;
        events.setCurrentRecord(count - 1);
        const change = {OK: events.recordResultOK, '+2': events.recordResult2, DNF: events.recordResultDNF, delete: events.deleteRecord};
        change[button.dataset.result]();
    }));

    buttons.forEach(button => button.addEventListener('click', () => showPanel(button.dataset.panel)));
    $('#dialogPreferences, #dialogManageEvents').each(function() {
        $(this).dialog('widget').addClass('mobile-centered-dialog');
    });
    settings.addEventListener('click', () => {
        if (!timer.timerRunning()) prefs.openPreferences();
    });
    const uiStyle = document.forms.preferencesInterface.uiStyle;
    uiStyle.addEventListener('change', () => style.setUIStyle(uiStyle.value));
    const timerForm = document.forms.preferencesTimer;
    const splitLabel = timerForm.splitMode.parentElement;
    splitLabel.title = 'Require two contacts on the timer surface';
    splitLabel.childNodes[1].textContent = 'Two-contact mode (keyboard: ';
    timerForm.endSplit.parentElement.lastChild.textContent = ' Stop with two contacts';
    document.body.dataset.panel = 'timer';
    buttons[0].setAttribute('aria-pressed', 'true');

    const preview = document.getElementById('previewButton');
    preview.setAttribute('aria-label', 'Play last solve video');
    document.getElementById('mobileCameraControls').append(preview);

    // These controls rely on desktop file paths or hardware pending device tests.
    const desktopOnly = [
        '[name=extendedVideos]',
        '[name=autosaveLocation]', '[name=stackmat]', '[name=useMouse]',
        '[name=backgroundImage]', '[onclick*="setDataPath"]'
    ];
    document.querySelectorAll(desktopOnly.join(',')).forEach(control => {
        const row = control.closest('p');
        if (row) row.hidden = true;
    });
})();
