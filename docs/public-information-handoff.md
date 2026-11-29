# Public information handoff

## Contact and support

The frontend has no verified public inbox, phone number, office location, contact submission endpoint, or support chat configuration. The Contact page shows the unavailable state and links to the FAQ and participation workflows. It renders no live submission form.

- Add verified public details in `src/data/public-contact.ts` after approval. Confirm separately which channel handles privacy requests and organization inquiries.
- `ContactForm` accepts a verified server action when contact handling is ready. Before passing an action, confirm the endpoint contract, field limits, server validation, privacy notice, rate limits, retention and routing. Add pending, delivery, and error feedback that follows the actual response. Keep sensitive content out of logs, URLs, and browser storage.
- Verify support chat availability, its distinct transport and privacy behavior before adding a chat entry point.

## Legal review

The Privacy Policy and Terms of Use are separate draft content files under `src/data`. Their public routes show a review notice and use noindex metadata while approval is pending. They must not be used as application consent documents.

Review actual hosting, account and application data flows, access controls, retention, privacy requests, cookies and analytics before approving the policy. Confirm the organization identity and support channels, verify the terms against provider and user workflows, then publish approved versions with the appropriate dates and version history.
