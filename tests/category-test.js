// AdVoid v2 - Category Test

import { classifyBlockedItem } from "../src/core/classifier.js";


const tests = [

    {
        url: "https://doubleclick.net/ad.js",
        expected: "advertising"
    },

    {
        url: "https://hotjar.com/script.js",
        expected: "tracking"
    },

    {
        url: "https://cryptoloot.pro/miner.js",
        expected: "security"
    }

];


console.log("🛡️ AdVoid Category Test\n");


for (const test of tests) {

    const result = classifyBlockedItem(test.url);

    console.log(
        test.url,
        "=>",
        result,
        result === test.expected ? "✅" : "❌"
    );

}
