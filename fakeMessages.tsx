/*
 * Vencord, a modification for Discord's desktop app
 * Copyright (c) 2022 Vendicated and contributors
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program.  If not, see <https://www.gnu.org/licenses/>.
*/

import { addChatBarButton, removeChatBarButton } from "@api/ChatButtons";
import { registerCommand, unregisterCommand } from "@api/Commands";
import { Settings } from "@api/Settings";
import { makeLazy } from "@utils/lazy";
import { findByPropsLazy } from "@webpack";
import { FluxDispatcher } from "@webpack/common";
import { MessageStore, UserStore, ChannelStore } from "@webpack/common";

const MessageQueue = makeLazy(() => findByPropsLazy("enqueue", "handleSend", "handleReply"));
const ModalComponents = makeLazy(() => findByPropsLazy("ModalRoot", "ModalHeader", "ModalBody", "ModalFooter"));

interface FakeMessageData {
    content: string;
    authorId: string;
    channelId: string;
    timestamp?: number;
    replyTo?: string;
}

export default {
    name: "FakeMessages",
    description: "Send fake messages as any user",
    authors: [{ name: "FakeMessage Plugin", id: 0n }],

    commands: [
        {
            name: "fake-message",
            description: "Send a fake message as another user",
            options: [
                {
                    name: "user",
                    description: "User ID or mention to fake as",
                    required: true,
                    type: 3, // STRING
                },
                {
                    name: "message",
                    description: "Message content to send",
                    required: true,
                    type: 3, // STRING
                },
                {
                    name: "channel",
                    description: "Channel ID (defaults to current channel)",
                    required: false,
                    type: 3, // STRING
                }
            ],
            execute: (opts: any[]) => {
                const [userOption, messageOption, channelOption] = opts;
                const targetUserId = userOption.value.replace(/[<@!>]/g, "");
                const message = messageOption.value;
                const channelId = channelOption?.value || ChannelStore.getChannelId();

                sendFakeMessage({
                    content: message,
                    authorId: targetUserId,
                    channelId: channelId
                });
            }
        }
    ],

    options: {
        fakeMessage: {
            name: "Fake Message Plugin",
            description: "Plugin for sending fake messages as other users",
            type: 4, // BOOLEAN
            default: true,
            hidden: true
        },
        defaultChannel: {
            name: "Default Channel",
            description: "Default channel ID for fake messages (leave empty for current channel)",
            type: 3, // STRING
            default: ""
        },
        showConfirmation: {
            name: "Show Confirmation",
            description: "Show confirmation dialog before sending fake messages",
            type: 4, // BOOLEAN
            default: true
        },
        autoTimestamp: {
            name: "Auto Timestamp",
            description: "Automatically set message timestamp to current time",
            type: 4, // BOOLEAN
            default: true
        }
    },

    start() {
        console.log("[FakeMessages] Plugin started");

        // Add chat bar button for easy access
        addChatBarButton("fake-message-btn", {
            label: "Fake Message",
            icon: "📝",
            message: "Send a fake message as another user",
            onClick: () => openFakeMessageModal()
        });
    },

    stop() {
        console.log("[FakeMessages] Plugin stopped");
        removeChatBarButton("fake-message-btn");
    }
};

function sendFakeMessage(data: FakeMessageData) {
    const { content, authorId, channelId, timestamp, replyTo } = data;

    try {
        // Get the target user
        const targetUser = UserStore.getUser(authorId);
        if (!targetUser) {
            console.error(`[FakeMessages] User ${authorId} not found`);
            return false;
        }

        // Create fake message object with proper Discord structure
        const fakeMessage = {
            id: generateMessageId(),
            type: 0, // Default message type
            content: content,
            channel_id: channelId,
            author: {
                id: targetUser.id,
                username: targetUser.username,
                discriminator: targetUser.discriminator,
                avatar: targetUser.avatar,
                bot: targetUser.bot || false,
                system: targetUser.system || false,
                mfa_enabled: targetUser.mfa_enabled || false,
                banner: targetUser.banner,
                accent_color: targetUser.accent_color,
                locale: targetUser.locale,
                verified: targetUser.verified || false,
                email: targetUser.email,
                flags: targetUser.flags || 0,
                premium_type: targetUser.premium_type || 0,
                public_flags: targetUser.public_flags || 0
            },
            attachments: [],
            embeds: [],
            mentions: [],
            mention_roles: [],
            pinned: false,
            mention_everyone: false,
            tts: false,
            timestamp: new Date().toISOString(),
            edited_timestamp: null,
            flags: 0,
            components: [],
            nonce: generateNonce(),
            webhook_id: null,
            referenced_message: replyTo ? { id: replyTo } : null
        };

        // Add to message store first
        MessageStore.receiveMessage(channelId, fakeMessage);

        // Dispatch the message to Discord's internal systems
        FluxDispatcher.dispatch({
            type: "MESSAGE_CREATE",
            channelId: channelId,
            message: fakeMessage,
            optimistic: false,
            isPushNotification: false
        });

        // Also trigger local message creation for consistency
        FluxDispatcher.dispatch({
            type: "LOAD_MESSAGES_SUCCESS",
            channelId: channelId,
            messages: [fakeMessage],
            isBefore: false,
            isAfter: false,
            hasMoreBefore: false,
            hasMoreAfter: false,
            limit: 50,
            jump: undefined
        });

        console.log(`[FakeMessages] Sent fake message as ${targetUser.username}: ${content}`);
        return true;

    } catch (error) {
        console.error("[FakeMessages] Error sending fake message:", error);
        return false;
    }
}

function openFakeMessageModal() {
    // Get settings
    const settings = Settings.plugins["FakeMessages"] || {};
    const defaultChannel = settings.defaultChannel || "";
    const showConfirmation = settings.showConfirmation !== false;
    const autoTimestamp = settings.autoTimestamp !== false;

    // Create a simple modal using Discord's modal system
    // For now, we'll use prompts, but this could be enhanced with a proper React modal

    const userId = prompt("Enter the User ID to fake as:");
    if (!userId) return;

    const message = prompt("Enter the message content:");
    if (!message) return;

    // Determine channel
    const currentChannel = ChannelStore.getChannelId();
    let channelId = defaultChannel || currentChannel;

    if (!defaultChannel) {
        const useCurrentChannel = confirm(`Send in current channel (${currentChannel})? Click Cancel to specify different channel`);
        channelId = useCurrentChannel ? currentChannel : prompt("Enter channel ID:");
    } else if (showConfirmation) {
        const useDefaultChannel = confirm(`Send in default channel (${channelId})? Click Cancel to specify different channel`);
        if (!useDefaultChannel) {
            channelId = prompt("Enter channel ID:");
        }
    }

    if (!channelId) return;

    // Show confirmation if enabled
    if (showConfirmation) {
        const confirmMessage = `Send fake message as user ${userId} in channel ${channelId}:\n\n"${message}"`;
        if (!confirm(confirmMessage)) {
            return;
        }
    }

    const success = sendFakeMessage({
        content: message,
        authorId: userId,
        channelId: channelId,
        timestamp: autoTimestamp ? Date.now() : undefined
    });

    if (success) {
        // Show success feedback
        console.log(`[FakeMessages] Successfully sent fake message in channel ${channelId}`);
        if (showConfirmation) {
            alert("Fake message sent successfully!");
        }
    } else {
        alert("Failed to send fake message. Check console for errors.");
    }
}

function generateMessageId(): string {
    // Generate a Discord snowflake-like ID
    const timestamp = Date.now() - 1420070400000; // Discord epoch
    const workerId = Math.floor(Math.random() * 32);
    const processId = Math.floor(Math.random() * 32);
    const increment = Math.floor(Math.random() * 4096);

    const snowflake = (BigInt(timestamp) << 22n) |
                     (BigInt(workerId) << 17n) |
                     (BigInt(processId) << 12n) |
                     BigInt(increment);

    return snowflake.toString();
}

function generateNonce(): string {
    return Math.random().toString(36).substring(2, 15);
}