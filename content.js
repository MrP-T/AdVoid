
// AdVoid - Advanced Cosmetic Filtering
(function() {
  'use strict';

  // Comprehensive ad selectors
  const adSelectors = [
    // Google Ads
    '.adsbygoogle',
    'ins.adsbygoogle',
    
    // Generic ad containers (safe patterns)
    '[class^="ad-banner"]',
    '[class^="ad-container"]',
    '[class^="ad-wrapper"]',
    '[class^="ad-slot"]',
    '[id^="ad-banner"]',
    '[id^="ad-container"]',
    '[id^="ad-slot"]',
    
    // Ad networks
    'iframe[src*="doubleclick.net"]',
    'iframe[src*="googlesyndication.com"]',
    'iframe[src*="googleadservices.com"]',
    'iframe[src*="amazon-adsystem.com"]',
    
    // Sponsored content
    '[class*="sponsored"]',
    '[data-ad-slot]',
    '[data-google-query-id]',
    'div[id^="google_ads"]',
    
    // Taboola/Outbrain recommendations
    '[class*="taboola"]',
    '[id*="taboola"]',
    '[class*="outbrain"]',
    '[id*="outbrain"]',
    '[class*="revcontent"]',
    
    // Pop-ups and overlays
    '[class*="popup-ad"]',
    '[class*="ad-popup"]',
    '[id*="popup-ad"]',
    
    // Cookie consent banners (annoying ones)
    '#onetrust-consent-sdk',
    '.cookie-consent-banner',
    '[class*="cookie-banner"]',
    '[id*="cookie-consent"]',
    
    // Social media tracking pixels
    'img[src*="facebook.com/tr"]',
    'img[src*="analytics.twitter.com"]',
    
    // Newsletter popups
    '[class*="newsletter-popup"]',
    '[class*="email-popup"]',
    '[id*="newsletter-modal"]'
  ];

  // Aggressive ad patterns (more specific to avoid false positives)
  const aggressiveSelectors = [
    'div[class*=" ad "][class*=" "]',
    'div[id*=" ad "][id*=" "]',
    'aside[class*="advertisement"]',
    'section[class*="advertising"]'
  ];

  // All selectors combined
  const allSelectors = [...adSelectors, ...aggressiveSelectors];

  // Create CSS to hide elements
  const hideCSS = allSelectors.join(',\n') + ' {\n  display: none !important;\n  visibility: hidden !important;\n  opacity: 0 !important;\n  height: 0 !important;\n  width: 0 !important;\n}';

  // Inject CSS immediately
  function injectHideCSS() {
    const style = document.createElement('style');
    style.id = 'advoid-cosmetic';
    style.textContent = hideCSS;
    (document.head || document.documentElement).appendChild(style);
  }

  // Additional CSS for better ad removal
  const enhancedCSS = `
    /* Remove ad spacing */
    [class*="ad-space"] { display: none !important; }
    
    /* Hide sticky ads */
    [style*="position: fixed"][class*="ad"],
    [style*="position: sticky"][class*="ad"] {
      display: none !important;
    }
    
    /* Remove ad placeholders */
    .ad-placeholder,
    [class*="ad-loading"] {
      display: none !important;
    }
    
    /* Block autoplay video ads */
    video[autoplay][muted] {
      display: none !important;
    }
    
    /* Hide bottom/top sticky banners */
    [style*="position:fixed"][style*="bottom:0"],
    [style*="position:fixed"][style*="top:0"] {
      z-index: -1 !important;
    }
  `;

  function injectEnhancedCSS() {
    const style = document.createElement('style');
    style.id = 'advoid-enhanced';
    style.textContent = enhancedCSS;
    (document.head || document.documentElement).appendChild(style);
  }

  // Run CSS injection
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      injectHideCSS();
      injectEnhancedCSS();
    });
  } else {
    injectHideCSS();
    injectEnhancedCSS();
  }

  // DOM-based cleanup for dynamically inserted ads
  function removeAds() {
    // Remove Google AdSense
    document.querySelectorAll('ins.adsbygoogle[data-ad-status="filled"]').forEach(el => {
      if (el.offsetHeight > 0) {
        el.remove();
      }
    });

    // Remove Taboola/Outbrain
    document.querySelectorAll('[id*="taboola"], [id*="outbrain"]').forEach(el => {
      if (el.offsetHeight > 100) { // Only remove if visible
        el.remove();
      }
    });

    // Remove cookie consent overlays
    document.querySelectorAll('[class*="cookie-consent"], [id*="cookie-banner"]').forEach(el => {
      const style = window.getComputedStyle(el);
      if (style.position === 'fixed' || style.position === 'absolute') {
        el.remove();
      }
    });

    // Remove newsletter popups
    document.querySelectorAll('[class*="popup"][class*="newsletter"], [class*="modal"][class*="email"]').forEach(el => {
      const style = window.getComputedStyle(el);
      if (style.position === 'fixed' && style.zIndex > 1000) {
        el.remove();
      }
    });
  }

  // Run cleanup periodically
  setInterval(removeAds, 2000);

  // Block inline scripts that create ads
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => {
        // Block script tags with ad-related content
        if (node.tagName === 'SCRIPT') {
          const src = node.src || '';
          const content = node.textContent || '';
          
          if (src.includes('doubleclick') || 
              src.includes('googlesyndication') ||
              content.includes('adsbygoogle') ||
              content.includes('google_ad_client')) {
            node.remove();
            console.log('🛡️ AdVoid: Blocked inline ad script');
          }
        }
        
        // Block ad iframes
        if (node.tagName === 'IFRAME') {
          const src = node.src || '';
          if (src.includes('doubleclick') || 
              src.includes('googlesyndication') ||
              src.includes('advertising')) {
            node.remove();
            console.log('🛡️ AdVoid: Blocked ad iframe');
          }
        }
      });
    });
  });

  // Start observing
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true
  });

  // Prevent tracking clicks
  document.addEventListener('click', (e) => {
    const target = e.target;
    const href = target.href || target.closest('a')?.href;
    
    if (href && (
        href.includes('doubleclick') ||
        href.includes('ad-click') ||
        href.includes('adclick') ||
        href.includes('tracker')
    )) {
      e.preventDefault();
      e.stopPropagation();
      console.log('🛡️ AdVoid: Blocked tracking click');
    }
  }, true);

  // Block beforeunload popups (annoying exit popups)
  window.addEventListener('beforeunload', (e) => {
    // Allow genuine warnings, block ad popups
    delete e.returnValue;
  });

  console.log('🛡️ AdVoid: Advanced cosmetic filtering active');
})();

