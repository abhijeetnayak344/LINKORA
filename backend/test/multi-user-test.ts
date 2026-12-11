import { authService } from '../src/modules/auth/auth.service';
import { usersService } from '../src/modules/users/users.service';
import { friendsService } from '../src/modules/friends/friends.service';
import { conversationsService } from '../src/modules/messages/conversations.service';
import { messagesService } from '../src/modules/messages/messages.service';
import { prisma } from '../src/utils/prisma';

let passed = 0;
let failed = 0;

function assert(cond: boolean, name: string) {
  if (cond) {
    console.log(`  ✅ [PASS] ${name}`);
    passed++;
  } else {
    console.error(`  ❌ [FAIL] ${name}`);
    failed++;
  }
}

async function runMultiUserFlow() {
  console.log('\n============================================================');
  console.log('🚀 LINKORA: Full Multi-User Messaging & Security Test Suite');
  console.log('============================================================\n');

  const ts = Date.now();
  const userA_data = {
    username: `alice_${ts}`,
    email: `alice_${ts}@test.linkora.io`,
    password: 'Password123!',
    displayName: 'Alice Vance',
  };
  const userB_data = {
    username: `bob_${ts}`,
    email: `bob_${ts}@test.linkora.io`,
    password: 'Password123!',
    displayName: 'Bob Smith',
  };
  const userC_data = {
    username: `eve_attacker_${ts}`,
    email: `eve_${ts}@test.linkora.io`,
    password: 'Password123!',
    displayName: 'Eve Intruder',
  };

  try {
    // 1. User A registers
    console.log('Step 1: User A Registration');
    const regA = await authService.register(userA_data);
    assert(Boolean(regA.user.id), `User A (${userA_data.username}) registered with ID ${regA.user.id}`);
    assert(Boolean(regA.accessToken), 'User A received access token');

    // 2. User B registers
    console.log('\nStep 2: User B Registration');
    const regB = await authService.register(userB_data);
    assert(Boolean(regB.user.id), `User B (${userB_data.username}) registered with ID ${regB.user.id}`);
    assert(Boolean(regB.accessToken), 'User B received access token');

    // 3. Both log in using separate sessions
    console.log('\nStep 3: Independent Session Authentication');
    const loginA = await authService.login(userA_data.username, userA_data.password);
    const loginB = await authService.login(userB_data.username, userB_data.password);
    assert(loginA.accessToken !== loginB.accessToken, 'Distinct JWT access tokens issued for each session');

    // 4. User A searches for User B
    console.log('\nStep 4: Username-Based User Discovery');
    const searchResults = await usersService.searchUsers(userB_data.username, regA.user.id);
    assert(searchResults.some((u) => u.username === userB_data.username), `User A discovered User B (@${userB_data.username}) via search`);

    // 5. User A sends a friend request
    console.log('\nStep 5: Send Friend Request');
    const friendReq = await friendsService.sendFriendRequest(regA.user.id, userB_data.username);
    assert(friendReq.status === 'PENDING', 'Friend request recorded as PENDING');

    // 6. User B accepts
    console.log('\nStep 6: User B Accepts Friend Request');
    const acceptRes = await friendsService.respondFriendRequest(regB.user.id, friendReq.id, true);
    assert(acceptRes.status === 'ACCEPTED', 'Friend request accepted and status set to ACCEPTED');

    // 7. Both start a private conversation
    console.log('\nStep 7: Initiate Private Conversation');
    const conv = await conversationsService.getOrCreateDirectConversation(regA.user.id, regB.user.id);
    assert(Boolean(conv.id), `Direct conversation created with ID ${conv.id}`);
    assert(conv.members.length === 2, 'Conversation includes exactly 2 members');

    // 8. User A sends a message
    console.log('\nStep 8: User A Dispatches Private Message');
    const msgA = await messagesService.sendMessage(regA.user.id, {
      conversationId: conv.id,
      content: 'Hello Bob! This is a real-time message on LINKORA.',
    });
    assert(Boolean(msgA.message.id), 'Message committed to database ledger');
    assert(msgA.message.content === 'Hello Bob! This is a real-time message on LINKORA.', 'Message content matches payload');

    // 9. User B retrieves the message without refreshing
    console.log('\nStep 9: User B Real-Time Message Retrieval');
    const msgsB = await messagesService.getConversationMessages(conv.id, regB.user.id);
    assert(msgsB.length === 1 && msgsB[0].content === msgA.message.content, 'User B retrieved User A message from conversation');

    // 10. User B replies
    console.log('\nStep 10: User B Replies');
    const msgB = await messagesService.sendMessage(regB.user.id, {
      conversationId: conv.id,
      content: 'Hey Alice! I received your message in real-time. Connecting & earning together!',
      replyToId: msgA.message.id,
    });
    assert(Boolean(msgB.message.id), 'Reply committed to database ledger');

    // 11. User A retrieves the reply
    console.log('\nStep 11: User A Receives Reply');
    const msgsA = await messagesService.getConversationMessages(conv.id, regA.user.id);
    assert(msgsA.length === 2, 'Conversation contains both messages in sequential order');
    assert(msgsA[1].replyToId === msgA.message.id, 'Reply context linked to original message ID');

    // 12. Both refresh their browsers (simulated by cold querying database)
    console.log('\nStep 12: Browser Refresh / Persistence Test');
    const coldMsgsA = await messagesService.getConversationMessages(conv.id, regA.user.id);
    const coldMsgsB = await messagesService.getConversationMessages(conv.id, regB.user.id);
    assert(coldMsgsA.length === 2 && coldMsgsB.length === 2, 'All messages remain persistent after state refresh');

    // 13. Both log out and log in again
    console.log('\nStep 13: Re-authentication & Session Restoration');
    await authService.logout(loginA.refreshToken);
    await authService.logout(loginB.refreshToken);

    const reLoginA = await authService.login(userA_data.username, userA_data.password);
    const reLoginB = await authService.login(userB_data.username, userB_data.password);
    assert(Boolean(reLoginA.accessToken && reLoginB.accessToken), 'Both users re-authenticated successfully');

    // 14. Conversation history remains available
    console.log('\nStep 14: History Available Across Logins');
    const persistentHistory = await messagesService.getConversationMessages(conv.id, reLoginA.user.id);
    assert(persistentHistory.length === 2, 'Complete conversation history preserved across login sessions');

    // 15 & 16. Verify unauthorized users cannot access or send to the conversation!
    console.log('\nStep 15 & 16: Security & Access Control Enforcement');
    const regC = await authService.register(userC_data);

    let unauthorizedReadBlocked = false;
    try {
      await messagesService.getConversationMessages(conv.id, regC.user.id);
    } catch (err: any) {
      if (err.message.includes('Access denied')) {
        unauthorizedReadBlocked = true;
      }
    }
    assert(unauthorizedReadBlocked, 'Unauthorized user (Eve) blocked from reading private conversation');

    let unauthorizedSendBlocked = false;
    try {
      await messagesService.sendMessage(regC.user.id, {
        conversationId: conv.id,
        content: 'Malicious injected message',
      });
    } catch (err: any) {
      if (err.message.includes('not a member')) {
        unauthorizedSendBlocked = true;
      }
    }
    assert(unauthorizedSendBlocked, 'Unauthorized user (Eve) blocked from sending message to private conversation');

    // Clean up temporary test entities
    await prisma.conversation.delete({ where: { id: conv.id } }).catch(() => {});
    await prisma.user.deleteMany({
      where: { id: { in: [regA.user.id, regB.user.id, regC.user.id] } },
    }).catch(() => {});

    // Summary
    console.log('\n============================================================');
    console.log(`📊 Multi-User Test Suite: ${passed} PASSED, ${failed} FAILED`);
    console.log('============================================================\n');

    if (failed > 0) process.exit(1);
  } catch (err) {
    console.error('Test execution failed:', err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runMultiUserFlow();
