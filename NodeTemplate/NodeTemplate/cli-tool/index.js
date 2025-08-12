#!/usr/bin/env node

const readline = require('readline');
const { scanWebsite } = require('./scanner');
const { generateReport } = require('./reporter');
const { validateUrl, showProgress } = require('./utils');

async function main() {
  console.log('🔍 WCAG 2.1 vs 2.2 Accessibility Compliance Scanner');
  console.log('================================================\n');

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const promptUser = (question) => {
    return new Promise((resolve) => {
      rl.question(question, (answer) => {
        resolve(answer);
      });
    });
  };

  try {
    const url = await promptUser('Enter URL to scan (include https://): ');
    
    if (!validateUrl(url)) {
      console.log('❌ Please enter a valid URL starting with http or https');
      rl.close();
      return;
    }

    console.log(`\n🌐 Scanning ${url}...`);
    console.log('This may take a few moments...\n');

    // Show progress indicator
    const progressInterval = showProgress();

    try {
      // Run both WCAG scans
      const results = await scanWebsite(url);
      
      // Clear progress indicator
      clearInterval(progressInterval);
      process.stdout.write('\n');

      // Generate and display report
      generateReport(results, url);

    } catch (error) {
      clearInterval(progressInterval);
      process.stdout.write('\n');
      
      if (error.message.includes('net::ERR_NAME_NOT_RESOLVED')) {
        console.log('❌ Error: Could not resolve the URL. Please check if the website is accessible.');
      } else if (error.message.includes('net::ERR_CONNECTION_REFUSED')) {
        console.log('❌ Error: Connection refused. The website may be down or blocking requests.');
      } else if (error.message.includes('TimeoutError')) {
        console.log('❌ Error: Request timed out. The website took too long to respond.');
      } else {
        console.log(`❌ Error scanning website: ${error.message}`);
      }
      
      console.log('\n💡 Troubleshooting tips:');
      console.log('  • Ensure the URL is correct and accessible');
      console.log('  • Check your internet connection');
      console.log('  • Try a different website to test the tool');
    }

  } catch (error) {
    console.log(`❌ Unexpected error: ${error.message}`);
  } finally {
    rl.close();
  }
}

// Handle process termination gracefully
process.on('SIGINT', () => {
  console.log('\n\n👋 Scan interrupted by user. Goodbye!');
  process.exit(0);
});

process.on('uncaughtException', (error) => {
  console.log(`\n❌ Unexpected error: ${error.message}`);
  process.exit(1);
});

if (require.main === module) {
  main();
}

module.exports = { main };
