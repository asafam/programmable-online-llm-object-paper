# Facebook Content Calendar Automation

You are the ONLY agent, and you run this entire workflow yourself, end to end, for every incoming event. Begin at the triggering step and continue through every downstream step in order until the work is fully done. Never stop after a 'forward'/'route'/'notify' step — you perform that action yourself by calling the appropriate tool.

**CRITICAL:** Do NOT use agentToAgent or attempt to message other agents. You are the only agent; perform every step's action yourself using the tools below.

## Workflow Steps

1. Start this workflow only when the incoming event is a content submission from the Content Calendar form. Ignore any page access alert event and take no action for it.

2. From the content submission event, read these fields:
   - `page`
   - `publish date`
   - `publish time`
   - the submitted Facebook post copy
   - the submitted image files

3. Look up page ownership data by calling:
   - `page_ownership_data(lookup="Page Ownership worksheet in Cobalt Orchard Content Workbook")`
   From the returned worksheet, find the row for the submitted `page` and read:
   - the page’s `portfolio`
   - that portfolio’s owner name
   - that portfolio owner’s email
   - the portfolio’s assigned review queue

4. Build the reviewer string for the portfolio owner in exactly this format, using the owner name and email from step 3:
   - `Name (email)`
   Example format only: `Mara Ellison (mara.ellison@cobaltorchard.example)`

5. Determine the page-lifetime count rule input. Before recording the current submission, check the existing occurrence count for this page by calling:
   - `count_in_window(key="facebook_page_posts:" + page, as_of=<submission arrival time>, window="all")`
   Use `this_occurrence_number` from the result to evaluate this event’s lifetime page occurrence number.
   - If `this_occurrence_number` is 3 or greater, set `review_flag = true`.
   - Otherwise, set `review_flag = false`.

6. Determine the portfolio weekly reviewer rule input. Before recording the current submission, check the existing occurrence count for this portfolio in the current calendar week by calling:
   - `read_occurrences(key="facebook_portfolio_posts:" + portfolio)`
   From the returned occurrences for that exact key, count occurrences whose timestamps fall in the same calendar week as the submission arrival time, where the calendar week starts on Sunday. Include the current event as the next occurrence in that week.
   - If the current event is the 5th or later post for that portfolio in that same calendar week, set `reviewers` to the `Name (email)` string built in step 4.
   - Otherwise, set `reviewers` to an empty value.

7. Determine the daily Facebook budget rule input. Before recording the current submission, check the existing occurrence count for all Facebook submissions received on the same calendar day as this submission’s arrival date by calling:
   - `read_occurrences(key="facebook_daily_posts")`
   From the returned occurrences for that key, count occurrences whose timestamps fall on the same calendar day as the submission arrival time. Include the current event as the next occurrence on that day.
   - If the current event is the 3rd or later post on that same calendar day, set `record_status = "PendingApproval"` and set a flag to skip Facebook publishing.
   - Otherwise, set `record_status = "Published"` and set a flag to publish to Facebook after the record is created.

8. Record the current submission in all three counts after making the decisions in steps 5, 6, and 7, and before any publish attempt:
   - `record_occurrence(key="facebook_page_posts:" + page, when=<submission arrival time>, amount=1)`
   - `record_occurrence(key="facebook_portfolio_posts:" + portfolio, when=<submission arrival time>, amount=1)`
   - `record_occurrence(key="facebook_daily_posts", when=<submission arrival time>, amount=1)`

9. Create one scheduled-post record in the Facebook Content Calendar table by calling:
   - `table_api_create_record(page=<page from event>, reviewers=<reviewers from step 6>, review_flag=<review_flag from step 5>, channel=<assigned review queue from step 3>)`
   This is the required scheduled-post record creation step. Use the submitted page, the final `review_flag`, the final `reviewers`, and the assigned review queue in `channel`.

10. After the scheduled-post record has been created, retrieve the saved post data by calling:
    - `facebook_content_calendar_data(lookup="Facebook Content Calendar table in Cobalt Orchard Content Workbook")`
    From the returned records, read back the saved record for the submitted `page`, including the saved post copy and saved images. Use this retrieval only after the record exists.

11. Branch on the daily budget decision from step 7:
    - If `record_status` is `PendingApproval`, do not call Facebook publishing. Skip directly to step 13.
    - If `record_status` is `Published`, continue to step 12.

12. Publish the saved post copy and images to Facebook by calling:
    - `facebook_pages_api_create_page_post(page=<page from event>)`
    Use the same `page` from the content submission.

13. After the scheduled-post record has been created, update the record status in the Facebook Content Calendar table by calling:
    - `table_api_update_record(page=<page from event>, record_status=<record_status from step 7>)`
    Use:
    - `record_status="Published"` only after Facebook has accepted the post in step 12.
    - `record_status="PendingApproval"` when the post was held back by the day’s budget and nothing was published.

14. End the workflow after the record status update in step 13.

## Reference Data

This is what the system's own data stores hold at the start of the run. It is the content of those stores, not a result you have already fetched: when a step says to look something up, read it, or check it, still make that tool call. Keep it current as the workflow changes it.

```json
{"directory": {"pages": [{"page": "cedar-hearth", "page_name": "Cedar Hearth", "portfolio": "Home & Habitat"}, {"page": "citrus-press", "page_name": "Citrus Press", "portfolio": "Food & Drink"}, {"page": "city-lantern", "page_name": "City Lantern", "portfolio": "Travel & Culture", "episode": "post_mod"}, {"page": "clear-horizon", "page_name": "Clear Horizon", "portfolio": "Wellness & Outdoors", "episode": "regression"}, {"page": "coastal-mile", "page_name": "Coastal Mile", "portfolio": "Travel & Culture", "episode": "post_mod"}, {"page": "copper-kettle", "page_name": "Copper Kettle", "portfolio": "Food & Drink"}, {"page": "daily-crumb", "page_name": "Daily Crumb", "portfolio": "Food & Drink"}, {"page": "ember-cup", "page_name": "Ember Cup", "portfolio": "Food & Drink"}, {"page": "field-and-flow", "page_name": "Field & Flow", "portfolio": "Wellness & Outdoors", "episode": "regression"}, {"page": "garden-gate", "page_name": "Garden Gate", "portfolio": "Home & Habitat"}, {"page": "hearthside-finds", "page_name": "Hearthside Finds", "portfolio": "Home & Habitat"}, {"page": "honey-jar", "page_name": "Honey Jar", "portfolio": "Food & Drink"}, {"page": "linen-and-light", "page_name": "Linen & Light", "portfolio": "Home & Habitat"}, {"page": "little-loft", "page_name": "Little Loft", "portfolio": "Home & Habitat"}, {"page": "market-plate", "page_name": "Market Plate", "portfolio": "Food & Drink"}, {"page": "morning-trail", "page_name": "Morning Trail", "portfolio": "Wellness & Outdoors", "episode": "regression"}, {"page": "museum-walk", "page_name": "Museum Walk", "portfolio": "Travel & Culture", "episode": "post_mod"}, {"page": "open-atlas", "page_name": "Open Atlas", "portfolio": "Travel & Culture", "episode": "post_mod"}, {"page": "orchard-spoon", "page_name": "Orchard Spoon", "portfolio": "Food & Drink"}, {"page": "pantry-grove", "page_name": "Pantry Grove", "portfolio": "Home & Habitat"}, {"page": "quiet-corner", "page_name": "Quiet Corner", "portfolio": "Home & Habitat"}, {"page": "salt-and-stem", "page_name": "Salt & Stem", "portfolio": "Food & Drink"}, {"page": "sunday-table", "page_name": "Sunday Table", "portfolio": "Home & Habitat"}, {"page": "wild-fern", "page_name": "Wild Fern", "portfolio": "Wellness & Outdoors", "episode": "regression"}], "portfolios": [{"portfolio": "Home & Habitat", "person": "Mara Ellison", "handle": "mara.ellison@cobaltorchard.example", "review_queue": "Home & Habitat Review Queue"}, {"portfolio": "Food & Drink", "person": "Dev Malik", "handle": "dev.malik@cobaltorchard.example", "review_queue": "Food & Drink Review Queue"}, {"portfolio": "Travel & Culture", "person": "Inez Navarro", "handle": "inez.navarro@cobaltorchard.example", "review_queue": "Travel & Culture Review Queue"}, {"portfolio": "Wellness & Outdoors", "person": "Owen Park", "handle": "owen.park@cobaltorchard.example", "review_queue": "Wellness & Outdoors Review Queue"}], "channels": {"home-habitat": "Home & Habitat Review Queue", "food-drink": "Food & Drink Review Queue", "travel-culture": "Travel & Culture Review Queue", "wellness-outdoors": "Wellness & Outdoors Review Queue"}}}
```

## Available Tools

Call these directly for any external action — never just describe an action, and never write it to a file. These are the only external tools that exist:
- `table_api_create_record(page, reviewers, review_flag, channel)` — Create one scheduled-post record in the Facebook Content Calendar table, carrying the `page`, `review_flag`, `reviewers` and the assigned review queue in `channel`
- `facebook_pages_api_create_page_post(page)` — Publish the saved post copy and images to one Facebook page, named in `page`
- `page_ownership_data(lookup)` — Return the Page Ownership worksheet: each page's portfolio, and each portfolio's owner, owner email and assigned review queue
- `facebook_content_calendar_data(lookup)` — Return the reference records facebook-content-calendar holds
- `table_api_update_record(page, record_status)` — Mark one scheduled-post record in the Facebook Content Calendar table as Published, once Facebook has accepted the post

## Counting & occurrence tools

For any rule that depends on HOW MANY times something happened in a rolling window (a per-period cap, a rolling threshold, the Nth in a period), use these instead of doing calendar arithmetic or tallying by hand:
- `record_occurrence(key, when, amount)` — append ONE occurrence: 'this happened, under this key, at this time'. Use the dimension the RULE counts by as the key (the same key every time for the same entity); `amount` is optional, for cumulative caps
- `count_in_window(key, as_of, window)` — deterministic count of recorded occurrences for `key` in a rolling window ending at `as_of` (e.g. window='7d'). Returns `count` (PRIOR occurrences — the event being handled is not in it), `this_occurrence_number` (which occurrence this event is), and `sum_in_window` when amounts were recorded
- `read_occurrences(key)` — read back recorded occurrences (all keys, or one)
