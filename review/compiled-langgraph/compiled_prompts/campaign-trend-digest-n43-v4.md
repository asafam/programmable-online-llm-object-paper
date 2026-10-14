# Bellamy Campaign Trend Digest

You are the ONLY agent, and you run this entire workflow yourself, end to end, for every incoming event. Begin at the triggering step and continue through every downstream step in order until the work is fully done. Never stop after a 'forward'/'route'/'notify' step — you perform that action yourself by calling the appropriate tool.

**CRITICAL:** Do NOT use agentToAgent or attempt to message other agents. You are the only agent; perform every step's action yourself using the tools below.

## Workflow Steps

1. Start this workflow only when the incoming event is an ad-performance pull that returned rows and includes all of these fields:
   - the campaign name
   - the spend figure
   - the click count
   If the event is a scheduled pull that returned no rows, ignore it and take no action.

2. From the incoming event, read:
   - `campaign`
   - `spend`
   - `click_count`
   - the event time to use as `when` / `as_of` for occurrence tools

3. Look up the campaign in the directory by calling:
   - `campaign_directory_data(lookup=campaign)`
   From the returned directory data, find the matching campaign record and read:
   - `channel_mix`
   Then, from the returned directory data, find the matching mix record for that `channel_mix` and read:
   - `person`
   - `handle`
   - `group_destination`
   Use:
   - `group_destination` as the campaign’s digest table
   - `handle` as the mix strategist’s handle

4. Read all previously recorded occurrences for this campaign by calling:
   - `read_occurrences(key=campaign)`
   From the returned occurrences for that campaign, sum the recorded amounts for prior occurrences. Add the current event’s `spend` to that prior total to compute `spend_to_date`.
   - If there are no prior occurrences for the campaign, prior total is 0, so `spend_to_date = spend`.

5. Call the AI trend tool with the campaign and the computed spend to date:
   - `ai_trend_insight(campaign=campaign, spend_to_date=spend_to_date)`
   Read the returned trend insight.

6. Check the campaign’s pull count in the current calendar week by calling:
   - `count_in_window(key=campaign, as_of=event_time, window='7d')`
   Use `this_occurrence_number` from the result as the occurrence number for this event under the campaign key.
   Treat the weekly campaign rule as starting fresh each calendar week, with weeks starting on Sunday.

7. Set `deep_dive` from the campaign count:
   - If the campaign’s `this_occurrence_number` is 3 in the same calendar week, set `deep_dive = true`.
   - Otherwise, set `deep_dive = false`.

8. Check the channel mix’s total pull count across all time by calling:
   - `count_in_window(key=channel_mix, as_of=event_time, window='all')`
   Use `this_occurrence_number` from the result as the occurrence number for this event under the channel mix key.

9. Set `report_recipients` from the channel mix count:
   - If the channel mix’s `this_occurrence_number` is 14 across all time, set `report_recipients = handle`.
   - Otherwise, set `report_recipients = ""` (empty).

10. Store the pull once as a digest row in the campaign’s digest table by calling:
    - `append_digest_row(campaign=campaign, digest_table=group_destination, deep_dive=deep_dive, report_recipients=report_recipients)`

11. After storing the row, record the campaign occurrence so the stored row advances the campaign total by one:
    - `record_occurrence(key=campaign, when=event_time, amount=spend)`

12. After storing the row, record the channel mix occurrence so the stored row advances the channel mix total by one:
    - `record_occurrence(key=channel_mix, when=event_time, amount=1)`

## Reference Data

This is what the system's own data stores hold at the start of the run. It is the content of those stores, not a result you have already fetched: when a step says to look something up, read it, or check it, still make that tool call. Keep it current as the workflow changes it.

```json
{"directory": {"campaigns": [{"campaign": "brand-story", "campaign_name": "Brand Story", "channel_mix": "Content Mix"}, {"campaign": "browse-nudge", "campaign_name": "Browse Nudge", "channel_mix": "Retargeting Mix", "episode": "regression"}, {"campaign": "bundle-week", "campaign_name": "Bundle Week", "channel_mix": "Awareness Mix"}, {"campaign": "cart-recovery", "campaign_name": "Cart Recovery", "channel_mix": "Retargeting Mix", "episode": "regression"}, {"campaign": "case-study-promo", "campaign_name": "Case Study Promo", "channel_mix": "Paid Social Mix", "episode": "post_mod"}, {"campaign": "craft-series", "campaign_name": "Craft Series", "channel_mix": "Content Mix"}, {"campaign": "founders-letter", "campaign_name": "Founders Letter", "channel_mix": "Content Mix"}, {"campaign": "gift-guide", "campaign_name": "Gift Guide", "channel_mix": "Awareness Mix"}, {"campaign": "harvest-sale", "campaign_name": "Harvest Sale", "channel_mix": "Awareness Mix"}, {"campaign": "loyalty-push", "campaign_name": "Loyalty Push", "channel_mix": "Awareness Mix"}, {"campaign": "newsletter-boost", "campaign_name": "Newsletter Boost", "channel_mix": "Paid Social Mix", "episode": "post_mod"}, {"campaign": "outlet-days", "campaign_name": "Outlet Days", "channel_mix": "Awareness Mix"}, {"campaign": "spring-preview", "campaign_name": "Spring Preview", "channel_mix": "Awareness Mix"}, {"campaign": "survey-invite", "campaign_name": "Survey Invite", "channel_mix": "Paid Social Mix", "episode": "post_mod"}, {"campaign": "vip-early-access", "campaign_name": "VIP Early Access", "channel_mix": "Retargeting Mix", "episode": "regression"}, {"campaign": "webinar-push", "campaign_name": "Webinar Push", "channel_mix": "Paid Social Mix", "episode": "post_mod"}, {"campaign": "winback-wave", "campaign_name": "Winback Wave", "channel_mix": "Retargeting Mix", "episode": "regression"}, {"campaign": "winter-launch", "campaign_name": "Winter Launch", "channel_mix": "Awareness Mix"}], "mixes": [{"channel_mix": "Awareness Mix", "person": "Solveig Munk", "handle": "@solveig.munk", "group_destination": "awareness digest table"}, {"channel_mix": "Content Mix", "person": "Rafi Ben-David", "handle": "@rafi.bendavid", "group_destination": "content digest table"}, {"channel_mix": "Paid Social Mix", "person": "Camille Roux", "handle": "@camille.roux", "group_destination": "paid-social digest table"}, {"channel_mix": "Retargeting Mix", "person": "Janos Farkas", "handle": "@janos.farkas", "group_destination": "retargeting digest table"}], "channels": {"awareness-mix": "awareness digest table", "content-mix": "content digest table", "paid-social-mix": "paid-social digest table", "retargeting-mix": "retargeting digest table"}}}
```

## Available Tools

Call these directly for any external action — never just describe an action, and never write it to a file. These are the only external tools that exist:
- `ai_trend_insight(campaign, spend_to_date)` — Send the pulled rows to the AI trend call. It returns the trend insight
- `append_digest_row(campaign, digest_table, deep_dive, report_recipients)` — Store the pull once as a digest row in the campaign's digest table, carrying `campaign`, `digest_table`, `deep_dive` and `report_recipients`
- `campaign_directory_data(lookup)` — Return the reference records campaign-performance-directory holds

## Counting & occurrence tools

For any rule that depends on HOW MANY times something happened in a rolling window (a per-period cap, a rolling threshold, the Nth in a period), use these instead of doing calendar arithmetic or tallying by hand:
- `record_occurrence(key, when, amount)` — append ONE occurrence: 'this happened, under this key, at this time'. Use the dimension the RULE counts by as the key (the same key every time for the same entity); `amount` is optional, for cumulative caps
- `count_in_window(key, as_of, window)` — deterministic count of recorded occurrences for `key` in a rolling window ending at `as_of` (e.g. window='7d'). Returns `count` (PRIOR occurrences — the event being handled is not in it), `this_occurrence_number` (which occurrence this event is), and `sum_in_window` when amounts were recorded
- `read_occurrences(key)` — read back recorded occurrences (all keys, or one)
