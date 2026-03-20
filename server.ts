import express from 'express';
import next from 'next';
import { addBookmark, getBookmarks, removeBookmark, isBookmarked } from './services/bookmark.service';
import { fetchCommentTree, formatTreeForLLM } from './services/hn.service';
import { summarizeDiscussion } from './services/ai.service';
import { prisma } from './lib/prisma';

const dev = process.env.NODE_ENV !== 'production';
const hostname = process.env.HOSTNAME || 'localhost';
const port = parseInt(process.env.PORT || '3000', 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = express();

  server.use(express.json());
  server.use(express.urlencoded({ extended: true }));

  // --- API Routes ---
  const apiRouter = express.Router();

  apiRouter.get('/health', (req, res) => {
    res.json({ status: 'ok', server: 'express custom server via tsx' });
  });

  // Bookmarks
  apiRouter.get('/bookmarks', async (req, res) => {
    try {
      const q = req.query.q as string | undefined;
      const bookmarks = await getBookmarks(q);
      res.json(bookmarks);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  apiRouter.post('/bookmarks', async (req, res) => {
    try {
      const bookmark = await addBookmark(req.body);
      res.json(bookmark);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  apiRouter.delete('/bookmarks/:storyId', async (req, res) => {
    try {
      await removeBookmark(parseInt(req.params.storyId));
      res.json({ success: true });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  apiRouter.get('/bookmarks/:storyId/check', async (req, res) => {
    try {
      const bookmarked = await isBookmarked(parseInt(req.params.storyId));
      res.json({ bookmarked });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // AI Summarization
  apiRouter.post('/summarize/:storyId', async (req, res) => {
    try {
      const storyId = parseInt(req.params.storyId);
      
      // Check cache first
      let summaryRecord = await prisma.summary.findUnique({
        where: { storyId }
      });
      
      if (!summaryRecord) {
        // Fetch comments
        const tree = await fetchCommentTree(storyId, 3);
        const text = formatTreeForLLM(tree);
        
        // Summarize
        const llmResult = await summarizeDiscussion(text);
        
        // Save to DB
        summaryRecord = await prisma.summary.create({
          data: {
            storyId,
            keyPoints: llmResult.keyPoints || [],
            sentiment: llmResult.sentiment || 'neutral',
            summary: llmResult.summary || ''
          }
        });
      }
      res.json(summaryRecord);
    } catch (e: any) {
      console.error(e);
      res.status(500).json({ error: e.message });
    }
  });

  server.use('/api', apiRouter);

  // Default next.js handler - updated for Express 5 regex matching
  server.all(/.*/, (req, res) => {
    return handle(req, res);
  });

  server.listen(port, (err?: any) => {
    if (err) throw err;
    console.log(`> Ready on http://${hostname}:${port}`);
  });
}).catch((ex) => {
  console.error(ex.stack);
  process.exit(1);
});
