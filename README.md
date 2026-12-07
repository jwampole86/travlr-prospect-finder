# Next.js

A modern Next.js 15 application built with TypeScript and Tailwind CSS.

## 🚀 Features

- **Next.js 15** - Latest version with improved performance and features
- **React 19** - Latest React version with enhanced capabilities
- **Tailwind CSS** - Utility-first CSS framework for rapid UI development

## 🛠️ Installation

1. Install dependencies:
  ```bash
  npm install
  # or
  yarn install
  ```

2. Start the development server:
  ```bash
  npm run dev
  # or
  yarn dev
  ```
3. Open [http://localhost:4028](http://localhost:4028) with your browser to see the result.

## 📁 Project Structure

```
nextjs/
├── public/             # Static assets
├── src/
│   ├── app/            # App router components
│   │   ├── layout.tsx  # Root layout component
│   │   └── page.tsx    # Main page component
│   ├── components/     # Reusable UI components
│   ├── styles/         # Global styles and Tailwind configuration
├── next.config.mjs     # Next.js configuration
├── package.json        # Project dependencies and scripts
├── postcss.config.js   # PostCSS configuration
└── tailwind.config.js  # Tailwind CSS configuration

```

## 🧩 Page Editing

You can start editing the page by modifying `src/app/page.tsx`. The page auto-updates as you edit the file.

## 🎨 Styling

This project uses Tailwind CSS for styling with the following features:
- Utility-first approach for rapid development
- Custom theme configuration
- Responsive design utilities
- PostCSS and Autoprefixer integration

## 📦 Available Scripts

- `npm run dev` - Start development server on port 4028
- `npm run build` - Build the application for production
- `npm run start` - Start the development server
- `npm run serve` - Start the production server
- `npm run lint` - Run ESLint to check code quality
- `npm run lint:fix` - Fix ESLint issues automatically
- `npm run format` - Format code with Prettier

## 📱 Deployment

Build the application for production:

  ```bash
  npm run build
  ```

## NAVEO inquiry email permissions

NAVEO Homes seller submissions and NAVEO Stays owner inquiries do not grant marketing permission.
The optional rental follow-up choice is recorded separately. Opening an estimate report confirms
email receipt; it does not subscribe the recipient or reverse an existing opt-out.

Migration `20261207180000_naveo_implicit_email_consent_review.sql` conservatively turns off
the old email flag for records whose opt-in source is the NAVEO seller form, Stays owner form,
or estimate landing page.
It preserves the previous source and timestamp in the service-role-only
`naveo_implicit_email_consent_review` table for review. Other sources are not corrected by this
migration. Review independent consent evidence before making
any future subscription decisions. Run migrations and deploy the application before relying on
these changes; existing per-lead unsubscribe handling does not protect a unified audience.

The cadence sender uses the same email flag and will block those records. Do not treat it as a
transactional inquiry reply channel. After running `20261207190000_naveo_inquiry_receipts.sql`,
staff with access to a self-submitted NAVEO seller or owner lead can preview and manually send
one fixed inquiry acknowledgement from its AVYRO lead profile. It is not scheduled, does not
send marketing, and does not change subscription status. Failed or uncertain sends require staff
to check the email provider before further action. Referred leads and do-not-contact leads are
ineligible. Separate NAVEO Homes and Stays marketing audiences, unsubscribe handling, and
campaign delivery are not configured by this change.

### NAVEO audience intake (application not live)

The NAVEO audience migration creates separate Homes and Stays CRM contacts and submission
records. The migration `20261207200000_naveo_contact_audiences.sql` has been applied to the
linked database, as has `20261207210000_naveo_contact_retry_integrity.sql` to reject changed
payloads on submission retries. The application changes are not deployed. The NAVEO LIVE early-access form
and Stays guest, destination and Rewards waitlists have local gateways for this intake.
They require the AVYRO update, Base44 functions, and site updates to be deployed together;
publishing a form first will make its
submission fail. Configure `AVYRO_BASE_URL` and `NAVEO_INTEGRATION_KEY` in each Base44 app.

Optional marketing choices are recorded as **pending**, not campaign-ready. An existing
unsubscribed status is not changed by another submission. No historical contacts are imported.
The local form and API changes record the actual brand-specific consent wording shown, including
the translated Stays wording. Retry identifiers only protect AVYRO contact writes; they do not
provide a durable cross-system outbox or guarantee the Base44 inquiry was saved.
The NAVEO audiences tab is read-only and shows at most 100 recent contacts per brand. Some Homes
inquiry forms have local integration work, but remaining inquiry forms, confirmation and
resubscription, unsubscribe links, and a campaign sender are not complete. Do not deploy the forms
until those workflows and end-to-end retries are ready; do not send campaigns using the existing lead tools.

The local `20261207220000_naveo_consent_tokens.sql` migration adds a service-role-only
token state machine, but is not deployed or connected to email or public pages. It supports
expiring single-use confirmations and brand-specific unsubscribe, invalidating pending
confirmations when someone unsubscribes. Future callers must generate cryptographically random
tokens, store only their SHA-256 hashes, and use an explicit confirmation action rather than
subscribing on a link-preview GET. It does not itself send emails or provide the complete
unsubscribe and resubscription workflows.

## 📚 Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial

You can check out the [Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## 🙏 Acknowledgments

- Built with [Rocket.new](https://rocket.new)
- Powered by Next.js and React
- Styled with Tailwind CSS

Built with ❤️ on Rocket.new