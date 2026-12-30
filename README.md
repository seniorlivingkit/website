# Senior Living Kit website

The source for [www.seniorlivingkit.com](https://www.seniorlivingkit.com), rebuilt from the Squarespace site with [Astro](https://astro.build) for hosting on AWS Amplify (Gen 3).

The public pages are static HTML. Three parts run on the server:

- `/api/forms` saves form submissions to Amazon DynamoDB and emails them through Amazon SES.
- `/admin` is where Kit reviews, updates and prints inquiries, and switches parts of the website on or off. It needs a sign-in, through Amazon Cognito.
- The list on the Services page loads on each visit, so the nursing home switch takes effect at once.

## Run it on your computer

Needs Node.js 22 or newer.

```sh
npm install
npm run dev      # http://localhost:4321, with made-up inquiries at /admin
npm run check    # type check
npm test         # form and inquiry rules
npm run build    # production build, written to .amplify/
```

## Change the content

| To change | Edit |
| --- | --- |
| A page's words or pictures | `src/pages/` (for example `about.astro`) |
| Phone number, social links, menu | `src/lib/site.ts` |
| Services and their fees | `src/lib/services.ts` (shown by `src/components/ServiceList.astro`) |
| The services and fees PDF | Change `src/lib/services.ts`, then run `node guide/make.mjs src/assets/guide` (needs Playwright) |
| Form questions | `src/lib/forms.ts` (the page and the server both use it) |
| Admin on/off switches | `src/lib/settings.ts` |
| Colours, type sizes | the top of `src/styles/global.css` |
| Pictures | `src/assets/images/` (resized and compressed at build time) |

**To add a blog post**, copy a file in `src/content/blog/`. The file name becomes the address, so `spring-news.md` appears at `/blog/spring-news`. Fill in the block between the `---` lines and write the post below it in Markdown. The home page, blog page and tag pages update themselves.

## Settings

Set these as environment variables in Amplify. For local work, copy `.env.example` to `.env`. Never commit `.env`.

| Name | Needed | What it is |
| --- | --- | --- |
| `FORMS_TO` | yes | Address that receives form submissions |
| `FORMS_FROM` | yes | Address they are sent from, verified in SES |
| `PUBLIC_CONTACT_EMAIL` | yes | Address shown on the contact page. Without it, the page shows only the phone number |
| `INQUIRIES_TABLE` | yes | DynamoDB table that holds inquiries and settings |
| `ADMIN_URL` | yes | The site's address, such as `https://www.seniorlivingkit.com` |
| `COGNITO_USER_POOL_ID`, `COGNITO_CLIENT_ID`, `COGNITO_DOMAIN` | yes | The sign-in for `/admin` |
| `SES_REGION` | no | AWS Region where SES is set up, if not the app's own |
| `PUBLIC_ADOBE_FONTS_KIT` | no | Adobe Fonts project ID with Adonis and Futura PT. Without it, the site uses the free lookalikes Newsreader and Jost |

Variables that start with `PUBLIC_` are built into the pages, so redeploy after changing one.

A submission is saved and emailed. If only one of the two works, the visitor still sees "Thank you", and the server log says which one failed. If both fail, the visitor is asked to call or email instead.

Inquiries are personal details about real people. Never put real ones in this repository, which is public.

## Put it on AWS

1. **Email.** In the Amazon SES console, verify the address (or domain) for `FORMS_FROM`. A new SES account is in the "sandbox" and can only send to verified addresses, so verify `FORMS_TO` too.
2. **App.** In the [Amplify console](https://console.aws.amazon.com/amplify/), create an app from this GitHub repository, with `main` as the production branch. `amplify.jsonc` holds the build settings. After this, each push to `main` deploys. The site works right away, but its forms tell visitors to call instead until the next steps are done. This step is finished: the app is named `website`, in the Ohio Region (`us-east-2`).
3. **Storage and sign-in.** In the [CloudFormation console](https://us-east-2.console.aws.amazon.com/cloudformation/), in the app's Region, create a stack from `infra/inquiries.yaml`. Enter the email address that will sign in to `/admin`, the address Amplify gave the site, and the app's name. AWS emails a temporary password. The stack makes the DynamoDB table, the sign-in and the role the site runs as. Its **Outputs** tab lists the values for the next step.
4. **Connect them.** In the Amplify console, open the app's **Settings** and its `production` environment. Add the variables above. Under **Permissions**, choose the role from the stack's `RoleArn` output and turn on **Allow full permissions**. Then deploy again.
5. **Test.** Send each form once, and check that it arrives by email and appears at `/admin`. The first sign-in asks for a new password, and Cognito asks for an authenticator app at the first or second one. `/admin` only accepts sign-ins at the address in `ADMIN_URL`, so when the real domain is connected, update the stack's `SiteUrl` and the app's `ADMIN_URL` to match. Delete the test inquiries before real ones arrive.
6. **Domain.** Connect the domain, and add the DNS records it shows at your DNS provider:
   ```sh
   aws amplifygen3 domain add www.seniorlivingkit.com --env production --dns-type manual
   # once that is active:
   aws amplifygen3 domain add seniorlivingkit.com --redirect-to www.seniorlivingkit.com
   ```
   Change only the website records. Leave the MX and TXT records alone, because they run your email.

**To let someone else sign in**, add them to the user pool in the Cognito console. **To undo a mistake** in the inquiries, restore the table to any moment in the last 35 days from its Backups tab in the DynamoDB console.

Keep Squarespace active until the new site has worked on the real domain for a few days. First export any form submissions and contacts, and check whether the domain itself is registered through Squarespace: if it is, keep that registration or transfer it before you cancel.

See the [Amplify user guide](https://docs.aws.amazon.com/amplify/latest/userguide/welcome.html) and its [pricing page](https://docs.aws.amazon.com/amplify/latest/userguide/pricing.html).
