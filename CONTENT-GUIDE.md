# Editing the website: a guide for the team

Everything the website says lives in **one file**: `content/site.json`. You edit it on github.com in your browser. When you save ("commit") a change, the site rebuilds itself and the new version is live in about two minutes.

You don't need to install anything or know how to code.

**The safety net:** before publishing, the site checks the file. If something is wrong (a missing comma, a typo in a field name, a word where a number should be), the rebuild stops and **the live site keeps showing the last good version**. Nothing breaks for visitors. You fix the mistake and save again.

---

## How to edit the file

1. Go to the repository on github.com and sign in.
2. Click the `content` folder, then `site.json`.
3. Click the **pencil icon** (Edit this file) at the top right of the file.
4. Make your change. Only change the parts **after** the colons, and keep the quotes, commas and brackets as they are.
5. Scroll to **Commit changes**. Write a short note about what you changed (for example "Update the total to $42,500"), choose **Commit directly to the main branch**, and click **Commit changes**.
6. Click the **Actions** tab to watch the rebuild. A green tick means it's live. A red cross means there's a mistake (see "When the build fails" below).
7. Open the website and refresh. If you don't see the change, wait a minute and refresh again.

### The rules of the file (JSON)

- Text goes in **straight double quotes**: `"River Run Centre"`. Not curly quotes.
- Numbers have **no quotes, no $ sign and no commas**: `42500`, not `"$42,500"`.
- `true` and `false` have no quotes.
- Items in a list are separated by commas, and **there's no comma after the last item**.
- Money is always **whole dollars**: the site adds the $ and the commas.
- Dates are written **YEAR-MONTH-DAY** in quotes: `"2027-01-16"`.
- Times are 24-hour in quotes: `"18:30"` for 6:30 p.m. Use `null` (no quotes) for "not decided yet".
- Don't rename fields (the words before the colons). The site needs them exactly as they are.

### What `needsReview` means

Some items have `"needsReview": true`. It means someone on the team still needs to check the wording. Where it matters, the site holds the item back until you approve it (see "Approve a cause description" below).

---

## Common tasks

### Update the fundraising total

**The quick way (no file editing):**

1. Sign in to GitHub and open the repository (github.com/BigNat19/beyond-borders-believe).
2. Click the **Actions** tab, then **Update money raised** in the list on the left.
3. Click **Run workflow**, type the new total in the box (`30000`, `$30,000` and `30k` all work), and click the green **Run workflow** button.
4. In about 2 minutes the site shows the new amount. The date is set for you.

Only people with write access to the repository can see the button. If the amount is mistyped, the run fails with a red X and the site doesn't change; run it again with the right number.

On a computer with the project, `npm run raised -- 30000` does the same edit locally (then commit and push).

**By hand:** find the `fundraising` section and change `raised` and `updatedAt`:

```json
"fundraising": {
  "raised": 42500,
  "goal": 300000,
  "updatedAt": "2026-12-15"
},
```

The gold pill in the menu, the bar on the home page and the 2027 step of the Past galas page all update together. While `raised` is `0`, they say "Goal $300,000"; once it's more than 0, they say "$42,500 raised".

**After the gala:** set `raised` to the final total, then set `"isComplete": true` inside the `event` section. The home page and Past galas page then show it as the final total.

### Add a sponsor

Find `"sponsors": []` and add one entry per sponsor. `tierId` must be one of `"bronze"`, `"silver"`, `"gold"` or `"spotlight"`. Each `id` must be different: use lowercase letters and dashes.

```json
"sponsors": [
  { "id": "example-bakery", "name": "Example Bakery", "tierId": "gold" },
  { "id": "example-hardware", "name": "Example Hardware", "tierId": "bronze", "url": "https://example.com" }
],
```

The sponsor wall on the Sponsors page appears as soon as there's at least one sponsor.

**With a logo:** upload the logo first (see "Upload a file" below) into `public/sponsors/`, then add `"logo": "/sponsors/example-bakery.png"` to that sponsor.

### Change where sponsor inquiries go

Every "Become a sponsor" button leads to the form at the bottom of the Sponsors page. Inquiries go through **Forminit** (forminit.com) once `formId` is filled in:

```json
"sponsorship": {
  "contactEmail": "beyondbordersales@gmail.com",
  "contactPhone": "519-731-5239",
  "formEmail": "beyondbordersales@gmail.com",
  "formId": "your-forminit-form-id",
```

- **Set up Forminit once:** sign up at forminit.com with the sales email (on the free plan, notification emails go to the account's own address). Create a form, set it to **Public** mode in Form Settings, then in **Workflow** add **Send email notification** and click **Publish**. Copy the **Form ID** into `formId`.
- Every inquiry is saved in the Forminit dashboard and emailed to the sales inbox with the name, business, email, phone, tier of interest and message. Free plan: 100 inquiries a month.
- While `formId` is `""`, the form falls back to FormSubmit, which sends to `formEmail` (its first inquiry asks that inbox to click **Activate Form** once).
- If sending ever fails, the form offers the visitor a link that opens their own email app with the inquiry already written to `contactEmail`.
- `contactPhone` shows beside the form ("Call the director at …") and under the tiers on the home page. Tapping it on a phone starts a call. Set it to `""` to hide it.

### Change the sponsor tiers and perks

Perks are listed once, in `sponsorship.perks`; each tier lists the perk ids it includes, in the order they should show:

```json
"perks": [
  { "id": "tax-receipt", "label": "Tax receipt", "spot": "after-tax" },
  { "id": "main-hall-banner", "label": "Main hall banner", "spot": "hall-banner" }
],
"tiers": [
  { "id": "gold", "name": "Gold", "amount": 5000, "orMore": false, "perks": ["tax-receipt", "main-hall-banner"], "needsReview": false }
]
```

- `label` is the wording on the site. `spot` is where the perk lights up on the venue map: `hall-banner`, `slideshow`, `stage`, `seats`, `showroom-banner`, `program`, `entrance-banner`, `online-social`, `online-featured`, `online-posts`, `online-videos`, `after-plaque` or `after-tax`.
- To add a perk to a tier, add its id to that tier's `perks` list. To add a brand-new perk, add it to `perks` first.
- `"replaces": ["half-program"]` on a perk means it is the bigger version of another one (the full-page program replaces the half-page), so the map draws it larger and it isn't counted twice.

### Mark the sponsor's box on the Main Stage plan

The Sponsors page shows the Main Stage seating with its 12 private boxes. While `boxes` is empty, all 12 are marked in gold. Once the sales team knows which box the box-ticket sponsor gets, list it:

```json
"boxes": ["orchestra-left-a"]
```

Box names are `orchestra` or `balcony`, then `left` or `right` (as drawn on the plan and the venue's seating chart, with the stage at the bottom), then `a`, `b` or `c` (A is nearest the stage). For example `balcony-right-c`. You can list more than one. Only the boxes listed light up, and the caption names them.

### Edit the Our Team page

The Our Team page is on (`"visible": true`). Its top section is a headline, an intro line and the group photo; under it, a card appears for each person you add to `members`. `group` is `"student"` or `"teacher"`, and a headshot is optional.

```json
"team": {
  "visible": true,
  "headline": "The students and teachers putting on the night.",
  "intro": "Beyond Borders Believe is planned and run by this year's Beyond Borders class at Centennial CVI, with the teachers who lead the program.",
  "photo": "/images/team.jpg",
  "photoAlt": "Who is in the group photo, in one sentence.",
  "objectPosition": "50% 45%",
  "needsReview": true,
  "members": [
    { "id": "first-last", "name": "First Last", "role": "Gala co-chair", "group": "student" },
    { "id": "mr-example", "name": "Mr. Example", "role": "Teacher", "group": "teacher", "headshot": "/team/mr-example.jpg" }
  ]
},
```

To swap the group photo, upload the new one to `public/images/` (a big original is best; the build makes the web versions) and point `photo` at it. Set `visible` to `false` to hide the page, its menu link, its footer link and its sitemap entry together. The **Entertainment** page works the same way (`entertainment.visible` and `entertainment.performers`, each with `id`, `name`, `line` and an optional `photo` and `photoAlt`).

### Approve a cause description

A cause shows only its **name and link** until its description is approved. To approve one, read the `description`, fix it if needed, then change `needsReview` to `false`:

```json
{
  "id": "nash-dunlop",
  "name": "Nash Dunlop Community Fund",
  "description": "…the approved wording…",
  "url": "https://guelphcf.ca/nash-dunlop-community-fund/",
  "needsReview": false
}
```

**Please have someone close to the Nash Dunlop Community Fund approve its wording before you do this.**

### Swap the hero photo

1. Upload the new photo into `public/images/` (see "Upload a file" below). A photo straight from a phone is fine: the build makes the web versions for you.
2. In `site.json`, set `hero.image` to the new file's path and write new `alt` text that says who is in the photo:

```json
"hero": {
  "image": "/images/gala-2027.jpg",
  "objectPosition": "50% 40%",
  "crop": { "top": 0, "bottom": 0 },
  "alt": "Beyond Borders students on the River Run Centre stage.",
```

- `crop` trims the photo before it's used, in percent: `"bottom": 30` cuts the bottom 30% (the placeholder uses 8 to trim the painted pavement; the bottom of the hero also fades into navy). Start with `0` and `0` for a new photo.
- `objectPosition` decides which part stays in view when the frame crops the sides or top: the first number is across (0% left, 100% right), the second is down (0% top, 100% bottom).
- The share image (what shows when the link is posted on social media) is remade from the hero automatically.

### Add or remove semester photos (home page carousel)

The "This semester so far" carousel on the home page shows the photos in `gallery`, in order:

```json
"gallery": [
  { "id": "lake-group", "src": "/images/semester/lake-group.jpg", "alt": "A large group of students on a beach beside a lake." }
]
```

- To add one, upload the photo to `public/images/semester/` (see "Upload a file"), then add a line like the one above. `id` is a short name with no spaces, used once. `alt` says what the photo shows, for people who can't see it.
- To reorder, move the lines. To remove one, delete its line (and the photo file, if you like).
- Any size of photo works: the build makes web-sized copies. If the list is empty, the section is hidden.

### Update the Past galas page and its questions

The Past galas page ("One class, one word") lists each earlier gala from `galas.items`, newest first. This year's gala is added at the top automatically from `event` and `fundraising`.

```json
{ "year": 2026, "word": "Evolve", "when": "January 17, 2026", "where": "River Run Centre", "raised": 255000, "approx": false, "causes": ["Kids Wish Fund"], "sources": ["UGDSB"] }
```

- `raised` is whole dollars with no `$` or commas. Use `null` when no total was published; the row then says "Total not published".
- `approx: true` shows "About" in front of the total. Use it when the source said "about".
- `format` (optional) adds a short note, like `"Sold out"` or `"Streamed online during COVID-19"`.
- After this year's gala, add Believe as a new row at the top of `items` with its final total.
- The figures came from last year's site and the news stories it cites, so `galas.needsReview` is `true` until a teacher confirms them. Set it to `false` once they have.
- To hide the page, set `galas.visible` to `false`.

The questions at the bottom come from `faq`. Each one has `q` (the question) and `a` (the answer), and can have a `link` with `href` and `label`. Questions show in the order they're listed.

### Rename the event

Change the four name fields in `event`, and the site updates the title, menu, hero, footer wordmark and share tags everywhere:

```json
"event": {
  "word": "Believe",
  "name": "Beyond Borders Believe",
  "fullTitle": "Beyond Borders Believe Charity Gala 2027",
```

Also update `sponsorship.emailSubject` if it mentions the old name.

### Add the times and what the evening includes

```json
"startTime": "18:00",
"endTime": "22:00",
"programLines": ["Student speeches", "Silent auction", "Live music"],
```

While `startTime` is `null`, the site says "Announced soon".

---

## Upload a file

1. On github.com, open the folder (for example `public/images`).
2. Click **Add file → Upload files**, drag the file in, and commit.
3. Use lowercase file names with dashes and no spaces: `gala-2027.jpg`. Capital letters matter: `Photo.JPG` and `photo.jpg` are different files.

---

## When the build fails

You'll see a **red cross** next to your commit and on the **Actions** tab. The live site hasn't changed.

1. Click the red cross, then **Details**, then the step called **Validate content/site.json**.
2. The message names the field and the problem, for example:

```
content/site.json has a problem, so the site was not rebuilt. The live site still shows the last good version.

  - fundraising.raised: must be a number of whole dollars with no $ sign or commas, like 300000

Fix the field named above in content/site.json and commit again.
```

3. Open `site.json`, fix that field, and commit again. A green tick means you're done.

Common messages:

| Message | What it means | Fix |
|---|---|---|
| `isn't valid JSON` | A comma, quote or bracket is missing or extra | Look just before the position given: a missing comma between two lines, or an extra comma after the last item in a list |
| `"raisd" isn't a field the site knows` | A field name is misspelled | Change it back to the right name (`raised`) |
| `this field is missing` | A field was deleted | Add it back, copying the example in this guide |
| `must be a number…` | Quotes, $ or commas around a number | Write just the digits: `42500` |
| `tierId: "platinum" isn't a tier` | A sponsor points at a tier that doesn't exist | Use `bronze`, `silver`, `gold` or `spotlight` |
| `is used twice` | Two items share an `id` | Make each `id` different |
| `there is no file at public/images/…` | `hero.image` points at a file that isn't there | Check the upload and the spelling (capitals matter) |

If you're stuck, you can always go back: on the file's page click **History**, open the last version that worked, and copy its contents back in.
