import prisma from '../client.ts';

export const ideaService = {
  getIdeas: async () => {
    return prisma.idea.findMany({
      where: { isDeleted: false },
      orderBy: { createdAt: 'desc' },
    });
  },

  getIdeaById: async (id: number) => {
    return prisma.idea.findFirst({
      where: { id, isDeleted: false },
    });
  },

  createIdea: async (data: { title: string; description: string }) => {
    return prisma.idea.create({
      data: {
        title: data.title,
        description: data.description,
        status: 'pending',
      },
    });
  },

  updateIdea: async (id: number, data: any) => {
    return prisma.idea.update({
      where: { id },
      data,
    });
  },

  deleteIdea: async (id: number) => {
    return prisma.idea.update({
      where: { id },
      data: { isDeleted: true },
    });
  },
};
