// AdVoid v2 - Chrome Background Controller
// Development Diagnostic Build

import { analyseRequest } from "../core/controller.js";


console.log("🛡️ AdVoid v2 background loaded");
console.log("🔎 AdVoid v2 monitoring browser activity");


// Count observed requests for diagnostics

let requestCount = 0;
let blockedCount = 0;


// Listen to browser requests

chrome.webRequest.onBeforeRequest.addListener(

    async function(details) {

        requestCount++;

        console.log(
            "🌐 Request observed:",
            details.url
        );


        try {

            const result = await analyseRequest(details.url);


            if (result.blocked) {

                blockedCount++;


                console.log(
                    "🛡️ AdVoid blocked:",
                    {
                        category: result.category,
                        rule: result.matchedRule,
                        url: details.url,
                        totalBlocked: blockedCount
                    }
                );

            }


        } catch (error) {

            console.error(
                "❌ AdVoid analysis error:",
                error
            );

        }


    },


    {
        urls: ["<all_urls>"]
    }

);



// Allow popup/debug tools to query status

chrome.runtime.onMessage.addListener(
    
    (request, sender, sendResponse) => {


        if (request.action === "getDebugStats") {


            sendResponse({

                requestsSeen: requestCount,

                blocked: blockedCount

            });


        }


        return true;

    }

);


console.log("✅ AdVoid v2 controller ready");
