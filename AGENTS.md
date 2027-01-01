# Kai Chang
- Keep the static site in docs/ with relative links. No build tools or hosted portfolio dependencies. Edit index.html for copy and links, style.css for layout, site.js for gallery and registration behavior.
- Keep classes.js and schedule.js inactive while Google Forms manages dates. Confirm Taipei time, venue, rates, availability and the public Google Form responder URL. Never publish private responses or edit links. Confirm response receipt with the owner before advertising registration.
- Preview docs/index.html at desktop and phone sizes. Test navigation, gallery, video destinations and class availability. Keep preview screenshots outside docs.
- On a publish request, review the diff, commit relevant files, push main to origin and verify GitHub Pages at https://kaichangtv.com/ (main /docs). Handle Git yourself. Give graphical guidance for any required sign-in.
- Preserve docs/CNAME (kaichangtv.com), HTTPS and the www redirect. Leave DNS unchanged unless requested.

Preserve the original kaichangtv.com design and wording. Keep the looping silent banner, centered Georgia type, two video embeds and original gallery order. Keep both tabs in index.html without reloading the form. Update .class-info in index.html and languages.js with confirmed next class details. #classes shows the overview. classes.html redirects to #signup, which embeds the owner’s public Google Form. The form controls available dates. Test the iframe without submitting. The contact form prepares a draft only until a delivery provider is connected.
Portfolio photos zoom in place over a blurred background. Do not restore links, a carousel or a modal viewer.
Keep English Portfolio and Class in bold italic Georgia like Headshot. Update languages.js when editing English copy. Preserve the embedded form across language switches.
Traditional Chinese uses Swei Spring TC subsets. After copy changes run python3 refresh-font.py with fontTools and the local swei-spring-main download. Commit the resulting WOFF files and preserve the license. Never publish the full download.
