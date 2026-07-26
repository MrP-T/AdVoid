// AdVoid v2 - Statistics Engine

const stats = {
    advertising: 0,
    tracking: 0,
    security: 0,
    annoyances: 0,
    unknown: 0,
    totalBlocked: 0,
    lastReset: new Date().toDateString()
};


// Record a blocked item

function recordBlock(category) {

    if (stats[category] !== undefined) {
        stats[category]++;
    } else {
        stats.unknown++;
    }

    stats.totalBlocked++;

}


// Reset statistics

function resetStats() {

    stats.advertising = 0;
    stats.tracking = 0;
    stats.security = 0;
    stats.annoyances = 0;
    stats.unknown = 0;
    stats.totalBlocked = 0;

    stats.lastReset = new Date().toDateString();

}


// Return statistics

function getStats() {

    return stats;

}


export {
    recordBlock,
    resetStats,
    getStats
};
