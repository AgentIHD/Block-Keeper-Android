// preferences.js
// Manages preferences and preferences menu including functionality
// Block Keeper
// Created by Dallas McNeil

const mobile = window.mobilePlatform;
const desktop = mobile ? null : require('electron');
const storage = mobile ? mobile.storage : require('electron-json-storage');
var remote = desktop && desktop.remote;
const dialog = remote && remote.dialog;
var fs = desktop && require('fs');
var path = desktop && require('path');

var current = mobile ? '2.2.0 Android preview' : remote.getGlobal('appDetails').version;
$("#versionLabel").prop("innerHTML", "Version " + current);

// Default preferences overrided by loaded preferences
var preferences = {
    theme:0,
    customTheme:["#181818",
     "#F0F0F0",
     "#B0B0B0",
     "#303030",
     "#606060",
     "#E0E0E0"],
    inspection:false,
    split:false,
    timerDetail:2,
    hideTimer:false,
    voice:"none",
    formatTime:true,
    recordSolve:false,
    endSplit:false,
    stackmat:false,
    leftKey:"z",
    rightKey:"/",
    OHSplit:false,
    scrambleSize:4,
    backgroundImage:"",
    autosaveLocation:"",
    timerDelay:0.55,
    scrambleAlign:"right",
    showBestTime:true,
    useMouse:false,
    extendedVideos:false,
    scramblesInList:true,
    metronomeBPM:90,
    onlyList:false,
    videoResolution:720,
    timeSplits:false,
    timerSize:25,
    timerSecondSize:10,
    dataPath:storage.getDefaultDataPath(),
    fastScramblers:false
}

// Preference management functions
var prefs = function() {

    // Preference forms
    var preferencesData = document.forms[3];
    var preferencesInterface = document.forms[2];
    var preferencesTimer = document.forms[1];
    var preferencesGeneral = document.forms[0];

    // Saves preferences to file
    function savePreferences() {
        storage.setDataPath(storage.getDefaultDataPath());
        storage.set("preferences", preferences, function(error) {
            if (error) {
                throw error;
            }
        })
        setStylesheet();
        $("#centreBackground").css("background-image", 'url("' + preferences.backgroundImage + '")');
        $("#scramble").css("text-align", preferences.scrambleAlign);
        $("#scramble").css("font-size", (preferences.scrambleSize * 10) + "px");
        $("#scramble").css("line-height", (preferences.scrambleSize * 10) + "px");

        if (preferences.voice != "none") {
            timer.s7voice(new Audio("sounds/" + preferences.voice + "8s.mp3"));
            timer.s3voice(new Audio("sounds/" + preferences.voice + "12s.mp3"));
        }
    }

    function setFormsFromPreferences() {
        if (mobile) preferencesInterface.uiStyle.value = style.normalizeUIStyle(preferences.uiStyle);
        if (!isNaN(parseInt(preferences.theme)) || preferences.theme == "custom") {
            preferencesInterface.theme.value = preferences.theme;
        } else {
            preferencesInterface.theme.value = 0;
        }
        preferencesTimer.inspection.checked = preferences.inspection;
        preferencesTimer.splitMode.checked = preferences.split;
        preferencesTimer.endSplit.checked = preferences.endSplit;
        preferencesGeneral.timerDetail.value = preferences.timerDetail;
        preferencesTimer.hideTiming.checked = preferences.hideTiming;
        preferencesGeneral.recordSolve.checked = preferences.recordSolve;
        preferencesTimer.voice.value = preferences.voice;
        preferencesGeneral.formatTime.checked = preferences.formatTime;
        preferencesTimer.stackmat.checked = preferences.stackmat;
        preferencesTimer.leftKey.value = preferences.leftKey;
        preferencesTimer.rightKey.value = preferences.rightKey;
        preferencesInterface.scrambleSize.value = preferences.scrambleSize + "";
        preferencesInterface.backgroundImage.value = preferences.backgroundImage;
        preferencesTimer.timerDelay.value = preferences.timerDelay;
        preferencesGeneral.autosaveLocation.value = preferences.autosaveLocation;
        preferencesTimer.OHSplit.checked = preferences.OHSplit;
        preferencesInterface.scrambleAlign.value = preferences.scrambleAlign;
        preferencesInterface.showBestTime.checked = preferences.showBestTime;
        preferencesTimer.useMouse.checked = preferences.useMouse;
        preferencesGeneral.extendedVideos.checked = preferences.extendedVideos;
        preferencesGeneral.scramblesInList.checked = preferences.scramblesInList;
        preferencesGeneral.onlyList.checked = preferences.onlyList;
        preferencesGeneral.videoResolution.value = preferences.videoResolution;
        preferencesTimer.timeSplits.checked = preferences.timeSplits;
        preferencesInterface.timerSecondSize.value = preferences.timerSecondSize;
        preferencesInterface.timerSize.value = preferences.timerSize;
        preferencesData.dataPath.value = preferences.dataPath;
        preferencesGeneral.fastScramblers.checked = preferences.fastScramblers;
    }

    // Loads preferences from file and fills in preferences forms
    function loadPreferences(callback) {
        var setup = function () {
            setStylesheet();

            checkDataPath()
            savePreferences();

            setFormsFromPreferences();

            $("#timer")[0].innerHTML = (0).toFixed(preferences.timerDetail);
            writeTheme(preferences.customTheme);
            $("#centreBackground").css("background-image", 'url("' + preferences.backgroundImage + '")')
            $("#scramble").css("text-align", preferences.scrambleAlign);

            if (preferences.stackmat) {
                stackmat.init();
                stackmat.setCallBack(timer.SMCallback);
            }

            if (preferences.recordSolve) {
                record.setupRecorder();
            }
            callback();
        };

        if (mobile) {
            storage.get("preferences", function(error, saved) {
                if (error) {
                    document.getElementById("startupCover").textContent = "Could not open local settings. Restart Block Keeper to retry.";
                    console.error(error);
                    return;
                }
                Object.assign(preferences, saved, {
                    dataPath: storage.getDefaultDataPath(), extendedVideos: false, stackmat: false
                });
                setup();
            });
            return;
        }

        storage.setDataPath(storage.getDefaultDataPath());
        storage.has("preferences", function (error, hasKey) {
            if (hasKey) {
                storage.get("preferences", function(error, object) {
                   if (!error) {
                        preferences = Object.assign({}, preferences, object); 
                    }
                    setup();
                });
            } else {
                storage.setDataPath(path.join(storage.getDefaultDataPath(),".."));
                storage.has("preferences", function (error, hasKey) {
                    if (hasKey) {
                        if (!fs.existsSync(storage.getDefaultDataPath())) {
                            fs.mkdirSync(storage.getDefaultDataPath());
                        }

                        // Move files to new standard storage location
                        fs.renameSync(path.join(path.join(storage.getDefaultDataPath(),".."), "preferences.json"), path.join(storage.getDefaultDataPath(), "preferences.json"));

                        fs.renameSync(path.join(path.join(storage.getDefaultDataPath(),".."), "puzzles.json"), path.join(storage.getDefaultDataPath(), "puzzles.json"));

                        fs.renameSync(path.join(path.join(storage.getDefaultDataPath(),".."), "puzzlesBackup.json"), path.join(storage.getDefaultDataPath(), "puzzlesBackup.json"));

                        storage.setDataPath(storage.getDefaultDataPath());
                        storage.get("preferences", function(error, object) {
                            if (!error) {
                                 preferences = Object.assign({}, preferences, object); 
                             }
                             setup();
                         });
                    } else {
                        // New user, create preferences
                        checkDataPath();
                        savePreferences();
                        setup();
                    }
                });
            }
        });
    }

    // Initialise preferences dialog
    $("#dialogPreferences").dialog({
        autoOpen:false,
        modal:true,
        show:mobile ? false : "fade",
        hide:mobile ? false : "fade",
        position: {
            my:"center",
            at:"center",
            of:"#background"
        },
        width:"520",
        height:"520"
    }).on('keydown',function(evt) {
        if (evt.keyCode === $.ui.keyCode.ESCAPE) {
            closePreferences();
        } else if (evt.keyCode === 13) {
            savePreferencesForm();
            evt.preventDefault();
        }
        evt.stopPropagation();
    });

    // Open preferences dialog
    function openPreferences() {
        if ($('#dialogPreferences').dialog('isOpen')) {
            closePreferences();
        } else {
            $("#dialogPreferences").dialog("open")
            disableAllElements("preferencesButton");
            globals.menuOpen = true;
        }
    }

    // Close preferences dialog and reset forms
    function closePreferences() {
        setFormsFromPreferences();
        writeTheme(preferences.customTheme);
        if (preferences.stackmat) {
            stackmat.stop();
            stackmat.init();
            stackmat.setCallBack(timer.SMCallback);
        } else {
            stackmat.stop();
        }

        timer.clearTimer();

        $("#dialogPreferences").dialog("close");

        record.setupRecorder();
        setStylesheet();

        enableAllElements();
        globals.menuOpen = false;
    }

    // Save preferences and close dialog
    function savePreferencesForm() {
        if (mobile) preferences.uiStyle = style.normalizeUIStyle(preferencesInterface.uiStyle.value);
        preferences.theme = preferencesInterface.theme.value;
        preferences.inspection = preferencesTimer.inspection.checked;
        preferences.split = preferencesTimer.splitMode.checked;
        preferences.endSplit = preferencesTimer.endSplit.checked;
        preferences.timerDetail = preferencesGeneral.timerDetail.value;
        preferences.hideTiming = preferencesTimer.hideTiming.checked;
        preferences.voice = preferencesTimer.voice.value;
        preferences.formatTime = preferencesGeneral.formatTime.checked;
        preferences.recordSolve = preferencesGeneral.recordSolve.checked;
        preferences.stackmat = preferencesTimer.stackmat.checked;
        preferences.scrambleSize = preferencesInterface.scrambleSize.value;
        preferences.backgroundImage = preferencesInterface.backgroundImage.value;
        preferences.timerDelay = preferencesTimer.timerDelay.value;
        preferences.autosaveLocation = preferencesGeneral.autosaveLocation.value;
        preferences.OHSplit = preferencesTimer.OHSplit.checked;
        preferences.scrambleAlign = preferencesInterface.scrambleAlign.value;
        preferences.showBestTime = preferencesInterface.showBestTime.checked;
        preferences.useMouse = preferencesTimer.useMouse.checked;
        preferences.extendedVideos = preferencesGeneral.extendedVideos.checked;
        preferences.scramblesInList = preferencesGeneral.scramblesInList.checked;
        preferences.onlyList = preferencesGeneral.onlyList.checked;
        preferences.videoResolution = preferencesGeneral.videoResolution.value;
        preferences.timeSplits = preferencesTimer.timeSplits.checked;
        preferences.timerSecondSize = preferencesInterface.timerSecondSize.value;
        preferences.timerSize = preferencesInterface.timerSize.value;
        preferences.fastScramblers = preferencesGeneral.fastScramblers.checked;

        if (preferencesTimer.leftKey.value != "") {
            preferences.leftKey = preferencesTimer.leftKey.value;
        }
        if (preferencesTimer.rightKey.value != "") {
            preferences.rightKey = preferencesTimer.rightKey.value;
        }

        preferences.customTheme = readTheme();
        writeTheme(preferences.customTheme);

        savePreferences();
        events.updateRecords();
        closePreferences();
    }

    // Set the style of the application based on the theme in preferences
    function setStylesheet() {
        if (mobile) style.setUIStyle(preferences.uiStyle);
        if (preferences.theme === "custom") {
            style.setStyle(preferences.customTheme);
        } else if (isNaN(parseInt(preferences.theme))) {
            style.setStyle(globals.themeColors[0]);
        } else {
            style.setStyle(globals.themeColors[parseInt(preferences.theme)]);
        }
    }

    // Set the style of the application based on the theme selected in preferences
    function previewStylesheet() {
        if (preferencesInterface.theme.value == "custom") {
            style.setStyle(readTheme());
        } else {
            style.setStyle(globals.themeColors[preferencesInterface.theme.value]);
        }
        tools.updateTools();
        // Stop forms from refreshing
        return false;
    }

    // Read the theme from the preferences form and return an array of values
    function readTheme() {
        var t = [];
        for (var i = 0; i < 6; i++) {
            t.push(preferencesInterface["theme" + i].value);
        }
        return t;
    }

    // Write the array of values into the preferences form
    function writeTheme(theme) {
        for (var i = 0;i<6;i++) {
            preferencesInterface["theme" + i].value = theme[i];
        }
    }

    $("#tabs").tabs();

    // Import Block Keeper session data from a file
    function importBK() {
        closePreferences();
        if (mobile) {
            mobile.importText('.json,application/json', function(text) {
                const imported = JSON.parse(text.replace(/^\uFEFF/, '')).puzzles;
                if (!events.validSessionData(imported)) {
                    throw new Error('Choose a valid Block Keeper session export.');
                }
                events.mergeEvents(imported);
                events.setEventOptions(document.getElementById('eventSelect'));
                events.saveSessions();
            });
            return;
        }
        dialog.showOpenDialog({
            filters: [{name: 'JSON', extensions: ['json']}]
        }, function(fileNames) {
            if (fileNames === undefined) {
                return;
            } else {
                fs.readFile(fileNames[0], 'utf-8', function(err, data) {
                    if (err) {
                        alert("An error ocurred reading the file:" + err.message);
                        return;
                    }
                    try {
                        var result = JSON.parse(data).puzzles;
                    } catch (err) {
                        alert("An error ocurred reading the file: " + err.message);
                        return;
                    }
                    events.mergeEvents(result);
                    events.setEventOptions($("#eventSelect")[0]);
                })
            }
        });
    }

    // Export Block Keeper session data to a file
    function exportBK() {
        closePreferences();
        if (mobile) {
            mobile.exportText(mobile.exportName('json'), JSON.stringify({ puzzles: events.getAllEvents() }));
            return;
        }
        dialog.showSaveDialog({
            defaultPath:"blockkeeper " + new Date().toLocaleDateString().replace(/\//g,"-") + ".json"
        },function(fileName) {
            if (fileName === undefined){
                return;
            }
            fs.writeFile(fileName, JSON.stringify({
                puzzles:events.getAllEvents()
            }), function (err) {
                if (err) {
                    alert("An error ocurred creating the file: " + err.message);
                }
            });
        });
    }

    var CSData = [];

    function openCSImport(sessions) {
        if (!sessions.length) throw new Error("The csTimer file has no timed sessions.");
        CSData = sessions;
        currentCS = 0;
        globals.menuOpen = true;
        disableAllElements();
        events.setEventOptions($("#eventSelectCSTimer")[0]);
        $("#dialogCSTimer").dialog("open");
        importCSTime(false);
    }

    // Import a csTimer export and choose the destination event for each session.
    function importCS() {
        closePreferences();
        if (mobile) {
            mobile.importText('.json,.txt,application/json,text/plain', function(text) {
                var data = JSON.parse(text.replace(/^\uFEFF/, ''));
                var sessions = Object.keys(data).filter(key => /^session\d+$/.test(key)).map(key => {
                    var session = typeof data[key] === "string" ? JSON.parse(data[key]) : data[key];
                    if (!Array.isArray(session) || !session.every(validCSTime)) {
                        throw new Error("The file contains a result Block Keeper cannot import.");
                    }
                    return session;
                });
                openCSImport(sessions.filter(session => session.length));
            });
            return;
        }
        dialog.showOpenDialog({
            filters:[{name:'JSON', extensions: ['json', 'txt']}]
        }, function(fileNames) {
            if (fileNames === undefined) return;
            fs.readFile(fileNames[0], 'utf-8', function(err, data) {
                if (err) {
                    alert("An error occurred reading the file: " + err.message);
                    return;
                }
                try {
                    var parsed = JSON.parse(data);
                    var sessions = Object.keys(parsed).filter(key => key !== "properties")
                        .map(key => JSON.parse(parsed[key])).filter(session => session.length);
                    openCSImport(sessions);
                } catch (error) {
                    alert("An error occurred reading the file: " + error.message);
                }
            });
        });
    }

    function validCSTime(record) {
        if (!Array.isArray(record) || !Array.isArray(record[0])) return false;
        var [penalty, time, ...splits] = record[0];
        return [0, 2000, -1].includes(penalty) && Number.isFinite(time) && time >= 0 &&
            splits.every((value, index) => Number.isFinite(value) && value >= 0 &&
                value <= (index === 0 ? time : splits[index - 1]));
    }

    function convertCSTime(record) {
        var [[penalty, time, ...splits], scramble, comment, date] = record;
        return {
            time: time / 1000,
            result: penalty === 2000 ? "+2" : penalty === -1 ? "DNF" : "OK",
            scramble: typeof scramble === "string" ? scramble : "",
            comment: typeof comment === "string" ? comment : "",
            date: Number.isFinite(date) && date > 0 ? date * 1000 : Date.now(),
            split: splits.reverse().map(value => value / 1000)
        };
    }

    // Initialise csTimer import dialog
    $("#dialogCSTimer").dialog({
        autoOpen:false,
        modal:true,
        hide:"fade",
        show:"fade",
        position: {
            my:"center",
            at:"center",
            of:"#background"
        },
        width:"380",
        height:"353"
    })

    var currentCS = 0;

    // Imports csTimer session into selected event
    function importCSTime(doImport) {
        if (currentCS < CSData.length) {
            if (doImport) {
                events.setCurrentEvent($("#eventSelectCSTimer")[0].value);
                events.createSession();
                events.getCurrentSession().name = "csTimer Import " + (currentCS + 1);
                if (mobile) {
                    var session = events.getCurrentSession();
                    session.records = CSData[currentCS].map(convertCSTime);
                    session.date = session.records[0].date;
                    $("#eventSelect").val($("#eventSelectCSTimer").val());
                    events.saveSessions();
                    scramble.resetList();
                } else {
                    events.shouldUpdateStats(false);
                    for (var i = 0; i < CSData[currentCS].length; i++) {
                        if (CSData[currentCS][i][0][0] === 2000) {
                            events.createRecord(CSData[currentCS][i][0][1] / 1000, "+2");
                        } else if (CSData[currentCS][i][0][0] === -1) {
                            events.createRecord(CSData[currentCS][i][0][1] / 1000, "DNF");
                        } else {
                            events.createRecord(CSData[currentCS][i][0][1] / 1000, "OK");
                        }
                        events.getCurrentSession().records[i].scramble = CSData[currentCS][i][1];
                        events.getCurrentSession().records[i].comment = CSData[currentCS][i][2];
                    }
                    events.shouldUpdateStats(true);
                }
                events.setSessionOptions($("#sessionSelect")[0]);
                events.updateRecords(true);
                currentCS++;
            }
            if (CSData[currentCS] && CSData[currentCS].length > 0) {
                var str = (CSData[currentCS][0][0][1] / 1000);
                if ((CSData[currentCS][0][0][0] === 2000)) {
                    str = ((CSData[currentCS][0][0][1] / 1000) + 2) + "+";
                } else if ((CSData[currentCS][0][0][0] === -1)) {
                    str = "DNF (" + (CSData[currentCS][0][0][1] / 1000)+ ")";
                }
                $("#messageCSTimer").prop("innerHTML","Session " + (currentCS + 1) + " of " + CSData.length + "<br>Session begins with the following record.<br><br>" + str + "<br><br>Please select the event you would like this session to be placed into. Press 'Import' once you have made your choice.");
            } else {
                currentCS++;
                importCSTime(false);
            }
        } else {
            globals.menuOpen = false;
            $("#dialogCSTimer").dialog("close");
            enableAllElements();
        }
    }

    function cancelCSTime() {
        globals.menuOpen = false;
        $("#dialogCSTimer").dialog("close");
        enableAllElements();
    }

    // Export the existing flat Block Keeper CSV format.
    function exportCSV() {
        closePreferences();
        if (mobile) {
            mobile.exportText(mobile.exportName('csv'), sessionCSV(), 'text/csv');
            return;
        }
        dialog.showSaveDialog({
            defaultPath:"blockkeeper " + new Date().toLocaleDateString().replace(/\//g, "-") + ".csv"
        }, function(fileName) {
            if (fileName === undefined) return;
            fs.writeFile(fileName, sessionCSV(), function(err) {
                if (err) alert("An error occurred creating the file: " + err.message);
            });
        });
    }

    function sessionCSV() {
        var rows = ["Event,Session,SessionOrder,Order,Time,Result,Scramble,Split,Date,FormattedDate,Comment"];
        var quote = value => '"' + String(value == null ? "" : value).replace(/"/g, '""') + '"';
        events.getAllEvents().forEach((event) => {
            (event.sessions || []).forEach((session, sessionIndex) => {
                session.records.forEach((record, recordIndex) => {
                    var date = record.date || 0;
                    var split = record.split && record.split.length ? record.split[0] : 0;
                    rows.push([
                        quote(event.name), quote(session.name), sessionIndex + 1, recordIndex + 1,
                        record.time, record.result, quote(record.scramble), split,
                        date, quote(new Date(date).toUTCString()), quote(record.comment)
                    ].join(","));
                });
            });
        });
        return rows.join("\n");
    }

    // Open dialog to select image for background image
    function selectImage() {
        dialog.showOpenDialog({
            filters:[]
        },function (fileNames) {
            if (fileNames === undefined) {
                return;
            } else {
                preferencesInterface.backgroundImage.value = fileNames[0].replace(new RegExp("\\\\", "g"), "/");
            }
        })
    }

    // Open dialog to select a video autosave location
    function selectLocation() {
        dialog.showOpenDialog({
            filters:[],
            properties:['openDirectory']
        },function (fileNames) {
            if (fileNames === undefined) {
                return;
            } else {
                preferencesGeneral.autosaveLocation.value = fileNames[0].replace(new RegExp("\\\\", "g"), "/");
            }
        })
    }

    function setDataPathLoad() {
        dialog.showOpenDialog({
            filters:[],
            properties: ['openDirectory']
        }, function(fileNames) {
            if (fileNames === undefined) {
                return;
            } else {
                if (fs.existsSync(path.join(fileNames[0],"puzzles.json"))) {
                    preferencesData.dataPath.value = fileNames[0].replace(new RegExp("\\\\", "g"), "/");
                    preferences.dataPath = preferencesData.dataPath.value;
                    savePreferencesForm();
                    try {
                        events.loadSessions(function() {

                        });
                    } catch (e) {
                        
                    }
                } else {
                    alert("'puzzles.json' wasn't found in selected directory");
                }
            }
        });
    };

    function setDataPathSave() {
        dialog.showOpenDialog({
            filters:[],
            properties: ['openDirectory']
        }, function(fileNames) {
            if (fileNames === undefined) {
                return;
            } else {
                preferencesData.dataPath.value = fileNames[0].replace(new RegExp("\\\\", "g"), "/");
                preferences.dataPath = preferencesData.dataPath.value;
                events.saveSessions();
                savePreferencesForm();
            }
        });
    }

    function checkDataPath() {
        if (mobile) return;

        if (!fs.existsSync(preferences.dataPath)) {
            alert("Data auto-save location inaccessible. Setting back to default.");
            preferences.dataPath = storage.getDefaultDataPath();
            preferencesData.dataPath.value = storage.getDefaultDataPath();
            savePreferences();
        }
    }

    function setup(callback) {
        loadPreferences(callback);
    }
    
    // Wait until fully loaded
    return {
        setup:setup,
        openPreferences:openPreferences,
        closePreferences:closePreferences,
        savePreferences:savePreferencesForm,
        selectLocation:selectLocation,
        selectImage:selectImage,
        previewStylesheet:previewStylesheet,
        setStylesheet:setStylesheet,
        readTheme:readTheme,
        importCS:importCS,
        importCSTime:importCSTime,
        cancelCSTime:cancelCSTime,
        importBK:importBK,
        exportBK:exportBK,
        exportCSV:exportCSV,
        setDataPathLoad:setDataPathLoad,
        setDataPathSave:setDataPathSave,
        checkDataPath:checkDataPath
    };
}()
