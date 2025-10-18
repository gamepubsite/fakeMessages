/**
 * Basic validation script for the Fake Messages plugin
 * This script validates the plugin structure and provides installation instructions
 */

const fs = require('fs');
const path = require('path');

function validatePlugin() {
    console.log('🔍 Validating Fake Messages Plugin...\n');

    // Check if plugin file exists
    const pluginPath = path.join(__dirname, 'fakeMessages.tsx');
    if (!fs.existsSync(pluginPath)) {
        console.error('❌ Plugin file not found:', pluginPath);
        return false;
    }

    // Read plugin file
    const pluginContent = fs.readFileSync(pluginPath, 'utf8');

    // Basic structure checks
    const checks = [
        {
            name: 'Plugin export',
            test: () => pluginContent.includes('export default'),
            message: 'Plugin should have a default export'
        },
        {
            name: 'Plugin name',
            test: () => pluginContent.includes('name: "FakeMessages"'),
            message: 'Plugin should have correct name'
        },
        {
            name: 'Plugin description',
            test: () => pluginContent.includes('description:'),
            message: 'Plugin should have a description'
        },
        {
            name: 'Authors field',
            test: () => pluginContent.includes('authors:'),
            message: 'Plugin should have authors field'
        },
        {
            name: 'Commands array',
            test: () => pluginContent.includes('commands:'),
            message: 'Plugin should have commands array'
        },
        {
            name: 'Options object',
            test: () => pluginContent.includes('options:'),
            message: 'Plugin should have options object'
        },
        {
            name: 'Start function',
            test: () => pluginContent.includes('start()'),
            message: 'Plugin should have start function'
        },
        {
            name: 'Stop function',
            test: () => pluginContent.includes('stop()'),
            message: 'Plugin should have stop function'
        },
        {
            name: 'sendFakeMessage function',
            test: () => pluginContent.includes('function sendFakeMessage'),
            message: 'Plugin should have sendFakeMessage function'
        },
        {
            name: 'openFakeMessageModal function',
            test: () => pluginContent.includes('function openFakeMessageModal'),
            message: 'Plugin should have openFakeMessageModal function'
        }
    ];

    let passed = 0;
    let failed = 0;

    console.log('Running validation checks...\n');

    checks.forEach(check => {
        if (check.test()) {
            console.log(`✅ ${check.name}: ${check.message}`);
            passed++;
        } else {
            console.log(`❌ ${check.name}: ${check.message}`);
            failed++;
        }
    });

    console.log(`\n📊 Results: ${passed} passed, ${failed} failed`);

    if (failed === 0) {
        console.log('\n🎉 Plugin validation successful!');
        console.log('\n📋 Installation Instructions:');
        console.log('1. Copy fakeMessages.tsx to your Vencord plugins directory');
        console.log('2. No "plugins" file needed - Vencord auto-discovers plugins');
        console.log('3. Restart Discord completely (close from system tray)');
        console.log('4. Enable in settings: User Settings → Vencord → Plugins → FakeMessages');
        console.log('\n💡 Usage:');
        console.log('- Click the 📝 button in chat input');
        console.log('- Use /fake-message command');
        console.log('- Check README.md for detailed instructions');
        return true;
    } else {
        console.log('\n❌ Plugin validation failed. Please fix the issues above.');
        return false;
    }
}

// Check if README exists
function checkReadme() {
    const readmePath = path.join(__dirname, 'README.md');
    if (fs.existsSync(readmePath)) {
        console.log('✅ README.md found');
        return true;
    } else {
        console.log('⚠️  README.md not found');
        return false;
    }
}

// Run validation
if (validatePlugin() && checkReadme()) {
    console.log('\n🚀 Plugin is ready for installation!');
} else {
    console.log('\n🔧 Please fix the issues above before installing.');
    process.exit(1);
}