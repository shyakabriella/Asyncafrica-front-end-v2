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

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Training marketplace integration

The Training Marketplace currently shows an unavailable state because this frontend has no trusted Laravel origin or verified public response contract. The source registration point is `src/lib/api/client.ts`. Its default source is unconfigured, so production sends no requests and collects no applicant data.

- Verify the configured origin and public visibility rules for the program list, program detail and curriculum. Confirm response envelopes, pagination, supported filter and sort parameters, and the route identifier. The current local search and filters require a complete catalog. A paginated upstream catalog needs supported server-side querying or a verified complete traversal before those filters can be enabled.
- Verify provider fields and identifiers against the public organization routes before adding institution profile links. Only published records and approved public media should enter the UI models.
- Verify `POST /api/applications` against the actual validation rules, accepted program identifier, availability rules, duplicate and validation responses, and acknowledgement of success. Supply an approved consent URL before enabling submission. Map backend messages to safe visitor-facing feedback and verify backend duplicate protection before opening applications.
- Add a canonical origin only after the public frontend domain is confirmed.

Run the isolated service-logic tests with Node 22.15 or later using `node --test tests/training.test.mjs`. The tests use injected doubles and never send network requests.

## Internship marketplace integration

The public internship and company routes use an unconfigured data source. Company and moderation screens are workflow previews. See the [proposed internship API contract](docs/internship-api-proposal.md) for integration requirements. Run the isolated tests with Node 22.15 or later using `node --test tests/internships.test.mjs`.

## Institution directory integration

The institution directory and profiles have no live backend adapter configured. The [institution integration notes](docs/institution-integration.md) list the candidate public endpoints, verification requirements and normalized adapter boundary.
