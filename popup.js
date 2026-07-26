// Refresh stats immediately on popup open
function refreshStats() {
  chrome.runtime.sendMessage({ action: 'getStats' }, (response) => {
    if (response && response.stats) {
      console.log('📊 Received stats:', response.stats);
      updateUI(response.stats);
    } else {
      console.error('❌ No stats received');
    }
  });
}

// Get current domain
chrome.runtime.sendMessage({ action: 'getCurrentDomain' }, (response) => {
  if (response && response.domain) {
    document.getElementById('currentDomain').textContent = response.domain;
    
    chrome.runtime.sendMessage({ action: 'getStats' }, (statsResponse) => {
      if (statsResponse && statsResponse.stats) {
        updateUI(statsResponse.stats);
        updateWhitelistButton(statsResponse.stats.whitelistedDomains.includes(response.domain));
      }
    });
  }
});

// Initial load
refreshStats();

// Auto-refresh stats every second
setInterval(() => {
  chrome.runtime.sendMessage({ action: 'getStats' }, (response) => {
    if (response && response.stats) {
      // Update just the numbers without full UI refresh
      document.getElementById('adsBlocked').textContent = response.stats.adsBlocked || 0;
      document.getElementById('blockedToday').textContent = response.stats.blockedToday || 0;
      document.getElementById('whitelistedCount').textContent = (response.stats.whitelistedDomains || []).length;
      console.log(`🔄 Stats updated - Total: ${response.stats.adsBlocked}, Today: ${response.stats.blockedToday}`);
    }
  });
}, 1000);

function updateUI(stats) {
  console.log('🎨 Updating UI with stats:', stats);
  
  document.getElementById('adsBlocked').textContent = stats.adsBlocked || 0;
  document.getElementById('blockedToday').textContent = stats.blockedToday || 0;
  document.getElementById('whitelistedCount').textContent = (stats.whitelistedDomains || []).length;
  
  const toggleBtn = document.getElementById('toggleBtn');
  const status = document.getElementById('status');
  
  if (stats.enabled) {
    toggleBtn.classList.add('enabled');
    toggleBtn.classList.remove('disabled');
    toggleBtn.textContent = '✅ Protection Enabled';
    status.classList.add('active');
    status.classList.remove('inactive');
    status.textContent = '🛡️ Active - Blocking ads and trackers';
  } else {
    toggleBtn.classList.remove('enabled');
    toggleBtn.classList.add('disabled');
    toggleBtn.textContent = '❌ Protection Disabled';
    status.classList.remove('active');
    status.classList.add('inactive');
    status.textContent = '⚠️ Disabled - Ads and trackers NOT blocked';
  }
}

function updateWhitelistButton(isWhitelisted) {
  const btn = document.getElementById('whitelistBtn');
  
  if (isWhitelisted) {
    btn.classList.remove('inactive');
    btn.classList.add('active');
    btn.textContent = '🚫 Remove from Whitelist';
  } else {
    btn.classList.remove('active');
    btn.classList.add('inactive');
    btn.textContent = '✅ Whitelist This Site';
  }
}

// Whitelist button
document.getElementById('whitelistBtn').addEventListener('click', () => {
  const domain = document.getElementById('currentDomain').textContent;
  
  chrome.runtime.sendMessage({ action: 'toggleWhitelist', domain: domain }, (response) => {
    if (response) {
      updateWhitelistButton(response.whitelisted);
      alert(response.whitelisted ? '✅ Site whitelisted' : '🚫 Removed from whitelist');
      refreshStats();
    }
  });
});

// Toggle button
document.getElementById('toggleBtn').addEventListener('click', () => {
  chrome.runtime.sendMessage({ action: 'toggle' }, (response) => {
    if (response) {
      refreshStats();
    }
  });
});

// Reset button
document.getElementById('resetBtn').addEventListener('click', () => {
  if (confirm('Reset all statistics?')) {
    chrome.runtime.sendMessage({ action: 'reset' }, (response) => {
      if (response && response.stats) {
        updateUI(response.stats);
      }
    });
  }
});

// Add custom pattern
document.getElementById('addPatternBtn').addEventListener('click', () => {
  const pattern = document.getElementById('customPattern').value.trim();
  if (pattern) {
    chrome.runtime.sendMessage({ action: 'addPattern', pattern: pattern }, (response) => {
      if (response && response.success) {
        alert('✅ Pattern added successfully!');
        document.getElementById('customPattern').value = '';
      } else {
        alert('❌ Error: ' + (response ? response.error : 'Unknown error'));
      }
    });
  } else {
    alert('Please enter a pattern');
  }
});

// Export settings
document.getElementById('exportBtn').addEventListener('click', () => {
  chrome.runtime.sendMessage({ action: 'getStats' }, (response) => {
    if (response && response.stats) {
      const data = JSON.stringify(response.stats, null, 2);
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'advoid-settings.json';
      a.click();
      URL.revokeObjectURL(url);
    }
  });
});

console.log('🎨 Popup loaded');
