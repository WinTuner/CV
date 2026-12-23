# Open Graph images

Social preview images, 1200×630 PNG, drawn in the site's 8-bit style with the
helpers in `scripts/pixel-art.mjs`. The files are not in git: they are
uploaded to Cloudinary, and `absoluteImg()` in `lib/images.ts` builds their
URLs. Without Cloudinary configured, the site looks for them in `public/`.

| Image | Used by |
| --- | --- |
| `public/og-image.png` | Home, `/introduction`, and any page without its own |
| `public/og-image-projects.png` | `/projects`, `/case-study/muanjai` |
| `public/og-image-blog.png` | `/blog` |
| `public/og-images/<slug>.png` | The blog post with that slug, including its JSON-LD |

## Adding one for a new post

1. Add the slug and title to `posts` in `scripts/generate-og-images.mjs`.
2. Generate the images. This redraws all of them into `public/`; add a folder
   name to write a preview there instead:

   ```bash
   node scripts/generate-og-images.mjs
   ```

3. Upload the new one. This needs the `CLOUDINARY_*` variables in `.env.local`.
   Without a file name it uploads every photo in `public/`:

   ```bash
   npm run upload:images -- og-images/<slug>.png
   ```

Posts written in Notion need an image named after their slug too, otherwise
their preview image is missing.

Check the result with the
[Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/) or the
[LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/).
