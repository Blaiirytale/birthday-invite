# Birthday invite

A bilingual paper-poster invitation for a birthday party. It runs as static HTML, CSS, and vanilla JavaScript. Google Apps Script handles RSVP and wishes when connected.

## 1. Add the photos

Replace the three empty files in `images/` with your own photos. The filenames are case-sensitive.

| File | What to add |
| --- | --- |
| `images/baby.jpg` | A baby or childhood photo. The site crops it to the poster and renders it in royal-blue duotone halftone. Start with a close-up and leave space above the head for the tiara. |
| `images/head.png` | A transparent PNG of the birthday person's head only. Use an image editor, remove.bg, or iPhone Copy Subject, then trim the transparent space around the head. |
| `images/og.jpg` | A share-preview JPEG. A 1200 × 630 image is a practical starting size. |

The baby and head slots show their filenames until valid images are added. The share-preview slot is used by link previews.

## 2. Line up the head

Open the dress-up section. In `config.js`, change `dollHeadPosition.top` to move the head vertically, `left` to move its center horizontally, and `width` to resize it. The percentages refer to the whole doll canvas. The default is `{ top: "2%", left: "50%", width: "34%" }`. Check the ending too. It uses the same positioning and outfit. If you replace the doll artwork, keep each transparent layer on the same 320 × 460 aspect ratio.

## 3. Edit the invitation

Edit `config.js` and fill in both `en` and `zh` for each customer-facing text field you change. Set the name, age, headlines, party details, real map link, ISO start time with offset, IANA time zone, event duration, RSVP deadline and guest maximum. The guest count includes the person replying. Keep `rsvpMaxGuests` between 1 and 100. The sample RSVP deadline is editable copy and must be set for your actual event. To add music, supply a URL or relative path to an MP3 in `music`. Playback starts only when a guest taps the music button.

For social previews, also mirror `socialTitle` and `ogPhoto` into the two `og:` tags in `index.html`. Many link crawlers read the static HTML without running JavaScript. Set `og:image` to the absolute published URL of `images/og.jpg` for those crawlers.

## 4. Connect RSVP and wishes

1. Create a Google Sheet for this party and open **Extensions → Apps Script**.
2. Paste the contents of `google-apps-script/party.gs` into the editor. Save, select `setupParty`, click **Run**, and authorize it. This creates the **RSVP** and **Wishes** tabs and connects the script to this Sheet.
3. Choose **Deploy → New deployment → Web app**. Set **Execute as** to **Me**, and **Who has access** to **Anyone**. Deploy and copy the URL ending in `/exec`.
4. Paste that URL into `sheetEndpoint` in `config.js`. Keep the Sheet itself private. The web app exposes the newest 100 wishes and accepts guest submissions. RSVP rows stay in the host's Sheet.
5. Open the published site in a logged-out browser tab. Submit a test RSVP and a test wish, confirm both rows in the Sheet, and reload to check that the wish returns. If you change the script later, update the web app deployment to a new version. [Google Apps Script web apps](https://developers.google.com/apps-script/guides/web)

## 5. Preview, commit, and publish

From the project directory, run `python3 -m http.server 8000` and open `http://localhost:8000`. At phone width, try both languages, crown the photo, download the calendar event, switch outfits with buttons and a swipe, and check the forms. Commit your customizations on `main` before publishing.

When you are ready to make the repository public, run the following from the project directory with GitHub CLI authenticated as an account that can create repositories under `Blaiirytale`. The first command creates the repository and pushes the local commit. The second enables GitHub Pages from the root of `main`.

```sh
gh repo create Blaiirytale/birthday-invite --public --source=. --remote=origin --push
gh api --method POST repos/Blaiirytale/birthday-invite/pages -f 'source[branch]=main' -f 'source[path]=/'
```

Check **Settings → Pages** for the published URL. [GitHub Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
