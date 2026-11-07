# AdVoid

AdVoid is a privacy-focused browser-extension project exploring ways to reduce unwanted advertising, tracking and other browsing interruptions.

**Status:** Development project. This repository is not a claim of independent security certification or of complete protection against tracking or advertising.

## What the repository contains

- A browser extension manifest and a separate development manifest.
- Background and content scripts used by the extension.
- A popup interface and extension icons.
- A declarative ruleset configuration for supported browser filtering.

The main manifest identifies the extension as **AdVoid – Smart Ad Blocker** (version 1.0.1). A separate development manifest describes a version 2.0.0 experiment; its presence does not mean that development version is a finished release.

## Design goals

The project explores three practical questions:

1. How can an extension reduce unwanted advertising and browsing interruptions?
2. How can filtering controls remain understandable to the person using the browser?
3. How should privacy, browser compatibility and permission scope be evaluated as the extension develops?

## Permissions and limitations

The main extension manifest requests browser permissions including content scripting, storage, tabs, navigation and network-request-related capabilities. It also declares broad host access (`<all_urls>`).

These permissions warrant review before using the extension with sensitive browsing activity. They do **not**, by themselves, establish that every requested capability is needed, safe or independently assessed.

Filtering effectiveness depends on browser capabilities, rules and the sites being visited. No universal blocking or security guarantee is made here.

## Development approach

This repository documents an ongoing browser-extension experiment. Future work should be evaluated against clear behaviour, permission minimisation, compatibility and practical verification rather than marketing claims.

The README deliberately does not publish browsing history, local settings or personal allowlists.
