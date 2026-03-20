import { prisma } from '../lib/prisma';

export async function addBookmark(data: { storyId: number, title: string, author: string, score: number, time: number, url?: string, descendants?: number }) {
  return prisma.bookmark.upsert({
    where: { storyId: data.storyId },
    update: data,
    create: data,
  });
}

export async function removeBookmark(storyId: number) {
  return prisma.bookmark.deleteMany({
    where: { storyId },
  });
}

export async function getBookmarks(searchQuery?: string) {
  return prisma.bookmark.findMany({
    where: searchQuery ? {
      title: { contains: searchQuery, mode: 'insensitive' }
    } : undefined,
    orderBy: { createdAt: 'desc' }
  });
}

export async function isBookmarked(storyId: number) {
  const bookmark = await prisma.bookmark.findUnique({
    where: { storyId }
  });
  return !!bookmark;
}
