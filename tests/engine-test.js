// AdVoid v2 - Engine Test

import { analyseRequest } from "../src/core/controller.js";


const testURLs = [

    "https://doubleclick.net/script.js",

    "https://google-analytics.com/analytics.js",

    "https://coinhive.com/miner.js",

    "https://example.com/image.jpg"

];


async function runTests() {

    console.log("🛡️ AdVoid Engine Test\n");


    for (const url of testURLs) {

        const result = await analyseRequest(url);


        console.log("URL:");
        console.log(url);

        console.log("Result:");
        console.log(result);

        console.log("--------------------");

    }

}


runTests();

