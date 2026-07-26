// AdVoid - Production-Ready MV3 Ad Blocker with WORKING COUNTER
let stats = {
  adsBlocked: 0,
  enabled: true,
  whitelistedDomains: [],
  blockedToday: 0,
  lastResetDate: new Date().toDateString()
};

let statsLoaded = false;

// Load stats from storage
chrome.storage.local.get(['stats'], (result) => {
  if (result.stats) {
    stats = result.stats;
    console.log('📊 Loaded stats from storage:', stats);
    
    // Reset daily counter if new day
    const today = new Date().toDateString();
    if (stats.lastResetDate !== today) {
      console.log('🗓️ New day detected, resetting daily counter');
      stats.blockedToday = 0;
      stats.lastResetDate = today;
      chrome.storage.local.set({ stats: stats });
    }
  } else {
    console.log('📊 No saved stats, using defaults');
    chrome.storage.local.set({ stats: stats });
  }
  
  statsLoaded = true;
  updateEnabledState();
  updateBadge();
});

// Track blocked requests using webRequest (read-only, allowed in MV3)
chrome.webRequest.onBeforeRequest.addListener(
  function(details) {
    if (!stats.enabled) return;
    
    const url = details.url.toLowerCase();
    
    // Check if URL matches our block patterns
    const blockPatterns = [
      'doubleclick.net',
      'googlesyndication.com',
      'googleadservices.com',
      'google-analytics.com',
      'facebook.com/tr',
      'connect.facebook.net',
      'scorecardresearch.com',
      'advertising.com',
      'amazon-adsystem.com',
      'adsafeprotected.com',
      'moatads.com',
      'taboola.com',
      'outbrain.com',
      'revcontent.com',
      'adnxs.com',
      'rubiconproject.com',
      'criteo.com',
      'pubmatic.com',
      'casalemedia.com',
      'yieldmo.com',
      'openx.net',
      'adsrvr.org',
      'quantserve.com',
      'hotjar.com',
      'mouseflow.com',
      'coinhive.com',
      'cryptoloot.pro',
      'coin-hive.com',
      'googleads.g.doubleclick.net'
    ];
    
    // Check if URL contains any block pattern
    let isBlocked = false;
    for (const pattern of blockPatterns) {
      if (url.includes(pattern)) {
        isBlocked = true;
        break;
      }
    }
    
    // Check for common ad keywords if not already blocked
    if (!isBlocked) {
      const adKeywords = ['/ads/', '/ad/', '/advertisement', 'adserver', 'tracking.js', 'analytics.js'];
      for (const keyword of adKeywords) {
        if (url.includes(keyword)) {
          isBlocked = true;
          break;
        }
      }
    }
    
    // If blocked, increment counters
    if (isBlocked) {
      stats.adsBlocked++;
      stats.blockedToday++;
      
      // Save to storage (throttled)
      saveStatsThrottled();
      
      // Update badge
      updateBadge();
      
      console.log(`🛡️ AdVoid blocked (Total: ${stats.adsBlocked}, Today: ${stats.blockedToday}):`, details.url);
    }
  },
  { urls: ["<all_urls>"] }
);

// Throttled save to avoid excessive writes
let saveTimeout = null;
function saveStatsThrottled() {
  if (saveTimeout) clearTimeout(saveTimeout);
  
  saveTimeout = setTimeout(() => {
    chrome.storage.local.set({ stats: stats });
    console.log(`💾 Stats saved - Total: ${stats.adsBlocked}, Today: ${stats.blockedToday}`);
  }, 1000); // Save max once per second
}

// Update badge
function updateBadge() {
  if (stats.enabled) {
    const count = stats.blockedToday > 0 ? stats.blockedToday.toString() : '0';
    chrome.action.setBadgeText({ text: count });
    chrome.action.setBadgeBackgroundColor({ color: '#4CAF50' });
  } else {
    chrome.action.setBadgeText({ text: 'OFF' });
    chrome.action.setBadgeBackgroundColor({ color: '#F44336' });
  }
}

// Enable/disable ruleset
async function updateEnabledState() {
  try {
    await chrome.declarativeNetRequest.updateEnabledRulesets({
      enableRulesetIds: stats.enabled ? ["ruleset_1"] : [],
      disableRulesetIds: stats.enabled ? [] : ["ruleset_1"]
    });
    updateBadge();
  } catch (error) {
    console.error('Failed to update rulesets:', error);
  }
}

// Per-site whitelisting
async function updateWhitelist() {
  const rules = await chrome.declarativeNetRequest.getDynamicRules();
  const whitelistRuleIds = rules.filter(r => r.id >= 10000).map(r => r.id);
  
  // Remove old whitelist rules
  if (whitelistRuleIds.length > 0) {
    await chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: whitelistRuleIds
    });
  }
  
  // Add new whitelist rules
  const whitelistRules = stats.whitelistedDomains.map((domain, index) => ({
    id: 10000 + index,
    priority: 2,
    action: { type: "allow" },
    condition: {
      initiatorDomains: [domain],
      resourceTypes: ["main_frame", "sub_frame", "script", "image", "xmlhttprequest"]
    }
  }));
  
  if (whitelistRules.length > 0) {
    await chrome.declarativeNetRequest.updateDynamicRules({
      addRules: whitelistRules
    });
  }
  
  console.log('✅ Whitelist updated:', stats.whitelistedDomains);
}

// Listen for tab changes
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  try {
    const tab = await chrome.tabs.get(activeInfo.tabId);
    if (tab.url) {
      const url = new URL(tab.url);
      const domain = url.hostname;
      const isWhitelisted = stats.whitelistedDomains.includes(domain);
      
      chrome.action.setIcon({
        tabId: tab.id,
        path: isWhitelisted ? {
          "16": "icon16-disabled.png",
          "48": "icon48-disabled.png"
        } : {
          "16": "icon16.png",
          "48": "icon48.png"
        }
      });
    }
  } catch (error) {
    // Ignore errors for special tabs (chrome://, etc.)
  }
});

// Message handling
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('📨 Received message:', request.action);
  
  if (request.action === 'getStats') {
    // Return current stats
    const currentStats = {
      adsBlocked: stats.adsBlocked,
      blockedToday: stats.blockedToday,
      enabled: stats.enabled,
      whitelistedDomains: stats.whitelistedDomains || [],
      lastResetDate: stats.lastResetDate
    };
    console.log('📤 Sending stats:', currentStats);
    sendResponse({ stats: currentStats });
    return true;
  } 
  else if (request.action === 'toggle') {
    stats.enabled = !stats.enabled;
    chrome.storage.local.set({ stats: stats });
    updateEnabledState();
    console.log('🔄 Toggled protection:', stats.enabled);
    sendResponse({ enabled: stats.enabled });
    return true;
  } 
  else if (request.action === 'reset') {
    stats.adsBlocked = 0;
    stats.blockedToday = 0;
    chrome.storage.local.set({ stats: stats });
    updateBadge();
    console.log('🔄 Stats reset');
    sendResponse({ stats: stats });
    return true;
  }
  else if (request.action === 'addPattern') {
    addDynamicRule(request.pattern).then(() => {
      sendResponse({ success: true });
    }).catch((error) => {
      sendResponse({ success: false, error: error.message });
    });
    return true;
  }
  else if (request.action === 'toggleWhitelist') {
    toggleWhitelist(request.domain).then(() => {
      sendResponse({ whitelisted: stats.whitelistedDomains.includes(request.domain) });
    }).catch((error) => {
      sendResponse({ whitelisted: false, error: error.message });
    });
    return true;
  }
  else if (request.action === 'getCurrentDomain') {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0] && tabs[0].url) {
        try {
          const url = new URL(tabs[0].url);
          const domain = url.hostname;
          sendResponse({ domain: domain });
        } catch (e) {
          sendResponse({ domain: 'Unknown' });
        }
      } else {
        sendResponse({ domain: 'Unknown' });
      }
    });
    return true;
  }
  
  return true;
});

// Toggle whitelist
async function toggleWhitelist(domain) {
  const index = stats.whitelistedDomains.indexOf(domain);
  
  if (index === -1) {
    stats.whitelistedDomains.push(domain);
  } else {
    stats.whitelistedDomains.splice(index, 1);
  }
  
  chrome.storage.local.set({ stats: stats });
  await updateWhitelist();
}

// Add dynamic blocking rule
async function addDynamicRule(pattern) {
  const rules = await chrome.declarativeNetRequest.getDynamicRules();
  const userRuleIds = rules.filter(r => r.id >= 1000 && r.id < 10000).map(r => r.id);
  const nextId = userRuleIds.length > 0 ? Math.max(...userRuleIds) + 1 : 1000;
  
  // Check limits
  if (userRuleIds.length >= 4900) {
    throw new Error('Dynamic rule limit reached (5000 max). Please remove some rules.');
  }

  const newRule = {
    id: nextId,
    priority: 1,
    action: { type: "block" },
    condition: {
      urlFilter: pattern,
      resourceTypes: ["script", "image", "xmlhttprequest", "sub_frame"]
    }
  };

  await chrome.declarativeNetRequest.updateDynamicRules({
    addRules: [newRule]
  });

  console.log('✅ Added dynamic rule:', pattern);
}

// Initialize
updateBadge();
console.log('🛡️ AdVoid Active - Counter Ready!');
console.log(`📊 Initial stats - Total: ${stats.adsBlocked}, Today: ${stats.blockedToday}`);
