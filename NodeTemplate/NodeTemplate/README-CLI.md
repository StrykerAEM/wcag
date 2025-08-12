# WCAG 2.1 vs 2.2 Accessibility Compliance Scanner

A powerful Node.js CLI tool that compares WCAG 2.1 and 2.2 accessibility compliance by scanning websites and identifying new violations introduced in WCAG 2.2.

## Features

- 🔍 **Comprehensive Scanning**: Automated accessibility testing using axe-core
- 📊 **Side-by-side Comparison**: Compare WCAG 2.1 vs 2.2 violations
- 🆕 **New Issue Detection**: Identify WCAG 2.2-specific accessibility issues
- 📈 **Detailed Reporting**: Element-specific failure reporting with actionable insights
- 🎯 **Priority Recommendations**: Issues sorted by impact and frequency
- ⚡ **Fast & Reliable**: Headless browser automation with Puppeteer

## What's New in WCAG 2.2?

WCAG 2.2 introduces 9 new success criteria focusing on:
- **Mobile accessibility** improvements
- **Cognitive and learning disabilities** support
- **Low vision** accessibility enhancements
- **Motor disabilities** considerations

### New Success Criteria:

**Level A:**
- 2.4.11 Focus Not Obscured (Minimum)
- 3.3.7 Redundant Entry

**Level AA:**
- 2.4.12 Focus Not Obscured (Enhanced)  
- 2.5.8 Target Size (Minimum)
- 3.2.6 Consistent Help
- 3.3.8 Accessible Authentication (Minimum)

**Level AAA:**
- 2.4.13 Focus Appearance
- 3.2.7 Consistent Context  
- 3.3.9 Accessible Authentication (Enhanced)

## Installation

1. **Install dependencies:**
   ```bash
   npm install puppeteer axe-core
   ```

2. **Make the script executable:**
   ```bash
   chmod +x cli-tool/index.js
   