// AdVoid v2 - Settings Storage Manager

const defaultSettings = {
    enabled: true,

    mode: "balanced",

    whitelistedDomains: [],

    protection: {
        advertising: true,
        tracking: true,
        security: true,
        annoyances: true
    }
};


// Load settings

async function loadSettings() {

    const result = await chrome.storage.local.get(
        ["advoidSettings"]
    );

    if (result.advoidSettings) {
        return {
            ...defaultSettings,
            ...result.advoidSettings
        };
    }

    await saveSettings(defaultSettings);

    return defaultSettings;
}


// Save settings

async function saveSettings(settings) {

    await chrome.storage.local.set({
        advoidSettings: settings
    });

}


// Change mode

async function setMode(mode) {

    const settings = await loadSettings();

    settings.mode = mode;

    await saveSettings(settings);

    return settings;
}


// Toggle protection

async function setEnabled(enabled) {

    const settings = await loadSettings();

    settings.enabled = enabled;

    await saveSettings(settings);

    return settings;
}


export {
    loadSettings,
    saveSettings,
    setMode,
    setEnabled
};

