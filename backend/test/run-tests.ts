import { authService } from '../src/modules/auth/auth.service';
import { rewardService } from '../src/modules/rewards/rewards.service';
import { serversService } from '../src/modules/servers/servers.service';
import { channelsService } from '../src/modules/channels/channels.service';
import { messagesService } from '../src/modules/messages/messages.service';
import { couplesService } from '../src/modules/couples/couples.service';
import { adminService } from '../src/modules/admin/admin.service';
import { usersService } from '../src/modules/users/users.service';
import { conversationsService } from '../src/modules/messages/conversations.service';
import { prisma } from '../src/utils/prisma';

let passedCount = 0;
let failedCount = 0;

function assert(condition: boolean, testName: string) {
  if (condition) {
    console.log(`  ✅ PASS: ${testName}`);
    passedCount++;
  } else {
    console.error(`  ❌ FAIL: ${testName}`);
    failedCount++;
  }
}

async function runAllTests() {
  console.log('🧪 Starting LINKORA Automated Comprehensive Backend Tests...\n');

  try {
    // TEST 1: Auth Registration
    console.log('--- TEST GROUP 1: Authentication & Profiles ---');
    const testUsername = `tester_${Date.now()}`;
    const testEmail = `${testUsername}@test.linkora.io`;

    const regResult = await authService.register({
      email: testEmail,
      username: testUsername,
      password: 'StrongPassword123!',
      displayName: 'Test Runner',
    });

    assert(Boolean(regResult.user.id), 'Register creates user with ID');
    assert(regResult.user.rewardBalance?.currentBalance === 50, 'New user receives 50 pts welcome bonus');
    assert(Boolean(regResult.accessToken && regResult.refreshToken), 'Returns access and refresh tokens');

    // TEST 2: Login
    const loginResult = await authService.login(testUsername, 'StrongPassword123!');
    assert(loginResult.user.id === regResult.user.id, 'Login successful with matching userId');

    // TEST 3: Login Rejection on bad password
    let failedLoginCaught = false;
    try {
      await authService.login(testUsername, 'WrongPassword!');
    } catch {
      failedLoginCaught = true;
    }
    assert(failedLoginCaught, 'Login rejects invalid password');

    // TEST GROUP 2: Reward Engine & Anti-Abuse
    console.log('\n--- TEST GROUP 2: LINKORA Reward Engine & Anti-Abuse ---');

    // Valid Message Engagement
    const testMsg1 = 'Hello Linkora! This is a genuine high-effort message for community engagement.';
    const reward1 = await rewardService.processEngagement({
      userId: regResult.user.id,
      activityType: 'MESSAGE',
      content: testMsg1,
      referenceId: 'ref_1',
    });
    assert(reward1.awarded === true, 'First valid message awards points');
    assert(reward1.points === 2, 'Points awarded match MESSAGE rule (2 pts)');

    // Duplicate message detection
    const rewardDuplicate = await rewardService.processEngagement({
      userId: regResult.user.id,
      activityType: 'MESSAGE',
      content: testMsg1,
      referenceId: 'ref_dup',
    });
    assert(rewardDuplicate.awarded === false, 'Duplicate message blocked by anti-abuse engine');
    assert(rewardDuplicate.reason.includes('Duplicate'), 'Reason explicitly mentions duplicate message detection');

    // Short message / spam detection
    const rewardShort = await rewardService.processEngagement({
      userId: regResult.user.id,
      activityType: 'MESSAGE',
      content: 'hi',
      referenceId: 'ref_short',
    });
    assert(rewardShort.awarded === false, 'Low-effort short message blocked');

    // Streak Check-in
    const streakResult = await rewardService.processDailyStreak(regResult.user.id);
    assert(streakResult.streak >= 1, 'Daily streak engine records user streak');

    // Dashboard Data
    const dashData = await rewardService.getDashboard(regResult.user.id);
    assert(dashData.balance.currentBalance > 50, 'Balance accurately reflects bonuses and rewards');
    assert(dashData.leaderboard.length > 0, 'Leaderboard generated with top ranking members');

    // TEST GROUP 3: Servers, Channels & Permissions
    console.log('\n--- TEST GROUP 3: Servers, Channels & Roles ---');
    const server = await serversService.createServer(regResult.user.id, {
      name: 'Cyberpunk Syndicate',
      description: 'Futuristic gaming and crypto rewards community',
      isPublic: true,
    });
    assert(Boolean(server.id), 'Server created successfully');

    const channel = await channelsService.createChannel(regResult.user.id, {
      serverId: server.id,
      name: 'crypto-talk',
      topic: 'Discussing decentralized rewards',
      type: 'TEXT',
    });
    assert(channel.name === 'crypto-talk', 'Channel created with sanitized name');

    // Non-member access check
    const userServers = await serversService.getUserServers(regResult.user.id);
    assert(userServers.some((s) => s.id === server.id), 'Created server appears in user server list');

    // TEST GROUP 4: Messaging & Real-Time Data
    console.log('\n--- TEST GROUP 4: Messaging System ---');
    const sentMsg = await messagesService.sendMessage(regResult.user.id, {
      channelId: channel.id,
      content: 'Welcome to our new server channel! Real-time messaging test.',
    });
    assert(Boolean(sentMsg.message.id), 'Channel message saved to PostgreSQL/SQLite ledger');

    // Reaction
    const reactRes = await messagesService.toggleReaction(sentMsg.message.id, regResult.user.id, '🔥');
    assert(reactRes.action === 'added', 'Emoji reaction added to message');

    // Pinning
    const pinnedMsg = await messagesService.togglePin(sentMsg.message.id, regResult.user.id);
    assert(pinnedMsg.isPinned === true, 'Message pinned successfully');

    // TEST GROUP 5: Couple Mode
    console.log('\n--- TEST GROUP 5: Couple Mode Dual Consent & Privacy ---');
    const partnerUser = await authService.register({
      email: `partner_${Date.now()}@test.linkora.io`,
      username: `partner_${Date.now()}`,
      password: 'StrongPassword123!',
      displayName: 'Partner User',
    });

    const coupleInvite = await couplesService.sendInvitation(
      regResult.user.id,
      partnerUser.user.id,
      'Starlight Duo'
    );
    assert(coupleInvite.status === 'PENDING', 'Couple Mode starts in PENDING until mutual consent');

    // Accept
    const acceptRes = await couplesService.respondInvitation(
      partnerUser.user.id,
      coupleInvite.id,
      true
    );
    assert(acceptRes.status === 'ACTIVE', 'Couple Mode activates upon partner consent');

    // TEST GROUP 6: Admin Analytics
    console.log('\n--- TEST GROUP 6: Platform Administration & Analytics ---');
    const analytics = await adminService.getAnalytics();
    assert(analytics.totalUsers >= 4, 'Analytics reports total users in platform');
    assert(analytics.totalMessages >= 2, 'Analytics tracks messages sent');
    assert(analytics.totalPointsAwarded > 0, 'Analytics aggregates points ledger volume');

    // TEST GROUP 7: Redeem Store, Invite-Link Security & Read Receipts
    console.log('\n--- TEST GROUP 7: Redeem Store, Invite-Link Security & Read Receipts ---');
    const idOnlyUser = await authService.register({
      username: `idonly_${Date.now()}`,
      password: 'Password123!',
    });
    assert(Boolean(idOnlyUser.user.id), 'ID-only registration without email works');
    assert(Boolean(idOnlyUser.user.inviteCode), 'New user receives a personal invite code');

    const directoryBefore = await usersService.getDirectory(idOnlyUser.user.id);
    assert(!directoryBefore.some((u) => u.id === regResult.user.id), 'Contact directory hides unrelated strangers');

    // Stranger cannot initiate DM without invite link or friend acceptance
    let strangerBlocked = false;
    try {
      await conversationsService.getOrCreateDirectConversation(idOnlyUser.user.id, regResult.user.id);
    } catch (err: any) {
      if (err.message.includes('Security restriction')) strangerBlocked = true;
    }
    assert(strangerBlocked, 'Stranger cannot start a DM without an invite or accepted contact request');

    // Register a second user via idOnlyUser's personal invite link
    const invitedUser = await authService.register({
      username: `invited_${Date.now()}`,
      password: 'Password123!',
      inviteCode: idOnlyUser.user.inviteCode!,
    });
    assert(Boolean(invitedUser.invitedConversationId), 'Registering via invite link auto-connects and creates chat');

    const directoryAfter = await usersService.getDirectory(idOnlyUser.user.id);
    assert(directoryAfter.some((u) => u.id === invitedUser.user.id), 'Invited user appears in private contacts');

    const storeCatalog = await rewardService.getStoreCatalog(idOnlyUser.user.id);
    const girlsItems = storeCatalog.items.filter((i) => i.category === 'GIRLS');
    const mensItems = storeCatalog.items.filter((i) => i.category === 'MENS');
    assert(girlsItems.length >= 8, 'Store catalog includes rich Girls collection');
    assert(mensItems.length >= 3, 'Store catalog includes curated Mens collection');

    // Starter item costs 45 pts, idOnlyUser has 50 pts welcome bonus
    const starterItem = storeCatalog.items.find((i) => i.pointsCost <= 50);
    assert(Boolean(starterItem), 'Affordable starter reward exists for newly registered user');
    const redeemRes = await rewardService.redeemRewardItem(idOnlyUser.user.id, starterItem!.id, 'Gift wrap please');
    assert(redeemRes.currentBalance === 50 - starterItem!.pointsCost, 'Redeem deducts points accurately');
    assert(redeemRes.redemption.redemptionCode.startsWith('LINKORA-'), 'Redemption generates unique voucher code');

    // Verify insufficient points check blocks expensive item
    const expensiveItem = storeCatalog.items.find((i) => i.pointsCost > 100);
    let insufficientBlocked = false;
    try {
      await rewardService.redeemRewardItem(idOnlyUser.user.id, expensiveItem!.id);
    } catch (err: any) {
      if (err.message.includes('Insufficient points')) insufficientBlocked = true;
    }
    assert(insufficientBlocked, 'Redeem blocks purchase when user lacks enough points');

    // Direct conversation & read receipts between invite-connected users
    const dmConv = await conversationsService.getOrCreateDirectConversation(idOnlyUser.user.id, invitedUser.user.id);
    const dmMsg = await messagesService.sendMessage(idOnlyUser.user.id, {
      conversationId: dmConv.id,
      content: 'Hey! Testing WhatsApp-style read receipts in LINKORA.',
    });
    const readRes = await messagesService.markConversationAsRead(dmConv.id, invitedUser.user.id);
    assert(readRes.messageIds.includes(dmMsg.message.id), 'Conversation read receipt marks incoming message as READ');

    // Clean up temporary test entities
    await prisma.conversation.delete({ where: { id: dmConv.id } }).catch(() => {});
    await prisma.server.delete({ where: { id: server.id } }).catch(() => {});
    await prisma.user.deleteMany({
      where: { id: { in: [regResult.user.id, partnerUser.user.id, idOnlyUser.user.id, invitedUser.user.id] } },
    }).catch(() => {});

    console.log(`\n========================================`);
    console.log(`📊 Test Results: ${passedCount} PASSED, ${failedCount} FAILED`);
    console.log(`========================================\n`);

    if (failedCount > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Unhandled test failure:', err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runAllTests();
