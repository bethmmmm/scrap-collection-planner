# When can I book my scrap collection?

A small date planner for the Scrap Car Comparison article on keeping a private plate when scrapping a car. The reader enters the date they apply to take their private plate off, and the planner shows:

- when their V778 and new log book should arrive (4 to 6 weeks)
- the earliest likely date to book a scrap collection
- when their free V778 renewal window opens (28 days before expiry, 10 years on)
- calendar reminders (a calendar file and a Google Calendar link) and a link to get a scrap quote

**Try it:** https://bethmmmm.github.io/scrap-collection-planner/

## How to test it

Open the link above on a computer and on a phone, and try these:

| # | What to do | What you should see |
|---|---|---|
| 1 | Leave today's date and "Online", press **Show my dates** | Earliest booking date 6 weeks from today; documents due 4 to 6 weeks from today |
| 2 | Choose **By post** | Same dates, plus a note that post takes longer |
| 3 | Enter a date more than 6 weeks ago | A warning to contact DVLA if the documents haven't arrived |
| 4 | Open **Already have your V778?** and enter an expiry date | The renewal date becomes 28 days before that expiry, with no "estimated" note |
| 5 | Enter a V778 expiry date before the application date | An error message |
| 6 | Press **Add reminders to my calendar** | A file downloads; opening it adds three all-day reminders |
| 7 | Press **Add to Google Calendar** | Google Calendar opens with a reminder on the earliest booking date |
| 8 | Use only the keyboard (Tab, Space, Enter) | Every control can be reached and used, with a visible focus outline |

Please note anything confusing in the wording, as well as anything broken.

## The rules it uses

All from GOV.UK's [private number plates guide](https://www.gov.uk/personalised-vehicle-registration-numbers), checked on 17 December 2026:

- the new log book (V5C) can take 4 to 6 weeks to arrive
- you must have the V778 and new log book before you scrap or sell the car, or you lose the right to the number
- the V778 gives the right to the number for 10 years
- you can renew up to 28 days before expiry, and renewing is free

GOV.UK gives no timescale for postal applications, so the planner uses the same dates and tells postal applicants to expect longer. The rules sit in the `RULES` object at the top of the script.

## Adding it to the article

Copy three parts of `index.html` into the page: the `<style>` block, the `<section class="ppp">` element, and the `<script>` block. The `body` rule at the top of the styles is for this test page only and can be left out.

- **Quote link:** change `data-quote-url` on the `<section>` to the quote page's address.
- **Brand colours:** change the `--ppp-` variables at the top of the styles.
- Everything is scoped to `.ppp` and `#ppp-` ids, so it won't clash with the site's styles.

## Running the tests

With Node.js installed, run:

```
npm test
```

The 12 tests cover the date maths (including leap years and clock changes), input checks, the calendar file and the Google Calendar link.
