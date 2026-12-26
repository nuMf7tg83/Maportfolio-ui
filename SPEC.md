# Portfolio Website Spec

## 1. Goal and rules for the builder
Build a fast, accessible, single-page static portfolio on S3 + CloudFront, deployed by GitHub Actions.
- Follow this spec without asking questions. Where personal content is missing, use `TODO:` placeholders. **Never invent employers, dates, metrics or certifications.**
- Add no dependencies beyond those listed. No UI framework, CSS framework, analytics, database or backend.
- Do not commit secrets, AWS account IDs, phone numbers, home addresses or a personal email address. The owner adds contact details.
- Make one commit per phase. Keep chat output to a short summary.

## 2. Stack
| Concern | Choice |
|---|---|
| Site | Astro (current stable), static output, TypeScript strict |
| Styling | Plain CSS with custom properties, system font stack |
| Infrastructure | One CloudFormation template, region `us-east-1` |
| CI/CD | GitHub Actions with OIDC (no stored AWS keys) |
| Node | Current LTS, pinned in `.nvmrc`; commit `package-lock.json` |

Dependencies: `astro`; dev: `@astrojs/check`, `typescript`.

## 3. Files
```
src/data/site.ts            all editable content, with exported types
src/layouts/Base.astro      head, meta tags, skip link, header, footer
src/components/             Hero, CurrentWork, Skills, Projects, Experience, Contact
src/pages/index.astro       composes the sections
src/pages/404.astro
src/styles/global.css
public/                     favicon.svg, robots.txt (resume.pdf is added by the owner)
infra/template.yaml
.github/workflows/deploy.yml
README.md                   edit content, run locally, deploy, tear down
```

## 4. Content model (`src/data/site.ts`)
- `profile`: name, title, tagline, about, location?, githubUrl, linkedinUrl, email?, resumePath?
- `currentWork[]`: title, summary, status, tech[], url?
- `skills[]`: category, items[]. Categories: Cloud, Languages, Infrastructure as Code / CI/CD, Data, Tools
- `projects[]`: title, problem, solution, outcome?, tech[], repoUrl?, liveUrl?, featured
- `experience[]`: company, role, start, end?, highlights[]

Optional fields that are unset render nothing: no dead links or empty headings. The resume button appears only when `resumePath` is set.
Seed one real project, **this website**, describing its actual architecture. Mark everything else `TODO:`.

## 5. Page and design
- Order: Hero (name, title, tagline, GitHub/LinkedIn/resume buttons) → About → Current Work → Projects → Skills → Experience → Contact links.
- Sticky header with anchor links. On mobile the links wrap; no hamburger menu or JavaScript.
- Clean, technical look: max width about 1000px, generous whitespace, one accent colour, monospace for tech tags only.
- Light and dark themes through `prefers-color-scheme`. No toggle.
- Projects: responsive card grid, featured first. Experience: simple vertical timeline.
- Zero client-side JavaScript. Usable from 320px wide.
- Accessibility: semantic landmarks, one `h1`, visible focus, WCAG AA contrast, reduced motion respected.
- SEO: title, description, Open Graph title and description. Take the site URL from a `SITE_URL` environment variable; omit canonical and `og:url` when it is unset.

## 6. AWS (`infra/template.yaml`)
**Parameters:** `GitHubSubject` (allowed OIDC `sub` value), `ExistingOidcProviderArn` (default empty; create the provider only when empty), `BudgetEmail` (never committed).

**Resources:**
1. Private S3 bucket: all public access blocked, SSE-S3, bucket-owner-enforced ownership. No website hosting. `DeletionPolicy: Retain`.
2. CloudFront distribution with Origin Access Control:
   - default root object `index.html`, HTTPS redirect, HTTP/2 and 3, compression, `PriceClass_100`
   - default CloudFront certificate, managed `CachingOptimized` and `SecurityHeadersPolicy` policies
   - origin 403 and 404 both return `/404.html` with status 404
3. Bucket policy: `s3:GetObject` for the CloudFront service principal, restricted by this distribution's `AWS:SourceArn`.
4. GitHub OIDC provider (conditional) and a deploy role. Trust requires `aud = sts.amazonaws.com` and an exact match on `sub = GitHubSubject`. Permissions: list, put and delete on this bucket only, and `cloudfront:CreateInvalidation` on this distribution only.
5. AWS Budget: $5/month, with email alerts at 50% actual and 100% forecast.

**Outputs:** `SiteUrl`, `BucketName`, `DistributionId`, `DeployRoleArn`.

**Do not add** Route 53, WAF, a NAT gateway, Lambda, access logging or a customer-managed KMS key. They add cost without a need here.

**Expected cost:** about $0-$0.10/month at portfolio traffic. CloudFront's free allowance should cover the traffic; S3 storage and requests cost pennies. Confirm against current AWS pricing before launch.

## 7. CI/CD (`deploy.yml`)
- Pull requests: `npm ci`, `npx astro check`, `npm run build`. No AWS access.
- Push to `main` or manual run: the same checks, then deploy in a separate job with `id-token: write` and `contents: read`. Skip deploy while the `AWS_ROLE_ARN` variable is unset, so CI stays green before AWS setup.
- Read these GitHub **repository variables** (they are not secrets): `AWS_ROLE_ARN`, `S3_BUCKET`, `CF_DISTRIBUTION_ID`, `SITE_URL`.
- Upload order: `_astro/*` first with `max-age=31536000,immutable`; then everything else with `max-age=0,must-revalidate` and `--delete`, excluding `_astro/*`. Finally, invalidate `/*`.
- Use a concurrency group so deploys do not overlap.

## 8. Phases
1. **Site:** scaffold, content model, sections, styles, 404.
2. **Infrastructure:** CloudFormation template, checked with `cfn-lint`.
3. **Pipeline and docs:** workflow and README.
4. **Owner setup, once (put these steps in the README):**
   1. Edit `src/data/site.ts`. Optionally add `public/resume.pdf`, with phone and address removed because it will be public.
   2. Find the repo's OIDC subject. It is normally `repo:OWNER/REPO:ref:refs/heads/main`, but some repos use a format that includes IDs. Check with `gh api repos/OWNER/REPO/actions/oidc/customization/sub` and GitHub's OIDC docs.
   3. Open AWS CloudShell in `us-east-1`, clone the repo, and run `aws cloudformation deploy` with `--capabilities CAPABILITY_IAM` and the parameters. No local AWS keys are needed.
   4. Copy the stack outputs into the four GitHub repository variables and run the workflow.

   Include teardown steps: empty the bucket, delete the stack, delete the retained bucket.

## 9. Acceptance checks
- [ ] `npx astro check` and `npm run build` pass with no errors; `cfn-lint infra/template.yaml` is clean
- [ ] Playwright screenshots at 320, 768 and 1280px, light and dark, show no overflow or broken layout
- [ ] `dist/` contains no JavaScript files
- [ ] With optional fields unset, there are no empty links or headings
- [ ] After deploy: `SiteUrl` returns 200, `http://` redirects to HTTPS, an unknown path returns the custom 404, and the direct S3 object URL returns 403
- [ ] Lighthouse scores 95+ in all four categories on the live site
- [ ] No `TODO:` text remains before sharing the link

