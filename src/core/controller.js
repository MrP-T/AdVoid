// AdVoid v2 - Main Protection Controller

import { matchRule } from "./rules.js";
import { classifyBlockedItem } from "./classifier.js";
import { processBlockedRequest } from "./engine.js";


async function analyseRequest(url) {

    const match = matchRule(url);


    // Nothing matched
    if (!match.matched) {

        return {
            blocked: false,
            category: "unknown",
            reason: "No matching rule"
        };

    }


    const category = classifyBlockedItem(url);


    const decision = await processBlockedRequest(url);


    return {

        blocked: decision.blocked,

        category: category,

        matchedRule: match.pattern,

        reason: decision.reason || "Rule matched"

    };

}


export {
    analyseRequest
};

