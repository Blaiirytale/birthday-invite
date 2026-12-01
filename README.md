# Birthday invite

A bilingual paper-poster invitation for a birthday party. It runs as static HTML, CSS, and vanilla JavaScript. With `sheetEndpoint` blank, RSVP and wishes work in demo mode and save in the current browser.

## 1. Add the photos

The filenames are case-sensitive. Add the opening and link-preview photos when setting up a customer’s invitation.

| File | What to add |
| --- | --- |
| `images/baby.jpg` | A baby or childhood photo. The site crops it to the poster and brightens it in natural color. Set `babyPhotoStyle` to `"halftone"` in `config.js` for a blue halftone. Leave space above the head for the tiara. |
| `images/tiara.png` | A front-facing tiara cutout with a transparent background. Set `tiaraPhoto` to an empty string in `config.js` to use the illustrated crown. |
| `images/gift-box.png` and `images/gift-lid.png` | Transparent cutouts of an open gift box and its lid for the finale. Set the paths in `endingGift` and adjust `frontEdge` to trace the open box’s front rim if you change its shape. |
| `images/head.png` | An empty legacy slot kept for compatibility. The lookbook uses full-body cutouts. |
| `images/og.jpg` | A share-preview JPEG. A 1200 × 630 image is a practical starting size. |

The opening photo slot shows its filename until a valid image is added. The share-preview slot is used by link previews.

## 2. Replace the lookbook photos

The demo images are AI-generated. Replace them with the customer's real photos.

| Look | Full-body cutout | Optional clothing and accessory cutouts |
| --- | --- | --- |
| 1 | `images/looks/look1.png` | `images/looks/look1-item1.png`, `images/looks/look1-item2.png`, `images/looks/look1-item3.png` |
| 2 | `images/looks/look2.png` | `images/looks/look2-item1.png`, `images/looks/look2-item2.png`, `images/looks/look2-item3.png` |
| 3 | `images/looks/look3.png` | `images/looks/look3-item1.png`, `images/looks/look3-item2.png`, `images/looks/look3-item3.png` |

Photograph the person standing straight-on, from the same distance for all three looks. Frame from head to shoes and use an even background so the cutouts are easy to make. On an iPhone, open the photo in **Photos**, press and hold the person or item, and choose **Copy Subject** (also called lifting the subject). Paste it into a note and save or export it as a transparent PNG. You can also use remove.bg and download the transparent PNG. Trim excess transparent space around each subject. [Apple’s guide to lifting a subject](https://support.apple.com/en-ie/guide/iphone/iphfe4809658/ios)

Replace the demo files under the same names and update each look’s title, time, note, and optional bilingual `itemNames` in `config.js`. Remove an unused path from `items` or leave it blank to omit that piece. Missing outfit photos show a dashed placeholder with the filename. The ending mirrors the selected look.

## 3. Edit the invitation

Edit `config.js` and fill in both `en` and `zh` for each customer-facing text field you change. Set the name, age, headlines, party details, real map link, ISO start time with offset, IANA time zone, event duration, RSVP deadline and guest maximum. The guest count includes the person replying. Keep `rsvpMaxGuests` between 1 and 100. The sample RSVP deadline is editable copy and must be set for your actual event. To add music, supply a URL or relative path to an MP3 in `music`. Playback starts only when a guest taps the music button.

For social previews, also mirror `socialTitle` and `ogPhoto` into the two `og:` tags in `index.html`. Many link crawlers read the static HTML without running JavaScript. Set `og:image` to the absolute published URL of `images/og.jpg` for those crawlers.

## 4. Preview locally or connect shared submissions

Leave `sheetEndpoint` empty for demos. Open the site through the local server in step 5 or through a published URL. Demo wishes appear on the invitation and on `wishes.html` in the same browser at that address. Demo RSVPs are saved in that browser too. The preview data stays in browser storage when you switch to a Sheet.

For live customer invitations where guests need to see each other's wishes and the host needs to collect RSVPs, connect a Google Sheet.

1. Create a Google Sheet for this party and open **Extensions → Apps Script**.
2. Paste the contents of `google-apps-script/party.gs` into the editor. Save, select `setupParty`, click **Run**, and authorize it. This creates the **RSVP** and **Wishes** tabs and connects the script to this Sheet.
3. Choose **Deploy → New deployment → Web app**. Set **Execute as** to **Me**, and **Who has access** to **Anyone**. Deploy and copy the URL ending in `/exec`.
4. Paste that URL into `sheetEndpoint` in `config.js`. Keep the Sheet itself private. The web app exposes public wishes and accepts guest submissions. RSVP rows stay in the host's Sheet.
5. Open the published site in a logged-out browser tab. Submit a test RSVP and a test wish, confirm both rows in the Sheet, and reload to check that the wish returns. If you change the script later, update the web app deployment to a new version. [Google Apps Script web apps](https://developers.google.com/apps-script/guides/web)

Share `wishes.html` from the published site so guests can read and post wishes directly. The invitation links to the same page. The wall shows the newest wishes first, with **Show older wishes** when there are more than 100. If you already deployed an earlier version of the script, update that deployment with the current `party.gs` to enable older wishes while keeping the same Sheet and URL.

## 5. Preview, commit, and publish

From the project directory, run `python3 -m http.server 8000` and open `http://localhost:8000`. At phone width, try both languages, crown the photo, download the calendar event, switch looks with the arrows, side tabs, and a swipe, and check the forms. Commit your customizations on `main` before publishing.

When you are ready to make the repository public, run the following from the project directory with GitHub CLI authenticated as an account that can create repositories under `Blaiirytale`. The first command creates the repository and pushes the local commit. The second enables GitHub Pages from the root of `main`.

```sh
gh repo create Blaiirytale/birthday-invite --public --source=. --remote=origin --push
gh api --method POST repos/Blaiirytale/birthday-invite/pages -f 'source[branch]=main' -f 'source[path]=/'
```

Check **Settings → Pages** for the published URL. [GitHub Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
