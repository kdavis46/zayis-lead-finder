# Zayis Lead Finder

**Which local businesses should I research first, and what service might help them?** I built this n8n workflow with Claude to turn a territory and business category into a prioritized Google Sheets review queue. JavaScript rules handle scoring. The workflow sends no outreach.

[Workflow JSON](Zayis_Lead_Finder_n8n.json) · [Sheet template](Zayis_Leads_Sheet_Template.csv) · [Offline demo](demo.cjs) · [Karl Davis’s portfolio](https://github.com/kdavis46)

## From search to review

```mermaid
flowchart TD
    A[Choose territory and industry] --> B[Build search queries]
    B --> C[Google Places]
    C --> D[Check county and business status]
    D --> E[Remove duplicate Place IDs]
    E --> F[Score and rank prospects]
    F --> G[Update Google Sheets]
    G --> H[Human review]
```

## A one-minute example

Select **Fulton** and **Insurance agencies**. The workflow generates 15 searches, one per community. It looks for businesses that might benefit from lead capture and follow-up automation.

The offline demo starts with five fictional records. It removes a duplicate, a closed listing and a business in another county. Two prospects remain.

| Agency | Signals | Score | Priority |
| --- | --- | ---: | --- |
| Example A | Phone, 22 reviews, 4.1 rating, no website | 80 | Hot |
| Example B | Website, 120 reviews, no listed phone or rating | 30 | Cool |

Example A earns 10 points for industry fit, 15 for a phone, 15 for having 10–250 reviews, 15 for fewer than 50 reviews, 15 for a rating below 4.3 and 10 for no website. These overlapping signals are intentional in the current rules. Scores rank outreach ideas. They do not predict conversion or evaluate insurance applicants.

## Run the example locally

Download the repository and run `node demo.cjs` from its root with Node.js 18 or newer. The harness executes the two JavaScript nodes in the bundled workflow against fictional inputs. It checks both search counts, filtering, duplicate removal, ranking and tiers. No API key or n8n installation is needed for this example.

## How the workflow works

1. Run a focused search through the form or schedule a monthly sweep across Fulton, Clayton, Coweta and Henry counties.
2. Combine 34 communities with 21 business categories. A full run plans **714 search requests**. The number of unique leads depends on the responses.
3. Query Google Places Text Search for up to 20 results per request. Skip known county mismatches and explicitly non-operational listings. When county or status data is missing, verify the listing manually.
4. Keep one result per Place ID. The first matching category determines the suggested service. Assign Hot (70+), Warm (50–69) or Cool (below 50).
5. Insert or update rows by Place ID in Google Sheets. The 19-column template includes space for status, notes and follow-up dates.

## Configure a live test

Import the workflow JSON into n8n and keep scheduling off. Configure a Header Auth credential named `X-Goog-Api-Key` for the Places request. Import the CSV into a spreadsheet, name the tab **Leads**, replace the sheet URL placeholder and connect Google Sheets OAuth. Keep all credentials in n8n.

Review billing, access controls and permitted storage of Places data before running a live search. Test one category in one county first. The monthly trigger is set for the first day at 06:00 in the workflow’s configured time zone. Live API calls, scheduling and spreadsheet writes are outside the offline test.
