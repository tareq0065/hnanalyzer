export const HN_API_BASE = 'https://hacker-news.firebaseio.com/v0';

export async function fetchTopStories(page = 1, limit = 30, type = 'topstories') {
  const res = await fetch(`${HN_API_BASE}/${type}.json`, { next: { revalidate: 60 } });
  if (!res.ok) throw new Error(`Failed to fetch ${type}`);
  const storyIds = await res.json();
  
  const start = (page - 1) * limit;
  const topIds = storyIds.slice(start, start + limit);

  // Fetch stories concurrently, but catch individual errors so the page doesn't crash
  const stories = await Promise.all(
    topIds.map(async (id: number) => {
      try {
        const item = await fetchItem(id);
        return item && !item.dead && !item.deleted ? item : null;
      } catch (err) {
        console.error(`Error fetching item ${id}:`, err);
        return null;
      }
    })
  );

  return stories.filter((story) => story !== null);
}

export async function fetchItem(id: number) {
  // Add a timeout or headers if needed, but the primary issue is just network drops 
  const res = await fetch(`${HN_API_BASE}/item/${id}.json`, { 
    next: { revalidate: 60 },
    // Some basic headers shouldn't hurt
    headers: { 'Accept': 'application/json' }
  });
  if (!res.ok) throw new Error(`Failed to fetch item ${id}`);
  return res.json();
}

/**
 * Recursively fetches an item and its children (comments).
 * To avoid overwhelming the API or hitting memory limits, we limit depth & count.
 */
export async function fetchCommentTree(id: number, maxDepth = 3, currentDepth = 0): Promise<any> {
  const item = await fetchItem(id);
  
  if (!item || item.type !== 'comment' && item.type !== 'story') {
    return item;
  }

  // If we've reached max depth or there are no kids, return as is
  if (currentDepth >= maxDepth || !item.kids || item.kids.length === 0) {
    return { ...item, kidsData: [] };
  }

  // Fetch top 5 kids to not overload
  const topKids = item.kids.slice(0, 5);
  const kidsData = await Promise.all(
    topKids.map((kidId: number) => fetchCommentTree(kidId, maxDepth, currentDepth + 1))
  );

  return { ...item, kidsData: kidsData.filter((k: any) => k && !k.deleted && !k.dead) };
}

/**
 * Flattens the comment tree into a text suitable for standard LLM prompts.
 */
export function formatTreeForLLM(item: any, depth = 0): string {
  if (!item) return '';
  let str = '';
  const indent = '  '.repeat(depth);
  if (item.type === 'comment' && item.text) {
    // Basic HTML tag stripping
    const text = item.text.replace(/<[^>]+>/g, '');
    str += `${indent}- [${item.by}]: ${text}\n`;
  }
  
  if (item.kidsData && item.kidsData.length > 0) {
    for (const kid of item.kidsData) {
      str += formatTreeForLLM(kid, depth + 1);
    }
  }
  return str;
}
