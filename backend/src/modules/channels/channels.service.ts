import { prisma } from '../../utils/prisma';

export class ChannelsService {
  async createChannel(
    userId: string,
    data: {
      serverId: string;
      categoryId?: string;
      name: string;
      topic?: string;
      type?: 'TEXT' | 'VOICE' | 'ANNOUNCEMENT';
      isPrivate?: boolean;
    }
  ) {
    // Check user is admin/owner/moderator
    const member = await prisma.serverMember.findUnique({
      where: { serverId_userId: { serverId: data.serverId, userId } },
    });

    if (!member || (member.role !== 'OWNER' && member.role !== 'ADMIN' && member.role !== 'MODERATOR')) {
      throw new Error('You do not have permission to create channels in this server');
    }

    // Format channel name (lowercase, no spaces, hyphens)
    const formattedName = data.name.trim().toLowerCase().replace(/\s+/g, '-');

    const channel = await prisma.channel.create({
      data: {
        serverId: data.serverId,
        categoryId: data.categoryId || null,
        name: formattedName,
        topic: data.topic,
        type: data.type || 'TEXT',
        isPrivate: data.isPrivate || false,
      },
    });

    return channel;
  }

  async getChannel(channelId: string, userId: string) {
    const channel = await prisma.channel.findUnique({
      where: { id: channelId },
      include: {
        server: {
          include: {
            members: {
              where: { userId },
            },
          },
        },
      },
    });

    if (!channel || channel.server.members.length === 0) {
      throw new Error('Channel not found or access denied');
    }

    return channel;
  }

  async deleteChannel(channelId: string, userId: string) {
    const channel = await prisma.channel.findUnique({
      where: { id: channelId },
      include: {
        server: {
          include: {
            members: {
              where: { userId },
            },
          },
        },
      },
    });

    if (!channel) throw new Error('Channel not found');

    const memberRole = channel.server.members[0]?.role;
    if (memberRole !== 'OWNER' && memberRole !== 'ADMIN') {
      throw new Error('Only server owners and administrators can delete channels');
    }

    await prisma.channel.delete({ where: { id: channelId } });
    return true;
  }
}

export const channelsService = new ChannelsService();
