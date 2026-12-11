# Polaris Pulse · reusable client template
## Onboarding (once per customer)
1. Create customer and contacts. Verify client membership and unique access.
2. Record facility-specific service scope/frequency in private workspace. Keep separately scheduled service scopes separate.
3. Admin → client → Client product catalog: enter exact product label | intended application | service area. Confirm labels with team/supplier before saving. A blank catalog is not a claim that products have been used. The client's Products page also displays materials explicitly recorded in released recent reports.
4. Verify client portal with a test account; validate no other client's photos, catalog, or feedback are accessible. Do not use real customer data in the prospect demo.
## Daily service
Connecteam is the team's single operational record. Team clocks out, completes scope checklist and uploads only authorized service photos with room captions. If private clock-out alerts are enabled after integration testing, the owner receives an operational receipt, NOT a completed-cleaning confirmation. An owner must still verify checklist, exclusions and photos; use the private report draft workflow. No service confirmation or activation should be sent until report and recipient are approved. Keep existing email template untouched. If an item was not completed, do not list it as completed; hold the completion message and review the exception first. Where a scope is monthly, do not treat it as incomplete on a weekly visit.
## NPS
NPS is not shown in the portal. Admin → client → Direct client survey prepares a private expiring invitation for the verified contact; manually send it separately only after review. One rating per contact per monthly invitation (Chicago time), 0–10 with optional comment. Preview generates only /survey/demo; no email campaign. 0–6 is flagged for owner attention; 7–8 passive; 9–10 promoter. Internal score is % promoters minus % detractors across recent received ratings, not a percentage of completed work. Demo submissions do not persist or send email.
## Integration status
The main branch already receives authenticated private clock-out events. Automatic form/checklist matching, facility mapping, photo import, and report generation are not yet connected. The optional owner-only clock-out alert requires PULSE_CLOCKOUT_ALERT_ENABLED=true, existing configured Resend sender, subscription and actual delivery tests. Never configure automatic client sending during the pilot.
## Acceptance before production
- Build and static tests; verify authenticated scope using two isolated test clients.
- Existing client email subject/format remains unchanged.
- Use an actual test clock-out (repeat same receipt; verify a single owner email); verify disabled integration generates none. Confirm failure/retry behavior.
- Verify monthly NPS deduplication, low score alert, product catalog save, mobile layout, authorized photo visibility, and exact client recipient before release.
