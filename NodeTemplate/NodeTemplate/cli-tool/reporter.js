function formatImpactLevel(impact) {
  const impacts = {
    'critical': '🔴 Critical',
    'serious': '🟠 Serious', 
    'moderate': '🟡 Moderate',
    'minor': '🟢 Minor'
  };
  return impacts[impact] || `⚪ ${impact}`;
}

function generateSummaryReport(results) {
  const { wcag21, wcag22, newIssues, trends } = results;
  
  console.log('📊 ACCESSIBILITY SCAN SUMMARY');
  console.log('=' .repeat(50));
  console.log(`🌐 Scanned URL: ${results.scannedUrl}`);
  console.log(`📅 Scan Date: ${new Date(results.scanTimestamp).toLocaleString()}`);
  console.log();
  
  console.log('📈 VIOLATION COUNTS');
  console.log('-'.repeat(30));
  console.log(`WCAG 2.1 Violations: ${wcag21.violations.length}`);
  console.log(`WCAG 2.2 Violations: ${wcag22.violations.length}`);
  console.log(`New WCAG 2.2-only violations: ${newIssues.length}`);
  console.log();
  
  console.log('🎯 DETAILED METRICS');
  console.log('-'.repeat(30));
  console.log(`Total elements tested (WCAG 2.1): ${wcag21.testResultCounts?.passes || 0}`);
  console.log(`Total elements tested (WCAG 2.2): ${wcag22.testResultCounts?.passes || 0}`);
  console.log(`Rules violated (WCAG 2.1): ${trends.totalRulesViolated21}`);
  console.log(`Rules violated (WCAG 2.2): ${trends.totalRulesViolated22}`);
  console.log();
}

function generateViolationDetails(violations, title) {
  if (violations.length === 0) {
    console.log(`✅ ${title}: No violations found!`);
    return;
  }
  
  console.log(`🚨 ${title} (${violations.length} violations)`);
  console.log('='.repeat(title.length + 20));
  
  violations.forEach((violation, index) => {
    console.log(`\n${index + 1}. Rule: ${violation.id}`);
    console.log(`   Impact: ${formatImpactLevel(violation.impact)}`);
    console.log(`   Description: ${violation.description}`);
    console.log(`   Help: ${violation.help}`);
    console.log(`   Help URL: ${violation.helpUrl}`);
    console.log(`   Affected Elements: ${violation.nodes.length}`);
    
    violation.nodes.forEach((node, nodeIndex) => {
      console.log(`\n   Element ${nodeIndex + 1}:`);
      console.log(`   └── Target: ${node.target.join(', ')}`);
      console.log(`   └── HTML: ${node.html.substring(0, 100)}${node.html.length > 100 ? '...' : ''}`);
      if (node.failureSummary) {
        console.log(`   └── Issue: ${node.failureSummary.replace(/\n/g, ' ')}`);
      }
    });
    
    if (index < violations.length - 1) {
      console.log('\n' + '-'.repeat(80));
    }
  });
}

function generateNewIssuesReport(newIssues) {
  console.log('\n🆕 NEW WCAG 2.2 SPECIFIC ISSUES');
  console.log('='.repeat(50));
  
  if (newIssues.length === 0) {
    console.log('🎉 Great news! No new WCAG 2.2-specific accessibility issues found.');
    console.log('   Your website appears to be compatible with the new requirements.');
    return;
  }
  
  console.log(`Found ${newIssues.length} new issues that only appear in WCAG 2.2:`);
  
  // Group by impact level
  const byImpact = {};
  newIssues.forEach(issue => {
    if (!byImpact[issue.impact]) byImpact[issue.impact] = [];
    byImpact[issue.impact].push(issue);
  });
  
  const impactOrder = ['critical', 'serious', 'moderate', 'minor'];
  
  impactOrder.forEach(impact => {
    if (byImpact[impact]) {
      console.log(`\n${formatImpactLevel(impact)} Issues (${byImpact[impact].length}):`);
      
      byImpact[impact].forEach(violation => {
        console.log(`\n  📋 Rule: ${violation.id}`);
        console.log(`     Description: ${violation.description}`);
        console.log(`     Elements affected: ${violation.nodes.length}`);
        console.log(`     Learn more: ${violation.helpUrl}`);
        
        violation.nodes.slice(0, 3).forEach((node, idx) => {
          console.log(`     ${idx + 1}. ${node.target.join(', ')}`);
          if (node.failureSummary) {
            console.log(`        └─ ${node.failureSummary.split('\n')[0]}`);
          }
        });
        
        if (violation.nodes.length > 3) {
          console.log(`     ... and ${violation.nodes.length - 3} more elements`);
        }
      });
    }
  });
}

function generateActionableRecommendations(newIssues) {
  console.log('\n💡 ACTIONABLE RECOMMENDATIONS');
  console.log('='.repeat(50));
  
  if (newIssues.length === 0) {
    console.log('✅ Your website meets WCAG 2.2 requirements!');
    console.log('   Continue monitoring for accessibility as you make changes.');
    return;
  }
  
  const recommendations = new Map();
  
  newIssues.forEach(violation => {
    if (!recommendations.has(violation.id)) {
      recommendations.set(violation.id, {
        rule: violation.id,
        description: violation.description,
        help: violation.help,
        helpUrl: violation.helpUrl,
        count: 0,
        impact: violation.impact
      });
    }
    recommendations.get(violation.id).count += violation.nodes.length;
  });
  
  const sortedRecommendations = Array.from(recommendations.values())
    .sort((a, b) => {
      const impactWeight = { critical: 4, serious: 3, moderate: 2, minor: 1 };
      return (impactWeight[b.impact] || 0) - (impactWeight[a.impact] || 0);
    });
  
  console.log('Priority fixes based on impact and frequency:');
  
  sortedRecommendations.forEach((rec, index) => {
    console.log(`\n${index + 1}. ${formatImpactLevel(rec.impact)} ${rec.rule} (${rec.count} elements)`);
    console.log(`   Action: ${rec.help}`);
    console.log(`   Guide: ${rec.helpUrl}`);
  });
  
  console.log('\n🔧 NEXT STEPS:');
  console.log('1. Start with Critical and Serious issues first');
  console.log('2. Use the provided URLs to learn implementation details');
  console.log('3. Test fixes with this tool after implementation');
  console.log('4. Consider automated accessibility testing in your CI/CD pipeline');
}

function generateReport(results, url) {
  console.log('\n');
  generateSummaryReport(results);
  generateNewIssuesReport(results.newIssues);
  generateActionableRecommendations(results.newIssues);
  
  console.log('\n📝 DETAILED VIOLATION REPORTS');
  console.log('='.repeat(50));
  console.log('For complete violation details, the following sections contain');
  console.log('comprehensive information about all accessibility issues found:\n');
  
  // Only show first 5 violations to avoid overwhelming output
  const maxDetails = 5;
  
  if (results.wcag21.violations.length > 0) {
    const limitedViolations = results.wcag21.violations.slice(0, maxDetails);
    generateViolationDetails(limitedViolations, `WCAG 2.1 VIOLATIONS (showing ${limitedViolations.length} of ${results.wcag21.violations.length})`);
    
    if (results.wcag21.violations.length > maxDetails) {
      console.log(`\n... and ${results.wcag21.violations.length - maxDetails} more WCAG 2.1 violations`);
    }
  }
  
  console.log('\n' + '='.repeat(80) + '\n');
  console.log('🏁 Scan completed successfully!');
  console.log(`📊 Total issues found: ${results.wcag22.violations.length}`);
  console.log(`🆕 New WCAG 2.2 issues: ${results.newIssues.length}`);
  console.log('\nFor more detailed analysis, consider running automated testing tools');
  console.log('as part of your development workflow.');
}

module.exports = {
  generateReport,
  generateSummaryReport,
  generateViolationDetails,
  generateNewIssuesReport,
  generateActionableRecommendations
};
