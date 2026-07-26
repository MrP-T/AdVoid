// AdVoid v2 - Protection Engine

import { classifyBlockedItem } from "./classifier.js";
import { recordBlock } from "./stats.js";
import { loadSettings } from "../storage/settings.js";


async function processBlockedRequest(url) {

    const settings = await loadSettings();

    // Protection disabled
    if (!settings.enabled) {
        return {
            blocked: false,
            reason: "Protection disabled"
        };
    }


    const category = classifyBlockedItem(url);


    // Check if current mode allows blocking this category

    if (settings.protection[category] === false) {

        return {
            blocked: false,
            category: category,
            reason: "Category disabled"
        };

    }


    // Record the event

    recordBlock(category);


    return {
        blocked: true,
        category: category
    };

}


export {
    processBlockedRequest
};
