// AdVoid v2 - Blocking Category Classifier

const categories = {
  advertising: [
    "doubleclick.net",
    "googlesyndication.com",
    "googleadservices.com",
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


function classifyBlockedItem(url) {

  const lowerURL = url.toLowerCase();

  for (const category in categories) {

    for (const pattern of categories[category]) {

      if (lowerURL.includes(pattern)) {
        return category;
      }

    }
  }

  return "unknown";
}


export { classifyBlockedItem };
