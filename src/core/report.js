// AdVoid v2 - Protection Reporting


import { getStats } from "./stats.js";


// Generate protection summary

function generateReport() {

    const stats = getStats();


    return {

        summary: {

            totalBlocked: stats.totalBlocked,

            advertising: stats.advertising,

            tracking: stats.tracking,

            security: stats.security,

            annoyances: stats.annoyances,

            unknown: stats.unknown

        },


        generated: new Date().toISOString()

    };

}


function formatReport() {

    const report = generateReport();


    return `
AdVoid Protection Report

Advertising blocked:
${report.summary.advertising}

Tracking prevented:
${report.summary.tracking}

Security blocked:
${report.summary.security}

Annoyances removed:
${report.summary.annoyances}

Unknown:
${report.summary.unknown}

Total:
${report.summary.totalBlocked}
`;

}


export {
    generateReport,
    formatReport
};
