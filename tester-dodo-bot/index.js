require('dotenv').config();
const { App } = require('@slack/bolt');

// Initialize Bolt app
const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  signingSecret: process.env.SLACK_SIGNING_SECRET,
});

/**
 * Validates the repository format (must contain '/')
 * @param {string} repo - Repository string (e.g., "org/repo")
 * @returns {boolean}
 */
function isValidRepo(repo) {
  return repo && repo.includes('/') && repo.split('/').length === 2 && repo.split('/').every(part => part.length > 0);
}

/**
 * Validates the URL format (must start with http:// or https://)
 * @param {string} url - URL string
 * @returns {boolean}
 */
function isValidUrl(url) {
  if (!url) return false;
  // Remove Slack's URL formatting if present (e.g., <https://example.com|example.com> or <https://example.com>)
  const cleanUrl = url.replace(/^<|>$/g, '').split('|')[0];
  return cleanUrl.startsWith('http://') || cleanUrl.startsWith('https://');
}

/**
 * Validates the testing type (must be 'frontend' or 'backend')
 * @param {string} type - Testing type
 * @returns {boolean}
 */
function isValidTestType(type) {
  return type === 'frontend' || type === 'backend';
}

/**
 * Cleans a URL by removing Slack's formatting
 * @param {string} url - Raw URL from Slack
 * @returns {string} - Clean URL
 */
function cleanUrl(url) {
  if (!url) return '';
  // Slack wraps URLs in < > and may add |display_text
  return url.replace(/^<|>$/g, '').split('|')[0];
}

/**
 * Parses the command text into arguments
 * @param {string} text - Raw command text
 * @returns {object} - Parsed arguments
 */
function parseArguments(text) {
  if (!text || !text.trim()) {
    return { repo: null, url: null, testType: null };
  }

  // Split by whitespace, but handle URLs wrapped in < >
  const parts = [];
  let current = '';
  let inBrackets = false;

  for (const char of text) {
    if (char === '<') {
      inBrackets = true;
      current += char;
    } else if (char === '>') {
      inBrackets = false;
      current += char;
    } else if (char === ' ' && !inBrackets) {
      if (current.trim()) {
        parts.push(current.trim());
      }
      current = '';
    } else {
      current += char;
    }
  }

  if (current.trim()) {
    parts.push(current.trim());
  }

  return {
    repo: parts[0] || null,
    url: parts[1] || null,
    testType: parts[2]?.toLowerCase() || null,
  };
}

// Slash command handler for /testerDoDo
app.command('/testerdodo', async ({ command, ack, respond }) => {
  // Acknowledge immediately to prevent timeout
  await ack();

  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📥 Received /testerDoDo command');
  console.log(`   User: ${command.user_name}`);
  console.log(`   Channel: ${command.channel_name}`);
  console.log(`   Text: "${command.text}"`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  // Parse arguments
  const { repo, url, testType } = parseArguments(command.text);
  const cleanedUrl = cleanUrl(url);

  console.log('🔍 Parsed arguments:');
  console.log(`   repo: ${repo}`);
  console.log(`   url: ${cleanedUrl}`);
  console.log(`   testType: ${testType}`);

  // Validate all arguments
  const isRepoValid = isValidRepo(repo);
  const isUrlValid = isValidUrl(url);
  const isTypeValid = isValidTestType(testType);

  console.log('✅ Validation results:');
  console.log(`   repo valid: ${isRepoValid}`);
  console.log(`   url valid: ${isUrlValid}`);
  console.log(`   testType valid: ${isTypeValid}`);

  // Check if all validations pass
  if (isRepoValid && isUrlValid && isTypeValid) {
    console.log('✨ Command is valid! Sending success response...');

    await respond({
      response_type: 'in_channel',
      text: `🚀 *TesterDoDo Command Received!*

• *Repository:* ${repo}
• *URL:* ${cleanedUrl}
• *Testing Type:* ${testType}

_(Next steps: triggering test pipeline in future stages...)_`,
    });

    console.log('📤 Success response sent!');
  } else {
    console.log('❌ Command is invalid! Sending error response...');

    // Build specific error messages
    const errors = [];
    if (!isRepoValid) errors.push('• `repo` must be in format `org/repo`');
    if (!isUrlValid) errors.push('• `url` must start with `http://` or `https://`');
    if (!isTypeValid) errors.push('• Third argument must be exactly `frontend` or `backend`');

    await respond({
      response_type: 'ephemeral',
      text: `❌ *Invalid command usage.*

*Correct format:*
\`/testerDoDo <org/repo> <url> <frontend|backend>\`

*Issues found:*
${errors.join('\n')}

*Example:*
\`/testerDoDo my-org/my-repo https://beta.myapp.com frontend\``,
    });

    console.log('📤 Error response sent!');
  }
});

// Start the app
(async () => {
  const port = process.env.PORT || 3000;
  await app.start(port);
  console.log('');
  console.log('═══════════════════════════════════════════════════════');
  console.log('  🤖 TesterDoDo Bot is running!');
  console.log('═══════════════════════════════════════════════════════');
  console.log(`  📡 Listening on port ${port}`);
  console.log('  🔗 Expose with: ngrok http ' + port);
  console.log('  📝 Slash command: /testerDoDo <repo> <url> <type>');
  console.log('═══════════════════════════════════════════════════════');
  console.log('');
})();
