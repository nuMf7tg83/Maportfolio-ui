# Maportfolio-ui

Single-page portfolio: Astro, private S3 bucket, CloudFront, deployed by GitHub Actions. See [SPEC.md](SPEC.md).

## Edit content

All text is in `src/data/site.ts`. Replace every `TODO:`. Empty or omitted optional fields are not shown.

To add a resume, save it as `public/resume.pdf` and set `resumePath: '/resume.pdf'` in `profile`. **The file is public:** remove your phone number and address first.

## Run locally

Use the Node version in `.nvmrc`.

```sh
npm ci
npm run dev      # local preview
npm run check && npm run build
```

## Deploy (one-time setup)

1. This repo's OIDC subject is `repo:nuMf7tg83@373939905/Maportfolio-ui@1513049025:ref:refs/heads/main`. Repositories created after July 15, 2026 include the owner and repository IDs ([GitHub's OIDC docs](https://docs.github.com/en/actions/reference/security/oidc#immutable-subject-claims)). It is case-sensitive, and it changes if the repo is renamed or transferred.
2. Open AWS CloudShell in **us-east-1** (no local AWS keys needed) and run, with your own email:

   ```sh
   git clone https://github.com/nuMf7tg83/Maportfolio-ui.git && cd Maportfolio-ui
   aws cloudformation deploy \
     --region us-east-1 \
     --stack-name portfolio \
     --template-file infra/template.yaml \
     --capabilities CAPABILITY_IAM \
     --parameter-overrides \
       GitHubSubject='repo:nuMf7tg83@373939905/Maportfolio-ui@1513049025:ref:refs/heads/main' \
       BudgetEmail='YOU@EXAMPLE.COM'
   ```

   If your account already has a GitHub OIDC provider, add `ExistingOidcProviderArn=ARN`. List providers with `aws iam list-open-id-connect-providers`.
3. Show the outputs:

   ```sh
   aws cloudformation describe-stacks --region us-east-1 --stack-name portfolio --query 'Stacks[0].Outputs' --output table
   ```

4. In GitHub, open **Settings → Secrets and variables → Actions → Variables** and add:

   | Variable | Stack output |
   |---|---|
   | `AWS_ROLE_ARN` | `DeployRoleArn` |
   | `S3_BUCKET` | `BucketName` |
   | `CF_DISTRIBUTION_ID` | `DistributionId` |
   | `SITE_URL` | `SiteUrl` |

5. Run **Actions → Build and deploy → Run workflow** on `main`. After this, every push to `main` deploys.

## Cost

Expected to be about $0–$0.10 a month at portfolio traffic. Confirm against current AWS pricing. The stack adds a $5 monthly budget alert; it emails you but does not stop spending.

## Tear down

The bucket is kept when the stack is deleted, so remove it separately. Get its name first:

```sh
BUCKET=$(aws cloudformation describe-stacks --region us-east-1 --stack-name portfolio \
  --query "Stacks[0].Outputs[?OutputKey=='BucketName'].OutputValue" --output text)
aws s3 rm "s3://$BUCKET" --recursive
aws cloudformation delete-stack --region us-east-1 --stack-name portfolio
aws cloudformation wait stack-delete-complete --region us-east-1 --stack-name portfolio
aws s3 rb "s3://$BUCKET"
```

If this stack created the GitHub OIDC provider, deleting it also removes the provider, which other roles in your account may rely on.
