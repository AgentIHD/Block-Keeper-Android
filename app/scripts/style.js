// style.js
// Creates CSS to color the UI
// Block Keeper
// Created by Dallas McNeil

const style = function() {
    
    var mobile = window.mobilePlatform;
    var less = mobile ? window.less : require("less");
    
    // Store style sheet
    var styleSheet = "";
    
    // Load style sheet from file
    function loadStyle(data) {
        styleSheet = data.slice(data.indexOf("\n") + 1);
    }

    var mobileStyle;
    if (mobile) {
        mobileStyle = fetch("styles/base.less").then(function(response) {
            if (!response.ok) throw new Error("Could not load the theme stylesheet.");
            return response.text();
        }).then(loadStyle);
    } else {
        require("fs").readFile(require("path").join(__dirname, "styles", "base.less"), "utf8", function(error, data) {
            if (error) throw error;
            loadStyle(data);
        });
    }

    // Use Less to generate style sheet with theme colors to color UI
    function setStyle(colors) {
        if (mobile) {
            mobileStyle.then(function() { renderStyle(colors); }).catch(console.error);
        } else {
            renderStyle(colors);
        }
    }

    function renderStyle(colors) {
        less.render("@background:" + colors[0] + ";@timer:" + colors[1] + ";@scramble:" + colors[2] + ";@base:" + colors[3] + ";@border:" + colors[4] + ";@text:" + colors[5] + ";@scrambleSize:" + preferences.scrambleSize + "vh;@timerSize:" + preferences.timerSize + "vmin;@timerSecondSize:" + preferences.timerSecondSize + "vmin;\n" + styleSheet, function(error, output) {
            if (error) {
                throw error;
            } else {
                // A literal hash inside an SVG data URL is interpreted as a fragment by Android WebView.
                var css = mobile ? output.css.replace(/data:image\/svg\+xml;utf8,[^"]+/g,
                    function(url) { return url.replace(/#/g, "%23"); }) : output.css;
                document.getElementById("theme").textContent = css;
                if (mobile) {
                    document.body.style.setProperty("--bk-background", colors[0]);
                    document.body.style.setProperty("--bk-text", colors[5]);
                    document.body.style.setProperty("--bk-base", colors[3]);
                    document.body.style.setProperty("--bk-border", colors[4]);
                }
            }
        })
    }
    
    function normalizeUIStyle(preset) {
        return ["rounded", "comfy"].includes(preset) ? preset : "classic";
    }

    function setUIStyle(preset) {
        document.body.dataset.uiStyle = normalizeUIStyle(preset);
    }

    return {
        setStyle:setStyle,
        setUIStyle:setUIStyle,
        normalizeUIStyle:normalizeUIStyle
    }
}()
