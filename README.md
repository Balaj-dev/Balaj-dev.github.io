# BALAJ — The world I have yet to build

A static portfolio for Balaj Mubeen. All scripts, artwork, fonts and certificates are included. No build step or package install is required.

## Publish on GitHub Pages

1. Extract the ZIP. Put index.html, .nojekyll, css/, js/ and assets/ directly in the publishing root of Balaj-dev.github.io. Keep the existing CNAME file if you use a custom domain.
2. Commit the files and push to your Pages branch. For branch-based publishing, use the repository's Settings → Pages → Deploy from a branch and select that branch and / (root).
3. Once GitHub finishes deployment, open https://balaj-dev.github.io/ and test the intro, terminal and project gallery.

## Local preview

From the folder containing index.html, run the following command with Python 3 installed.

~~~sh
python3 -m http.server 8000 --bind 127.0.0.1
~~~

Open http://127.0.0.1:8000/ in a browser. Opening the HTML directly from disk may block JavaScript modules.

## Editing

- index.html contains the portfolio content, navigation, project gallery and dialogs.
- css/style.css controls typography, layout, breakpoints and animation.
- js/night.js positions the landscape and character and drives the scroll camera. The mosque target is 0.35 of the viewport width.
- js/notebook.js contains the 3D laptop, keyboard, screen projection and hand layering.
- js/main.js runs the portfolio shell, gallery, credentials, portrait effect and demos. Keep the shell summaries in sync with project descriptions.
- assets/images/ contains the artwork and the eight original RizqLink screens under rizqlink/.
- assets/certificates/ contains certificate images. These are publicly accessible when the site is live.
- assets/fonts/, assets/vendor/ and assets/licenses/ contain web fonts, Three.js and license notices.

## Cliff radio

The included MP3 is assets/audio/loser.mp3. The radio plays or pauses it on click. Stop song resets the position to zero. Playback starts only after a user gesture. See js/radio.js for the controls and index.html for the audio source.

Before publishing, confirm you have permission to distribute the recording. Audio files in a public Pages deployment can be downloaded by visitors.

## Interactive portrait

The About portrait uses js/avatar.js and the Traveller PNG and two suit reference JPEGs in assets/images. The soft reveal follows the pointer at a fixed radius anywhere on the portrait. The mouse reveals Iron Man on the first entry and Spider-Man on the next. On touch screens the visible portrait cycles every 1.5 seconds from Balaj to Spider-Man to Iron Man. Tap to pause or resume. With reduced motion or site motion paused, tap to advance manually.
