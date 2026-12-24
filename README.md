# OctoHelp website

This repository serves the OctoHelp public site at [octohelp.vercel.app](https://octohelp.vercel.app/) and [octohelpx.vercel.app](https://octohelpx.vercel.app/).

## Pages

- The homepage has an interactive **v4.3.0 preview**. Pick dates, CL, EL, other leave or weekly offs. The sample House Master Allowance uses Present + CL + Weekly Off at ₹40 per day, capped at 30 days. A manual final-day adjustment is available.
- The [practice page](./practice.html) uses fictional records for dropdown selection, attendance review, HRA recovery, water charges, House Master Allowance, audit, undo and CSV export. The attendance and payroll worksheets are independent examples.
- Installation links open the [Chrome Web Store](https://chromewebstore.google.com/detail/octohelp/glmbdjljifnkmjcompeedcjbpbkmjfpo). Check the listing before updating the published version on the homepage. Keep the preview and store versions distinct.

The site contains only public demo code and assets. Keep extension builds, source packages, credentials and real records out of this repository. Planner edits stay in memory and disappear on reload. Downloads and clipboard copies stay with the visitor.

## Local development

Run **python -m http.server 8000** at the repository root. Open [the local site](http://localhost:8000/). There are no build dependencies, remote scripts or analytics. Vercel serves the static files from the repository root.

## Smoke checks

1. In the December example, check 22 Present, 2 CL, 3 EL and 4 Weekly Off days. The allowance is ₹1,120. Mark EL across a Sunday, check that the Sunday stays off and verify the lower total.
2. Change to January and check the ₹1,200 cap. Test a final adjustment, restore suggested days and return to December. Reset the month.
3. Open the practice attendance example. Preview the replacement, apply it and undo. Other statuses should stay intact.
4. Run the payroll example. Check the two selected staff and ₹2,240 total. Preview, export the review, apply and undo. Try the read-only audit.
5. Check the keyboard, mobile navigation, dialog, resources and store links.

Manrope is self-hosted under the [SIL Open Font License](./assets/Manrope-OFL.txt).

Made by Akggautam. OctoHelp is independent of EMRS, NESTS, Octopod and Google. Verify records, rates and eligibility before use.
