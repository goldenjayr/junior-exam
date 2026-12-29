This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Quiz Pop for Mac

A menu bar app that surprises you with a question from the bank while you work. It runs offline.

```bash
npm run mac
```

This builds it and installs it in `~/Applications`. It needs the Xcode command line tools and macOS 14.2 or later.
Run it again to pick up new questions.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Cloudflare Workers

This app deploys to Cloudflare Workers (`*.workers.dev`) with [vinext](https://github.com/cloudflare/vinext). Existing Next.js scripts (`npm run dev`, `npm run build`) still work.

```bash
npm run build:vinext   # copies PGlite assets, then builds the Worker
npm run preview        # local Workers preview of the production build
npx wrangler deploy    # after a vinext build; Wrangler uses dist/server/wrangler.json
```

### Workers Builds

Connect the GitHub repo to a Worker named `junior-exam` and use:

| Setting | Value |
| --- | --- |
| Build command | `npm run build:vinext` |
| Deploy command | `npx wrangler deploy` |
| Preview command | `npx wrangler preview` |
| Root directory | `/` |

Add these **build** variables (they are inlined into the browser bundle):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Email sending is unchanged (`/api/submit` still uses Gmail). Runtime secrets `GMAIL_USER` and `GMAIL_APP_PASSWORD` can be added later under Worker Variables and Secrets.

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
