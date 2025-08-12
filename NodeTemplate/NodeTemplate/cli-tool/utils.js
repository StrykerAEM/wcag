function validateUrl(url) {
  try {
    const urlObj = new URL(url);
    return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
  } catch (error) {
    return false;
  }
}

function showProgress() {
  const chars = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];
  let i = 0;
  
  return setInterval(() => {
    process.stdout.write(`\r${chars[i]} Scanning... Please wait`);
    i = (i + 1) % chars.length;
  }, 100);
}

function formatBytes(bytes, decimals = 2) {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

function sanitizeForCli(text) {
  return text
    .replace(/[\x00-\x1f\x7f-\x9f]/g, '') // Remove control characters
    .replace(/\s+/g, ' ') // Normalize whitespace
    .trim();
}

function groupViolationsByRule(violations) {
  const grouped = {};
  
  violations.forEach(violation => {
    if (!grouped[violation.id]) {
      grouped[violation.id] = {
        id: violation.id,
        description: violation.description,
        help: violation.help,
        helpUrl: violation.helpUrl,
        impact: violation.impact,
        tags: violation.tags,
        nodes: []
      };
    }
    grouped[violation.id].nodes.push(...violation.nodes);
  });
  
  return Object.values(grouped);
}

function calculateImpactScore(violations) {
  const weights = {
    critical: 10,
    serious: 7,
    moderate: 4,
    minor: 1
  };
  
  return violations.reduce((score, violation) => {
    const weight = weights[violation.impact] || 0;
    return score + (weight * violation.nodes.length);
  }, 0);
}

function getTopViolations(violations, limit = 5) {
  return violations
    .sort((a, b) => {
      // Sort by impact first, then by number of nodes
      const impactWeight = { critical: 4, serious: 3, moderate: 2, minor: 1 };
      const aWeight = impactWeight[a.impact] || 0;
      const bWeight = impactWeight[b.impact] || 0;
      
      if (aWeight !== bWeight) {
        return bWeight - aWeight;
      }
      
      return b.nodes.length - a.nodes.length;
    })
    .slice(0, limit);
}

module.exports = {
  validateUrl,
  showProgress,
  formatBytes,
  sanitizeForCli,
  groupViolationsByRule,
  calculateImpactScore,
  getTopViolations
};
