# Fake Messages Plugin for Vencord

A Vencord plugin that allows you to send fake messages as any user in Discord.

## Features

- Send messages as any user by providing their User ID
- Command-line interface via `/fake-message` command
- Chat bar button for easy access
- Configurable settings for default channel and behavior
- Confirmation dialogs for safety
- Automatic timestamp handling

## Installation

### Option 1: Installed Vencord (Recommended)

1. **Find your installed Vencord plugins directory:**
   - **Windows**: `C:\Users\%USERNAME%\AppData\Roaming\Vencord\plugins\`
   - **Linux**: `~/.config/Vencord/plugins/`
   - **macOS**: `~/Library/Application Support/Vencord/plugins/`

2. **Copy the plugin file:**
   ```bash
   # Copy the plugin to Vencord plugins directory
   copy fakeMessages.tsx "C:\Users\%USERNAME%\AppData\Roaming\Vencord\plugins\"
   ```

3. **Restart Discord completely**

4. **Enable in Vencord settings** (see below)

### Option 2: Building from Source

If you're building Vencord from source:

1. **Install dependencies first:**
   ```bash
   cd "C:\Users\yeetp\OneDrive\Documents\Vencord"
   npm install
   ```
   *This installs required packages like `esbuild` that are missing*

2. **Build Vencord:**
   ```bash
   npm run build
   ```

3. **Install the built version** and copy plugin to installed plugins directory

**Note:** Most users should use **Option 1** (installed Vencord) unless you specifically need to modify Vencord itself.

### Enabling the Plugin

1. **Open Discord Settings** (gear icon ⚙️ in bottom-left)
2. **Go to Vencord → Plugins tab**
3. **Find "FakeMessages" in the list**
4. **Toggle it ON** (switch turns green)
5. **Restart Discord if needed**

### Verification

- ✅ Look for 📝 button in chat input
- ✅ Check console (Ctrl+Shift+I) for errors
- ✅ Try `/fake-message` command

## Usage

### Method 1: Chat Bar Button
1. Click the "📝" button in the chat input area
2. Enter the User ID of the user you want to fake as
3. Enter the message content
4. Choose the channel (or use default)
5. Confirm and send

### Method 2: Command
Use the `/fake-message` command with the following syntax:
```
/fake-message user:<USER_ID> message:<MESSAGE_CONTENT> channel:<CHANNEL_ID>
```

**Parameters:**
- `user`: User ID or mention of the user to fake as (required)
- `message`: Content of the fake message (required)
- `channel`: Channel ID where to send the message (optional, defaults to current channel)

**Examples:**
```
/fake-message user:123456789 message:Hello from a fake user!
/fake-message user:@username message:This appears to be from another user channel:987654321
```

### Method 3: Programmatic
You can also call the plugin functions directly from the browser console:
```javascript
// Send a fake message
Vencord.Plugins.plugins.FakeMessages.sendFakeMessage({
    content: "Hello world!",
    authorId: "123456789",
    channelId: "987654321"
});
```

## Settings

Configure the plugin behavior in Vencord settings:

- **Default Channel**: Set a default channel ID for fake messages (leave empty to use current channel)
- **Show Confirmation**: Enable/disable confirmation dialogs before sending messages
- **Auto Timestamp**: Automatically set message timestamp to current time

## Getting User IDs

To fake messages as a specific user, you need their User ID:

1. Enable Developer Mode in Discord settings (Advanced → Developer Mode)
2. Right-click on a user and select "Copy User ID"
3. Use this ID in the plugin

## Important Notes

- This plugin creates messages that appear to be from other users but are actually sent by your account
- Use responsibly and in accordance with Discord's Terms of Service
- The plugin logs all fake message activity to the console for debugging
- Messages created by this plugin may not persist across Discord restarts or cache clears

## Troubleshooting

### Plugin not loading
- Ensure the file is in the correct plugins directory
- Check that Vencord is properly installed and running
- Look for errors in the console (Ctrl+Shift+I)

### Plugin not showing in Vencord settings
- **Restart Discord completely** (not just reload)
- Check that the plugin file has the `.tsx` extension
- Verify there are no syntax errors in the plugin file
- Look for errors in console when Discord starts

### Plugin enabled but not working
- Check browser console for JavaScript errors
- Verify you're using the correct User IDs
- Ensure you have permission to send messages in the target channel
- Try disabling and re-enabling the plugin

### Build errors with esbuild/node_modules
- **Install dependencies first**: `npm install` in the Vencord source directory
- **Delete node_modules** and reinstall if issues persist: `rm -rf node_modules && npm install`
- **Use installed Vencord** instead of building from source (recommended for most users)

### Messages not appearing
- Verify the User ID is correct (18-digit number)
- Check that the target user exists and is not banned/blocked
- Ensure you have permission to send messages in the target channel
- Check console for any error messages

### TypeScript errors during development
- The TypeScript errors shown in your editor are expected since this is a Vencord plugin
- These errors will not affect functionality when the plugin is properly installed in Vencord

### Finding User IDs
1. Enable Developer Mode in Discord (User Settings → Advanced → Developer Mode)
2. Right-click on any user and select "Copy User ID"
3. The ID should be an 18-digit number

## Development

To modify or extend this plugin:

1. Edit the `fakeMessages.tsx` file
2. The plugin will automatically reload in development mode
3. Check the console for any runtime errors

## License

This plugin follows the same license as Vencord (GNU General Public License v3.0).