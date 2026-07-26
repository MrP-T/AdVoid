// AdVoid v2 - Mode Manager


const availableModes = {

    balanced: {
        name: "Balanced",
        description: "Blocks major advertising and common trackers.",
        protection: {
            advertising: true,
            tracking: true,
            security: false,
            annoyances: false
        }
    },


    privacy: {
        name: "Privacy",
        description: "Strong tracking and privacy protection.",
        protection: {
            advertising: true,
            tracking: true,
            security: true,
            annoyances: true
        }
    },


    fortress: {
        name: "Fortress",
        description: "Maximum browser protection.",
        protection: {
            advertising: true,
            tracking: true,
            security: true,
            annoyances: true
        },
        aggressive: true
    }

};


// Get selected mode

function getMode(modeName) {

    return availableModes[modeName] || availableModes.balanced;

}


// List available modes

function listModes() {

    return Object.keys(availableModes);

}


export {
    getMode,
    listModes
};
