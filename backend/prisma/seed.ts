import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { DEFAULT_REWARD_CATALOG } from '../src/modules/rewards/rewardCatalog';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting LINKORA database seeding...');

  // 1. Reward Rules
  const defaultRules = [
    {
      activityType: 'MESSAGE',
      name: 'Active Messaging',
      description: 'Earn points for contributing genuine conversation messages',
      pointsAmount: 2,
      dailyCap: 50,
      cooldownSeconds: 15,
    },
    {
      activityType: 'REACTION',
      name: 'Community Reactions',
      description: 'React to messages and statuses with emojis',
      pointsAmount: 1,
      dailyCap: 20,
      cooldownSeconds: 5,
    },
    {
      activityType: 'STREAK',
      name: 'Daily Engagement Streak',
      description: 'Log in and interact daily to keep your multiplier alive',
      pointsAmount: 25,
      dailyCap: 25,
      cooldownSeconds: 86400,
    },
    {
      activityType: 'CHALLENGE',
      name: 'Challenge Completion',
      description: 'Complete daily and weekly platform quests',
      pointsAmount: 50,
      dailyCap: 250,
      cooldownSeconds: 0,
    },
    {
      activityType: 'COMMUNITY',
      name: 'Community Pioneer',
      description: 'Create popular channels, invite friends, or host voice rooms',
      pointsAmount: 30,
      dailyCap: 120,
      cooldownSeconds: 60,
    },
    {
      activityType: 'COUPLE',
      name: 'Couple Synergy Bonus',
      description: 'Earn together with your linked partner on daily milestones',
      pointsAmount: 35,
      dailyCap: 150,
      cooldownSeconds: 30,
    },
  ];

  for (const rule of defaultRules) {
    await prisma.rewardRule.upsert({
      where: { activityType: rule.activityType },
      update: rule,
      create: rule,
    });
  }
  console.log('✅ Reward rules configured.');

  // 2. Achievements
  const defaultAchievements = [
    {
      code: 'FIRST_MESSAGE',
      name: 'First Words',
      description: 'Sent your very first message on LINKORA',
      icon: '💬',
      pointsValue: 20,
      category: 'ENGAGEMENT',
      requirementCount: 1,
    },
    {
      code: 'REACTION_EXPERT',
      name: 'Expressive Heart',
      description: 'Reacted to 25 messages or statuses',
      icon: '✨',
      pointsValue: 30,
      category: 'SOCIAL',
      requirementCount: 25,
    },
    {
      code: 'STREAK_7',
      name: 'Week Long Dedicated',
      description: 'Maintained a 7-day engagement streak',
      icon: '🔥',
      pointsValue: 100,
      category: 'STREAK',
      requirementCount: 7,
    },
    {
      code: 'COMMUNITY_BUILDER',
      name: 'Community Architect',
      description: 'Created your own server and invited friends',
      icon: '🏛️',
      pointsValue: 75,
      category: 'COMMUNITY',
      requirementCount: 1,
    },
    {
      code: 'COUPLE_PLEDGE',
      name: 'Soulmate Connection',
      description: 'Linked with a partner in Couple Mode',
      icon: '💖',
      pointsValue: 150,
      category: 'COUPLE',
      requirementCount: 1,
    },
    {
      code: 'VOICE_EXPLORER',
      name: 'Audio Vanguard',
      description: 'Joined a voice room for active communication',
      icon: '🎙️',
      pointsValue: 40,
      category: 'ENGAGEMENT',
      requirementCount: 1,
    },
  ];

  for (const ach of defaultAchievements) {
    await prisma.achievement.upsert({
      where: { code: ach.code },
      update: ach,
      create: ach,
    });
  }
  console.log('✅ Achievements configured.');

  // 3. Active Challenges (Daily & Weekly)
  const now = new Date();
  const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
  const endOfWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const defaultChallenges = [
    {
      title: 'Daily Conversationalist',
      description: 'Send at least 5 meaningful messages today',
      activityType: 'MESSAGE',
      targetCount: 5,
      rewardPoints: 40,
      durationType: 'DAILY',
      startDate: now,
      endDate: endOfDay,
    },
    {
      title: 'Reaction Spreader',
      description: 'Add 3 emoji reactions across channels or statuses',
      activityType: 'REACTION',
      targetCount: 3,
      rewardPoints: 20,
      durationType: 'DAILY',
      startDate: now,
      endDate: endOfDay,
    },
    {
      title: 'Weekly Community Champion',
      description: 'Send 25 messages and join a voice room this week',
      activityType: 'MESSAGE',
      targetCount: 25,
      rewardPoints: 120,
      durationType: 'WEEKLY',
      startDate: now,
      endDate: endOfWeek,
    },
  ];

  for (const ch of defaultChallenges) {
    const existing = await prisma.challenge.findFirst({
      where: { title: ch.title },
    });
    if (!existing) {
      await prisma.challenge.create({ data: ch });
    }
  }
  console.log('✅ Challenges configured.');

  // 4. Default Users
  const salt = await bcrypt.genSalt(10);
  const defaultPasswordHash = await bcrypt.hash('password123', salt);

  // Admin User
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@linkora.io' },
    update: { isAdmin: true },
    create: {
      email: 'admin@linkora.io',
      username: 'admin',
      passwordHash: defaultPasswordHash,
      isAdmin: true,
      isVerified: true,
      profile: {
        create: {
          displayName: 'LINKORA System Admin',
          avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=AdminMaster',
          bio: 'Official Platform Administrator & Community Lead at LINKORA.',
          customStatus: '🛡️ Moderating Linkora Ecosystem',
          presence: 'ONLINE',
        },
      },
      rewardBalance: {
        create: {
          currentBalance: 5000,
          totalEarned: 5000,
          level: 10,
          xp: 2500,
          currentStreak: 15,
          highestStreak: 25,
          lastActiveDate: now.toISOString().split('T')[0],
        },
      },
    },
  });

  // Demo User: Alex
  const alexUser = await prisma.user.upsert({
    where: { email: 'alex@linkora.io' },
    update: {},
    create: {
      email: 'alex@linkora.io',
      username: 'alex',
      passwordHash: defaultPasswordHash,
      isVerified: true,
      profile: {
        create: {
          displayName: 'Alex Vance',
          avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=AlexVance',
          bio: 'Full-stack builder, community lover, and gamer. Connecting & earning together on LINKORA!',
          customStatus: '⚡ Building cool WebRTC apps',
          presence: 'ONLINE',
        },
      },
      rewardBalance: {
        create: {
          currentBalance: 320,
          totalEarned: 450,
          level: 4,
          xp: 420,
          currentStreak: 5,
          highestStreak: 12,
          lastActiveDate: now.toISOString().split('T')[0],
        },
      },
    },
  });

  // Demo User: Maya (Alex's partner for Couple Mode showcase)
  const mayaUser = await prisma.user.upsert({
    where: { email: 'maya@linkora.io' },
    update: {},
    create: {
      email: 'maya@linkora.io',
      username: 'maya',
      passwordHash: defaultPasswordHash,
      isVerified: true,
      profile: {
        create: {
          displayName: 'Maya Lin',
          avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=MayaLin',
          bio: 'UI/UX Designer & digital artist. Love coffee, lo-fi beats and shared milestones.',
          customStatus: '🎨 Sketching new Linkora themes',
          presence: 'ONLINE',
        },
      },
      rewardBalance: {
        create: {
          currentBalance: 410,
          totalEarned: 580,
          level: 5,
          xp: 590,
          currentStreak: 5,
          highestStreak: 14,
          lastActiveDate: now.toISOString().split('T')[0],
        },
      },
    },
  });

  // Create Friendship between Alex & Maya
  await prisma.friendship.upsert({
    where: {
      senderId_receiverId: {
        senderId: alexUser.id,
        receiverId: mayaUser.id,
      },
    },
    update: { status: 'ACCEPTED' },
    create: {
      senderId: alexUser.id,
      receiverId: mayaUser.id,
      status: 'ACCEPTED',
    },
  });

  // Create active Couple Link between Alex and Maya
  const existingCouple = await prisma.coupleLink.findFirst({
    where: {
      OR: [
        { user1Id: alexUser.id, user2Id: mayaUser.id },
        { user1Id: mayaUser.id, user2Id: alexUser.id },
      ],
    },
  });

  if (!existingCouple) {
    const couple = await prisma.coupleLink.create({
      data: {
        user1Id: alexUser.id,
        user2Id: mayaUser.id,
        status: 'ACTIVE',
        coupleName: 'Alex & Maya ✨',
        anniversaryDate: new Date('2024-02-14'),
        combinedPoints: 730,
        coupleStreak: 8,
        lastInteractionDate: now.toISOString().split('T')[0],
      },
    });

    await prisma.coupleSharedReward.create({
      data: {
        coupleLinkId: couple.id,
        milestoneName: 'First 500 Combined Points Milestone',
        pointsAwarded: 100,
      },
    });
  }

  // 5. Official Community Server
  let globalServer = await prisma.server.findFirst({
    where: { name: 'LINKORA Global Community' },
  });

  if (!globalServer) {
    globalServer = await prisma.server.create({
      data: {
        name: 'LINKORA Global Community',
        description: 'The official community server for LINKORA creators, members, and earn-enthusiasts!',
        iconUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&h=200&fit=crop',
        ownerId: adminUser.id,
        isPublic: true,
        inviteCode: 'linkora-hq',
      },
    });

    // Categories and Channels
    const generalCat = await prisma.channelCategory.create({
      data: {
        serverId: globalServer.id,
        name: 'WELCOME & RULES',
        position: 0,
      },
    });

    const communityCat = await prisma.channelCategory.create({
      data: {
        serverId: globalServer.id,
        name: 'COMMUNITY LOUNGE',
        position: 1,
      },
    });

    const voiceCat = await prisma.channelCategory.create({
      data: {
        serverId: globalServer.id,
        name: 'VOICE & VIDEO ROOMS',
        position: 2,
      },
    });

    // Channels
    const annChannel = await prisma.channel.create({
      data: {
        serverId: globalServer.id,
        categoryId: generalCat.id,
        name: 'announcements',
        topic: 'Official news, release updates and reward multipliers!',
        type: 'TEXT',
        position: 0,
      },
    });

    const genChannel = await prisma.channel.create({
      data: {
        serverId: globalServer.id,
        categoryId: communityCat.id,
        name: 'general',
        topic: 'Hang out, chat, and earn points with the community.',
        type: 'TEXT',
        position: 1,
      },
    });

    const rewardsChannel = await prisma.channel.create({
      data: {
        serverId: globalServer.id,
        categoryId: communityCat.id,
        name: 'rewards-and-streaks',
        topic: 'Share your daily streaks, level ups, and challenge completions!',
        type: 'TEXT',
        position: 2,
      },
    });

    await prisma.channel.create({
      data: {
        serverId: globalServer.id,
        categoryId: voiceCat.id,
        name: 'Lounge Voice 🎙️',
        topic: 'Open community voice room with WebRTC audio',
        type: 'VOICE',
        position: 3,
      },
    });

    await prisma.channel.create({
      data: {
        serverId: globalServer.id,
        categoryId: voiceCat.id,
        name: 'Lo-Fi Chill & Study 🎧',
        topic: 'Work together, listen to music, and screen share',
        type: 'VOICE',
        position: 4,
      },
    });

    // Add members to server
    await prisma.serverMember.createMany({
      data: [
        { serverId: globalServer.id, userId: adminUser.id, role: 'OWNER' },
        { serverId: globalServer.id, userId: alexUser.id, role: 'MODERATOR' },
        { serverId: globalServer.id, userId: mayaUser.id, role: 'MEMBER' },
      ],
    });

    // Seed initial messages
    const welcomeMsg = await prisma.message.create({
      data: {
        channelId: annChannel.id,
        senderId: adminUser.id,
        content: '🌟 Welcome to **LINKORA**! Connect More. Earn Together. Explore our real-time channels, join voice rooms, and watch your reward ledger grow through genuine interactions!',
        isPinned: true,
      },
    });

    await prisma.messageReaction.create({
      data: {
        messageId: welcomeMsg.id,
        userId: alexUser.id,
        emoji: '🚀',
      },
    });

    await prisma.messageReaction.create({
      data: {
        messageId: welcomeMsg.id,
        userId: mayaUser.id,
        emoji: '💜',
      },
    });

    await prisma.message.create({
      data: {
        channelId: genChannel.id,
        senderId: alexUser.id,
        content: 'Hey everyone! Testing the new LINKORA Discord-style interface and WhatsApp-like statuses. The dark theme looks gorgeous!',
      },
    });

    await prisma.message.create({
      data: {
        channelId: genChannel.id,
        senderId: mayaUser.id,
        content: 'Super smooth! And Couple Mode is working seamlessly too. Excited to earn our shared milestones 🎉',
      },
    });
  }

  // 6. Direct Message Conversation between Alex and Maya
  const existingConv = await prisma.conversation.findFirst({
    where: {
      type: 'DIRECT',
      members: {
        every: {
          userId: { in: [alexUser.id, mayaUser.id] },
        },
      },
    },
  });

  if (!existingConv) {
    const dmConv = await prisma.conversation.create({
      data: {
        type: 'DIRECT',
      },
    });

    await prisma.conversationMember.createMany({
      data: [
        { conversationId: dmConv.id, userId: alexUser.id },
        { conversationId: dmConv.id, userId: mayaUser.id },
      ],
    });

    await prisma.message.create({
      data: {
        conversationId: dmConv.id,
        senderId: alexUser.id,
        content: 'Hey Maya! Ready to tackle today\'s daily challenge together? 🚀',
      },
    });

    await prisma.message.create({
      data: {
        conversationId: dmConv.id,
        senderId: mayaUser.id,
        content: 'Always ready! Our couple streak is already at 8 days 🔥',
      },
    });
  }

  // 7. Seed 24h Social Status Stories
  const statusExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);

  await prisma.status.create({
    data: {
      userId: alexUser.id,
      mediaType: 'TEXT',
      caption: '🚀 Testing LINKORA WebRTC Voice & Video with low-latency audio! Sounds crystal clear.',
      textBackground: 'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)',
      expiresAt: statusExpiry,
    },
  });

  await prisma.status.create({
    data: {
      userId: mayaUser.id,
      mediaType: 'TEXT',
      caption: '✨ "Connect More. Earn Together." Loving the new rewards dashboard design!',
      textBackground: 'linear-gradient(135deg, #06B6D4 0%, #8B5CF6 100%)',
      expiresAt: statusExpiry,
    },
  });

  // 8. Seed Redeemable Reward Store Items (Girls & Men's collections)
  for (const item of DEFAULT_REWARD_CATALOG) {
    const existingItem = await prisma.rewardItem.findFirst({
      where: { title: item.title },
    });
    if (!existingItem) {
      await prisma.rewardItem.create({ data: item });
    }
  }
  console.log('✅ Redeemable reward store catalog configured.');

  console.log('🎉 Seeding successfully completed!');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
