# Mass Trend Generator – deploy to Vercel

1. Put this folder in a GitHub repo (or use the Vercel CLI: `npm i -g vercel && vercel`).
2. On vercel.com: Add New > Project > import the repo > Deploy (no build settings needed).
3. Project > Settings > Environment Variables, add:
   - `PROVIDER` = gemini, openai or anthropic
   - the matching key (`GEMINI_API_KEY`, `OPENAI_API_KEY` or `ANTHROPIC_API_KEY`)
   - `ACCESS_CODE` = any password you choose
4. Redeploy. Open your site and enter the access code on first use.
