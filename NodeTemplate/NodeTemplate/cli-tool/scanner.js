const puppeteer = require('puppeteer');
const { source: axeSource } = require('axe-core');

async function runAxeScan(url, wcagVersion) {
  let browser;
  
  try {
    browser = await puppeteer.launch({
      args: [
        '--no-sandbox', 
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--disable-gpu'
      ],
      headless: true,
    });
    
    const page = await browser.newPage();
    
    // Set user agent to avoid blocking
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');
    
    // Set viewport for consistent results
    await page.setViewport({ width: 1280, height: 720 });
    
    // Navigate to page with timeout
    await page.goto(url, { 
      waitUntil: 'networkidle2', 
      timeout: 30000 
    });

    // Inject axe-core
    await page.evaluate(axeSource);

    // Run accessibility scan
    const results = await page.evaluate(async (wcagVersion) => {
      const config = {
        runOnly: {
          type: 'tag',
          values: wcagVersion === '2.1' 
            ? ['wcag2a', 'wcag2aa'] 
            : ['wcag2a', 'wcag2aa', 'wcag22aa'],
        },
      };
      
      return await axe.run(config);
    }, wcagVersion);

    return results;
    
  } catch (error) {
    throw new Error(`Failed to scan with WCAG ${wcagVersion}: ${error.message}`);
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

function getNewViolations(newer, older) {
  const olderIds = new Set();
  
  // Create a set of existing violations from the older standard
  for (const v of older.violations) {
    for (const node of v.nodes) {
      olderIds.add(v.id + '|' + node.target.join(','));
    }
  }

  // Filter new violations that weren't in the older standard
  return newer.violations.filter(v => {
    return v.nodes.some(n => !olderIds.has(v.id + '|' + n.target.join(',')));
  }).map(v => ({
    ...v,
    nodes: v.nodes.filter(n => !olderIds.has(v.id + '|' + n.target.join(',')))
  })).filter(v => v.nodes.length > 0);
}

function analyzeViolationTrends(wcag21Results, wcag22Results) {
  const wcag21ViolationTypes = {};
  const wcag22ViolationTypes = {};
  
  // Count violations by rule ID for WCAG 2.1
  wcag21Results.violations.forEach(violation => {
    wcag21ViolationTypes[violation.id] = (wcag21ViolationTypes[violation.id] || 0) + violation.nodes.length;
  });
  
  // Count violations by rule ID for WCAG 2.2
  wcag22Results.violations.forEach(violation => {
    wcag22ViolationTypes[violation.id] = (wcag22ViolationTypes[violation.id] || 0) + violation.nodes.length;
  });
  
  return {
    wcag21ViolationTypes,
    wcag22ViolationTypes,
    totalRulesViolated21: Object.keys(wcag21ViolationTypes).length,
    totalRulesViolated22: Object.keys(wcag22ViolationTypes).length
  };
}

async function scanWebsite(url) {
  console.log('🔄 Running WCAG 2.1 compliance scan...');
  const results21 = await runAxeScan(url, '2.1');
  
  console.log('🔄 Running WCAG 2.2 compliance scan...');
  const results22 = await runAxeScan(url, '2.2');
  
  console.log('🔄 Analyzing differences...');
  const newIssues = getNewViolations(results22, results21);
  const trends = analyzeViolationTrends(results21, results22);
  
  return {
    wcag21: results21,
    wcag22: results22,
    newIssues,
    trends,
    scanTimestamp: new Date().toISOString(),
    scannedUrl: url
  };
}

module.exports = {
  scanWebsite,
  runAxeScan,
  getNewViolations,
  analyzeViolationTrends
};
