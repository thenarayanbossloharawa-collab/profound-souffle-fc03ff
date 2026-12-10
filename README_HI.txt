AK AI + Agnes Video Flash (Netlify) — Integration Test Package

Included:
- index.html: AK AI frontend updated to call Netlify Functions
- netlify/functions/generate.mjs: starts an Agnes video task
- netlify/functions/status.mjs: polls the task result
- netlify.toml: Netlify Functions directory

Important limits:
- This integration uses Agnes `agnes-video-2.5-flash`, documented as 720P-only.
- Duration is limited in this UI to 5 or 10 seconds (API docs describe 4–12 seconds).
- It does not provide 1080p/4K, 30-second clips, accounts, payment, credits, or subscription logic.
- Free access, quota, and model availability can change; check the Agnes console before testing.
- The API calls have NOT been tested with your private API key. A valid key and available quota are required.

Deploy:
1. Upload/deploy the contents of this folder as the site root on Netlify (not the ZIP file nested inside another folder).
2. In the AK AI Netlify site's Environment variables, add:
   Key: AGNES_API_KEY
   Value: paste your own Agnes API key privately in Netlify.
3. Redeploy the site.
4. Open the deployed site and test with a short prompt. Do not paste the API key into HTML or send it in chat.

Security:
- Never expose AGNES_API_KEY in browser code, screenshots, or chat.
- This is a prototype integration. Before public launch, add user authentication, rate limiting, abuse protection, usage quotas, and privacy controls. Do not offer public generation until those controls are in place.
