// AdVoid v2 - Rule Management


const rules = {

    advertising: [
        "doubleclick.net",
        "googlesyndication.com",
        "googleadservices.com",
        "amazon-adsystem.com",
        "taboola.com",
        "outbrain.com",
        "criteo.com",
        "pubmatic.com"
    ],


    tracking: [
        "google-analytics.com",
        "facebook.com/tr",
        "connect.facebook.net",
        "hotjar.com",
        "mouseflow.com",
        "quantserve.com"
    ],


    security: [
        "coinhive.com",
        "cryptoloot.pro",
        "coin-hive.com"
    ]

};


// Check URL against rules

function matchRule(url) {

    const target = url.toLowerCase();


    for (const category in rules) {

        for (const pattern of rules[category]) {

            if (target.includes(pattern)) {

                return {
                    matched: true,
                    category: category,
                    pattern: pattern
                };

            }
        }
    }


    return {
        matched: false,
        category: "unknown"
    };

}


export {
    rules,
    matchRule
};
