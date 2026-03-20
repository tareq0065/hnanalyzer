# Smart Hacker News Reader

A Hacker News client with AI-powered discussion summaries.

## Features Implemented (Assignment Requirements)

**1. Hacker News Feed**
- Fetches and displays stories natively from the HN API (Top, New, Best).
- Renders detailed story UI: title, points, author, time ago, and comment count.
- Clickable stories route to a dedicated page containing the full threaded/nested comment tree.
- Built-in pagination to navigate subsets of the live feed.

**2. Bookmarking**
- Save stories directly to a local PostgreSQL database safely via Prisma ORM.
- View bookmarked stories on a dedicated `/bookmarks` route.
- Remove bookmarks in real-time.

**3. AI Discussion Summary**
- A dedicated "Summarize Discussion" button on individual stories parsed with `gpt-4o-mini`.
- AI automatically deeply reads the fetched comment thread and returns:
  - Key points discussed within the context.
  - Overall sentiment rating (Positive, Negative, Mixed, Neutral).
  - A short executive summary of the discussion.

**4. Search Bookmarks**
- Instantly search through your Saved Bookmarks with a debounced, real-time layout.

## Getting Started

### Prerequisites
- Docker & Docker Compose
- An OpenAI API Key

### Setup Instructions

1. Clone the repository.
2. Set up your `.env` file in the root directory (or modify the included one):
   ```env
   DATABASE_URL="postgresql://postgres:postgres@db:5432/hnreader"
   OPENAI_API_KEY="your-openai-api-key-here"
   ```
   **Important**: Update `OPENAI_API_KEY` with your actual key before starting.

3. Start the application using Docker Compose:
   ```bash
   docker-compose up --build
   ```
   This command starts:
   - A PostgreSQL instance locally.
   - The Node.js application (Express Custom Server + Next.js App Router).

4. Navigate to `http://localhost:3000` to browse the feed!

## Architecture & Decisions

- **Express.js Custom Server**: Instead of standard Next.js API Routes for the backend, an Express server (`server.ts`) wraps the Next.js application. Request paths matching `/api/*` are handled directly by Express controllers, while everything else is delegated to Next.js.
- **Database + Prisma**: Prisma ORM was chosen to interact seamlessly with PostgreSQL. The schema defines models for `Bookmark` and `Summary`. The Dockerfile contains instructions to push the schema upon application startup using `npx prisma db push --accept-data-loss`.
- **Hacker News API**: `fetchCommentTree()` implements a recursive fetch tailored to the Firebase-based HN API. Depth is limited to 3 and child loads to 5 per node to avoid overwhelming the API rate limits or passing excessively large contexts to the LLM.
- **AI Integration**: The OpenAI `gpt-4o-mini` model receives the parsed, flattened comment tree. It is prompted to extract key points, sentiment (positive, negative, mixed, neutral), and a holistic summary. To save costs and API hits, successful queries are cached in the PostgreSQL `Summary` table.
- **Frontend**: Utilizes the Next.js App Router and React 19's native `Suspense` streams. Page shells and navigation elements load instantly, while heavy database queries and Hacker News API fetches trickle down into dedicated asynchronous Server Components (`<StoryFeed />`, `<BookmarkList />`, `<CommentSection />`). These bounds render shimmering Skeleton fallbacks to seamlessly transition content without blocking the main router thread.
- **Search & Pagination**: Bookmarks implement a debounced Client Component search bar that modifies URL queries in real-time, instantly fetching database slices through Prisma. Hacker News feeds also utilize parameterized slice pagination.

## Tradeoffs
- **No Authentication**: Because explicit multi-user support wasn't required, all bookmarks share a global state.
- **Limited Comment Depth**: The HN API requires parallel fetching of individual comments. If a story has 500 nested comments, pulling them entirely takes vast amounts of time. The depth limit keeps the feature responsive.

## Future Improvements
- Add user authentication (e.g., NextAuth.js or Clerk) to isolate bookmarks per user workspace.
- Stream the LLM response (`openai.chat.completions.create({ stream: true })`) directly into the `<AISummaryCard />` to improve perceived loading times.
