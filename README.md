# Coffee Concierge — Setup Guide

A standalone coffee shop recommendation bot, powered by Claude. After setup, you'll have a web address (like `coffee-concierge.vercel.app`) that anyone can visit to chat with your bot. Share it on social, link to it from your site, send it to friends — it lives on its own.

This guide is written for non-technical users. You won't need to write any code or use the command line.

**Total time: about 15–20 minutes.**

## What's in this folder

| File | What it is |
|---|---|
| `index.html` | The chat page (what visitors will see) |
| `api/chat.js` | A small backend that talks to Claude securely |
| `coffee-data.json` | Your 137 coffee shops, cleaned up from the Excel file |
| `package.json` | Lists the one library this project needs |
| `vercel.json` | Tells Vercel how to deploy this |

You don't need to edit any of these to get started.

## Overview of what we're doing

There are three free services we'll use:

1. **Anthropic** — provides the Claude AI. You'll get an API key here. (Pay-as-you-go, but extremely cheap — likely a few cents per month for a small audience.)
2. **GitHub** — stores your bot's files online so Vercel can read them.
3. **Vercel** — runs your bot 24/7 on a free hosting plan and gives you a web address.

That's it. You'll end up with a public URL where the chat lives.

## Step 1 — Get your Claude API key

1. Go to https://console.anthropic.com and sign up (or sign in).
2. Add a payment method under **Billing**. You'll need to add at least $5 in credits to start. Most personal projects use well under $1/month.
3. Click **API keys** in the left sidebar, then **Create Key**. Name it "Coffee Bot" and copy the key that appears. **Save it somewhere safe — Anthropic only shows it once.** It looks like `sk-ant-api03-...`.

## Step 2 — Put the project on GitHub

1. Go to https://github.com and sign up (or sign in).
2. Click the **+** button in the top right and choose **New repository**.
3. Name it `coffee-concierge` (or anything you like). Leave it Public. Click **Create repository**.
4. On the new repo page, click **uploading an existing file** (it's a small link in the middle).
5. Drag the entire contents of this folder into the upload area — make sure to include the `api` subfolder.
6. Click **Commit changes** at the bottom.

You should now see all your files in the GitHub repo.

## Step 3 — Deploy to Vercel

1. Go to https://vercel.com and sign up — choose **Continue with GitHub** so the two services are connected.
2. On the Vercel dashboard, click **Add New → Project**.
3. Find your `coffee-concierge` repo in the list and click **Import**.
4. **Important:** before clicking Deploy, expand the **Environment Variables** section and add one variable:
   - **Name:** `ANTHROPIC_API_KEY`
   - **Value:** paste the API key from Step 1 (`sk-ant-api03-...`)
5. Click **Deploy** and wait about a minute.

Vercel will give you a URL like `https://coffee-concierge.vercel.app`. **That's your bot.** Open it, try a message like "best coffee in Chicago?" and you should be chatting with Claude using your data.

You can share that URL anywhere — link to it from your existing website, post it on social, send it to friends. It works on phones and desktops.

## Optional — Use a custom domain

If you want a prettier URL like `coffee.yourdomain.com` instead of `coffee-concierge.vercel.app`:

1. In Vercel, go to your project → **Settings** → **Domains**.
2. Add the domain you want and follow Vercel's instructions to point your DNS at it (usually 1–2 records to add at your domain provider).

This is optional and free.

## How to update your data later

When you visit a new coffee shop and add it to your spreadsheet:

1. Open your `Coffee_Data.xlsx` and add a new row.
2. Send the updated file to me (or to Claude in a new chat) and ask for an updated `coffee-data.json`. Or — if you're feeling adventurous — you can edit `coffee-data.json` directly on GitHub: navigate to the file, click the pencil icon, edit, and **Commit**.
3. The moment you commit changes on GitHub, Vercel automatically redeploys. Your bot will know about the new shop within about 30 seconds. No other steps needed.

## Cost expectations

Using `claude-haiku-4-5` (the default model in this setup):
- Each user message costs roughly **$0.001 – $0.003** depending on length.
- 1,000 conversations per month ≈ **$1–3**.
- Vercel and GitHub are free for this kind of project.

You can switch to a more powerful (and more expensive) model by setting a `CLAUDE_MODEL` environment variable in Vercel (e.g. `claude-sonnet-4-6`).

## Troubleshooting

- **"Couldn't reach the bot"** — Open your Vercel dashboard → your project → **Logs**. You'll usually see a clear error. The most common cause is a missing or wrong `ANTHROPIC_API_KEY`.
- **Bot says it can't find a shop you know is in your data** — Open `coffee-data.json` in GitHub and search for the shop name. If it's missing, the data didn't transfer correctly.
- **Want to change the bot's personality, tone, or rules** — Open `api/chat.js` on GitHub, edit the `SYSTEM_PROMPT` section, and commit. Vercel redeploys automatically.

## Questions? Want changes?

Come back to me and ask — I can change the design, add features (filters, maps, dark mode, a city dropdown), tighten the personality, hook up custom branding, or anything else you want.
