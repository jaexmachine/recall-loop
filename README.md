# Recall Loop

**Turn your course materials into a study session you can actually use.**

Recall Loop keeps lecture files, notes, and class questions together by subject. Pick the sources you want to study, then review the original material, practise questions, or build a set of flashcards and quiz questions from it.

## Your study loop

```mermaid
flowchart LR
    A[Add lecture files, notes, or questions] --> B[Choose sources]
    B --> C[Review or practise]
    B --> D[Generate flashcards and a quiz]
    C --> E[Track what needs another pass]
    D --> E
    E --> C
    classDef step fill:#10251e,stroke:#45a878,color:#f4f7f5,stroke-width:1.5px
    class A,B,C,D,E step
```

## What it does

- **Organizes by subject:** Keep each class and its materials in one folder.
- **Previews lectures:** View PDF pages and PowerPoint slides in their original layout. Extracted text helps connect study questions with relevant material.
- **Supports focused review:** Work through Cram, Steady, or Deep sessions and revisit questions you missed or marked uncertain.
- **Builds AI study sets:** Generate a concise report, source-based flashcards, and multiple-choice quiz questions. Existing class questions can guide what the set covers.
- **Exports for other study tools:** Download flashcards or quiz questions as CSV files.
- **Syncs across devices:** Continue as a guest or sign in with Google or an email link. Your folders, extracted source text, questions, and progress sync to your account.

## Materials you can add

PDF, PPT/PPTX, DOCX, TXT, Markdown, pasted notes, and questions. Recall Loop extracts text from supported files; scanned PDFs may need OCR before their text can be used for matching or AI study sets. PDF pages and slides can still be previewed in the app.

## Using AI

AI features are optional. Connect your own Gemini or OpenAI API key, select the sources, and choose what to generate. The key is held in the current tab’s memory and is cleared when the tab is refreshed or closed. When you generate, the selected extracted study text and key are sent from your browser to the provider you chose. Review generated material and its source evidence before relying on it.

## Accounts and workspace sync

Guest workspaces stay in the current browser. Signing in combines the current browser workspace with the account workspace and syncs folders, extracted source text, questions, and progress. Original PDF/PPT files remain in the browser that uploaded them; use the workspace backup when moving those originals to another device. AI provider keys stay in the current tab and are never included in account sync.

### Enable account sign-in

The account flow uses Supabase Auth and a private Postgres workspace row protected by Row Level Security.

1. Create a Supabase project and run [`supabase/migrations/202611290001_workspace_snapshots.sql`](supabase/migrations/202611290001_workspace_snapshots.sql) in its SQL editor.
2. In Supabase Authentication, enable Google and email sign-in. For Google, create a Web OAuth client and add Supabase's callback URL from the Google provider settings to the Google Cloud OAuth client.
3. Set the Supabase Site URL to the deployed Recall Loop URL. Add the deployed `/api/auth?action=callback` URL and your local callback URL to the redirect allow list.
4. Add `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, and `APP_URL` to the Vercel project's server environment variables. `APP_URL` is the app's origin, such as `https://recall-loop-self.vercel.app`. `ALLOWED_APP_ORIGINS` is optional and accepts comma-separated app origins.
5. Redeploy the Vercel app. Google credentials are entered in Supabase's Google provider settings; they do not belong in the browser or this repository.

For local auth development, use Vercel's local function runner (`vercel dev`) with local environment values. `npm run web` starts Expo's web preview only and does not run the `/api` authentication functions. Keep real values in Vercel settings or an ignored `.env.local` file; never commit them.

The server stores the Supabase session in HttpOnly cookies. The browser never receives a service-role key or the session tokens. The workspace endpoint accepts compressed snapshots up to 40 MB after decompression; its request size is capped to protect the server.
