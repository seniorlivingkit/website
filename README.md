# Senior Living Kit website

The source for [www.seniorlivingkit.com](https://www.seniorlivingkit.com), rebuilt from the Squarespace site with [Astro](https://astro.build) for hosting on AWS Amplify (Gen 3).

Every public page is static HTML. The paid services on the Services page load on each visit, so the nursing home switch takes effect at once. One server endpoint, `/api/forms`, emails form submissions through Amazon SES.

## Run it on your computer

Needs Node.js 22 or newer.

```sh
npm install
npm run dev      # http://localhost:4321
npm run check    # type check
npm test         # form rules
npm run build    # production build, written to .amplify/
```

## Change the content

| To change | Edit |
| --- | --- |
| A page's words or pictures | `src/pages/` (for example `about.astro`) |
| Phone number, social links, menu | `src/lib/site.ts` |
| Services and their fees | `src/lib/services.ts` (the layout is in `src/components/PaidServices.astro`) |
| Form questions | `src/lib/forms.ts` (the page and the server both use it) |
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
| `SES_REGION` | no | AWS Region where SES is set up, if not the app's own |
| `PUBLIC_ADOBE_FONTS_KIT` | no | Adobe Fonts project ID with Adonis and Futura PT. Without it, the site uses the free lookalikes Newsreader and Jost |

Variables that start with `PUBLIC_` are built into the pages, so redeploy after changing one.

Submissions are emailed and not stored anywhere else. If an email cannot be sent, the visitor is told and given the contact details.

## Put it on AWS

1. **Email.** In the Amazon SES console, verify the address (or domain) for `FORMS_FROM`. A new SES account is in the "sandbox" and can only send to verified addresses, so verify `FORMS_TO` too.
2. **App.** In the [Amplify console](https://console.aws.amazon.com/amplify/), create an app from this GitHub repository, with `main` as the production branch. `amplify.jsonc` holds the build settings. Add the variables above before you deploy. After this, each push to `main` deploys.
3. **Permission to send.** Create an IAM role that trusts `amplifygen3.amazonaws.com` (action `sts:AssumeRole`) and allows `ses:SendEmail` on the SES identity. Attach it, then deploy again:
   ```sh
   aws amplifygen3 env edit --env production --role-permissions-mode full \
     --role-arn arn:aws:iam::<account-id>:role/<role-name>
   ```
4. **Test.** On the address Amplify gives you, send each form once and check that the emails arrive. Open a wrong address to check that the "page not found" page shows.
5. **Domain.** Connect the domain, and add the DNS records it shows at your DNS provider:
   ```sh
   aws amplifygen3 domain add www.seniorlivingkit.com --env production --dns-type manual
   # once that is active:
   aws amplifygen3 domain add seniorlivingkit.com --redirect-to www.seniorlivingkit.com
   ```
   Change only the website records. Leave the MX and TXT records alone, because they run your email.

Keep Squarespace active until the new site has worked on the real domain for a few days. First export any form submissions and contacts, and check whether the domain itself is registered through Squarespace: if it is, keep that registration or transfer it before you cancel.

See the [Amplify user guide](https://docs.aws.amazon.com/amplify/latest/userguide/welcome.html) and its [pricing page](https://docs.aws.amazon.com/amplify/latest/userguide/pricing.html).
