<p align="center">
  <img src="./assets/favicon.png" alt="Recall Loop infinity-book logo" width="88" height="88" />
</p>

<h1 align="center">Recall Loop</h1>

<p align="center"><strong>Turn course materials into focused, source-linked study.</strong></p>

<p align="center">
  Choose what to study, practise from memory, review the original material, and loop back to what needs work.
</p>

<p align="center">
  <a href="https://recall-loop-self.vercel.app/">Open the live app →</a>
  · <a href="#quick-start">Quick start</a>
  · <a href="#features">Features</a>
  · <a href="#accounts-and-workspace-sync">Account setup</a>
</p>

<p align="center">
  <a href="https://expo.dev/"><img alt="Expo SDK 58" src="https://img.shields.io/badge/Expo-SDK%2058-000020?style=flat-square&logo=expo&logoColor=white" /></a>
  <a href="https://reactnative.dev/"><img alt="React Native 0.88" src="https://img.shields.io/badge/React%20Native-0.88-20232A?style=flat-square&logo=react&logoColor=61DAFB" /></a>
  <a href="https://www.typescriptlang.org/"><img alt="TypeScript 6" src="https://img.shields.io/badge/TypeScript-6-3178C6?style=flat-square&logo=typescript&logoColor=white" /></a>
  <a href="https://supabase.com/"><img alt="Supabase Auth" src="https://img.shields.io/badge/Auth-Supabase-3FCF8E?style=flat-square&logo=supabase&logoColor=white" /></a>
  <a href="https://vercel.com/"><img alt="Deployed on Vercel" src="https://img.shields.io/badge/Deploy-Vercel-000000?style=flat-square&logo=vercel&logoColor=white" /></a>
  <a href="https://ai.google.dev/" title="Gemini API support"><img alt="Gemini API" src="https://img.shields.io/badge/AI-Gemini-8E75B2?style=flat-square&logo=googlegemini&logoColor=white" /></a>
  <a href="https://platform.openai.com/" title="OpenAI API support"><img alt="OpenAI API" src="https://img.shields.io/badge/AI-OpenAI-412991?style=flat-square&logo=openai&logoColor=white" /></a>
</p>

## What is Recall Loop?

Recall Loop is a study workspace for lecture files, notes, and class questions. Keep materials in subject folders, select the sources for a session, and choose how to practise: review the source, answer questions, flip flashcards, take a quiz, or match related terms and meanings.

## The study loop

```mermaid
flowchart LR
    A[Add files, notes, or questions] --> B[Choose sources]
    B --> C[Choose a study mode]
    C --> D[Read the original material]
    C --> E[Practise Q&A or take a quiz]
    C --> F[Review flashcards]
    C --> G[Match pairs in small sets]
    D --> H[Revisit missed ideas in context]
    E --> H
    F --> H
    G --> H
    H --> C
    classDef step fill:#10251e,stroke:#45a878,color:#f4f7f5,stroke-width:1.5px
    class A,B,C,D,E,F,G,H step
```

## Features

| | What you can do |
| --- | --- |
| **Keep it organized** | Create a folder for each class or topic, then add notes, questions, and multiple lecture files. |
| **Study from the source** | Preview PDFs and PowerPoint slides in their original layout; move through pages and materials as you review. |
| **Choose your pace** | Use Cram, Steady, or Deep sessions to fit the time and focus you have. |
| **Practise actively** | Work through Q&A, self-rated flashcards, multiple-choice quizzes, or Match pairs. |
| **Find what to revisit** | See missed and uncertain items, then open linked source context when available. |
| **Generate study sets with AI** | Use your own Gemini or OpenAI API key to create summaries, flashcards, and quiz questions from selected materials. |
| **Keep progress** | Track attempts in the workspace, export a backup, or sign in to sync supported workspace data. |

### Match pairs

Choose **Match pairs** from a folder with at least two answered Q&A or flashcards. Each set contains up to four prompts and a shuffled list of answers. Match every prompt, check the set, and review corrections. Previous and next set navigation keeps your choices so you can revisit a set. When a missed prompt has a source link, open its passage to review the original material. The layout stacks prompts and answers on narrow screens, and matching works without an AI key.

## Materials

Add PDF, PPT/PPTX, DOCX, TXT, Markdown, pasted notes, or questions. Recall Loop extracts text from supported files for search and study-set generation. Scanned PDFs may need OCR before their text can be used, but the original pages can still be previewed.

## Quick start

**Requirements:** Node.js 22 or newer.

```bash
git clone https://github.com/jaexmachine/recall-loop.git
cd recall-loop
npm install
npm run web
```

The local Expo web preview runs separately from the account API routes. To run and verify a production-style web build:

```bash
npm run build:web
```

| Command | Purpose |
| --- | --- |
| `npm run web` | Start the local web preview. |
| `npm run build:web` | Export the web app and generate SEO files. |
| `npm run android` | Start the Android development target. |
| `npm run ios` | Start the iOS development target. |

## AI and your data

AI is optional and uses a bring-your-own-key setup. Add your Gemini or OpenAI API key in the app, choose the provider, select study material, and request a summary or study set. The key is kept in the current tab’s memory and cleared when the tab is refreshed or closed. When you make an AI request, the selected extracted study text and key are sent from your browser to the provider you chose. Review generated answers and source evidence before relying on them. AI keys are not included in account sync or workspace backups.

## Accounts and workspace sync

Guest workspaces stay in the current browser. Signing in combines the current browser workspace with the account workspace and syncs folders, extracted source text, questions, and progress. Original PDF and PowerPoint files remain in the browser that uploaded them; use a workspace backup when moving those originals to another device.

### Enable sign-in

The account flow uses Supabase Auth and a private Postgres workspace row protected by Row Level Security.

1. Create a Supabase project and run [`supabase/migrations/202611290001_workspace_snapshots.sql`](supabase/migrations/202611290001_workspace_snapshots.sql) in its SQL editor.
2. In Supabase Authentication, enable Google and email sign-in. For Google, create a Web OAuth client and add Supabase’s callback URL from the Google provider settings to the Google Cloud OAuth client.
3. Set the Supabase Site URL to the deployed Recall Loop URL. Add the deployed `/api/auth?action=callback` URL and your local callback URL to the redirect allow list.
4. Add `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, and `APP_URL` to the Vercel project’s server environment variables. `APP_URL` is the app’s origin, such as `https://recall-loop-self.vercel.app`. `ALLOWED_APP_ORIGINS` is optional and accepts comma-separated app origins.
5. Redeploy the Vercel app. Enter Google credentials in Supabase’s Google provider settings; they do not belong in the browser or this repository.

For local auth development, use Vercel’s local function runner (`vercel dev`) with local environment values. `npm run web` starts Expo’s web preview only and does not run the `/api` authentication functions. Keep real values in Vercel settings or an ignored `.env.local` file; never commit them.

The server stores the Supabase session in HttpOnly cookies. The browser never receives a service-role key or session tokens. The workspace endpoint accepts compressed snapshots up to 40 MB after decompression; request size is also capped to protect the server.

## Built with

Expo and React Native Web power the cross-platform interface. TypeScript provides the application types; Supabase handles authentication and workspace sync; Vercel hosts the web app and API routes. AI providers are optional and user-configured.

---

<p align="center"><sub>Recall Loop · Learn it. Recall it. Loop back.</sub></p>
