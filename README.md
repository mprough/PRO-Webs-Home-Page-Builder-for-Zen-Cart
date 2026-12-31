# PRO-Webs Home Page Builder for Zen Cart

Version 1.0.3 by [PRO-Webs, Inc.](https://pro-webs.net/)

Build your Zen Cart homepage with a visual drag-and-drop editor. Arrange text, images, sliders, buttons and catalog blocks, then preview the layout before publishing.

[Watch the Home Page Builder demo on YouTube (1:06)](https://youtu.be/VE61Cs0LEEY) | [Zen Cart Plugins Library](https://www.zen-cart.com/plugins/pro-webs-home-page-builder-for-zen-cart) | [Zen Cart support thread](https://www.zen-cart.com/threads/207603) | [GitHub repository](https://github.com/mprough/PRO-Webs-Home-Page-Builder-for-Zen-Cart)

## Install

1. Back up the files and database. Test first on a development copy of Zen Cart 2.1.0, 2.1.1, 2.2.1, 2.2.2 or 2.2.3.
2. Upload the zc_plugins folder inside files to the store root. No admin rename, core edits or template overwrites.
3. Install PRO-Webs Home Page Builder with Admin > Modules > Plugin Manager. Grant trusted admin profiles access to Tools > Home Page Builder if needed.
4. Open Tools > Home Page Builder. Select the store language by switching the admin language before opening the editor. Each language starts blank. Editor labels are English.

## Upgrade from v1.0.0, v1.0.1 or v1.0.2

Back up the site and database and save any open drafts. Upload files/zc_plugins to the store root alongside the existing plugin version. Keep the installed version in place. In Modules > Plugin Manager, choose Upgrade to v1.0.3 and confirm. Do not uninstall. Reload open builder tabs before editing. Check the published page and revision history for each language.

Version 1.0.3 keeps valid image links even when alternative text is missing. Add descriptive alternative text in each language. Check banners, buttons and New Products after upgrading. Buttons with missing or invalid destinations disappear. New Products follows the store's date range and upcoming product settings. An empty block disappears along with its heading. Check image links and alternative text before going live.

## Design and publish

Drag a tile to the canvas or click to append. Select a section to edit it, drag to reorder or use the arrow buttons. The right panel has Content and Style tabs. Text is plain text. Columns supports one to six columns. Drag a content block into a column or click its drop area and choose a tile. Select Edit column row to change the count. Reducing the count moves extra contents into the last remaining column. Select the Columns row or click Edit column row inside a child block. Under Content choose Column widths for a preset or edit individual whole percentages. The last other column balances first, then earlier columns if needed. Gaps are deducted before calculating widths. Custom widths use one row above 540 pixels of available space and stack at 540 pixels or less. Changing the count resets the widths to equal. Use Preview to check that products and buttons fit. Rows cannot be nested. Old two-column text layouts are converted when edited. Add a slider, use Add slide for more images and drag slides into order. Link to a category, a store-relative path or an HTTP(S) URL. Use JPG, PNG or WebP up to 5 MB and 32 megapixels. Server limits also apply. Uploads save immediately under images/pw_home even before publishing. That directory needs write access and should serve static images only.

Featured, Specials and New Products each draw a random sample of distinct products on each storefront page load. Blocks can overlap. The editor keeps the same sample while you edit, provided the catalog and product grid order stay the same. Reload the editor for another sample. Grid image requests use a 1200 px reference width divided by the column count, with the store's small image width as a minimum. Items sets the maximum per block. Featured and Specials use active promotions on available products. New Products follows Zen Cart's new product date range and upcoming product settings. A random draw can repeat products from a previous page load. Categories shows active top-level categories. Check custom catalog restrictions before use. Storefront prices use Zen Cart price display. The admin preview omits prices and disables navigation. Device controls constrain the canvas to the available space. Preview hides the editor panels. Actual theme styles and sideboxes can affect the storefront.

Save Draft keeps the live page unchanged. Publish replaces the default homepage center content for the current language, including the original greeting, define page and centerboxes. Test with the active template. The header, sideboxes, footer, categories and product pages stay in place. An empty product grid is omitted. If nothing renders, Zen Cart uses its usual homepage. Up to 60 blocks, 20 slides per slider and 120 KB of layout text.

Load a prior draft or the published layout from Revision history. Publish to make a restored draft live. The last eight saved drafts are retained. Use original homepage restores the normal center content and saves the editor as a draft. Reload after a conflicting edit. Save before closing.

## Button colors

Select a Button or Slider and open Style. Set button background and text colors separately from the block colors. Hover colors also apply to keyboard focus. Each slider shares its four button colors across all slides. Existing link hover colors remain the fallback until you set button hover colors.

## Headings, links and slides

Use the page heading (H1) checkbox on one visible text or catalog heading per language. Check the result with your theme. Slider headings remain H2. A grid with no items also hides its heading. Before publishing, the editor warns about multiple selected headings, missing button links and missing alternative text for linked images. Unlinked buttons are omitted. Check existing layouts for these conditions after upgrading.

Translate the four slider labels in catalog/includes/languages/english/extra_definitions/lang.pw_home.php by copying the file to the corresponding language directory within the plugin version and translating the values. Keep a backup of translations for future upgrades.

Allow same-origin scripts and styles under zc_plugins. The layout uses home.css and slides.js, including for dynamic widths, spacing and colors. The editor also loads admin/editor.css and admin/editor.js. The storefront emits layout CSS before the blocks. JavaScript handles slide controls and reapplies the layout when embedded CSS is blocked. Such stores may still see movement during loading. Preview refresh waits 800 ms after typing. Zen Cart still logs admin requests.

If an earlier draft is unreadable, the editor opens the valid published layout or a usable history entry when available. Review the result before saving. An empty history cannot restore overwritten content.

## Removal

Use original homepage for each language first if you want the site to remain unpublished on reinstall. Uninstall through Plugin Manager, then remove only this plugin directory. The prefixed pw_home_pages table and uploaded images are retained deliberately. Reinstalling can reactivate retained published layouts. Back up and review those assets before any manual cleanup.

For permanent removal only, after uninstalling and verifying a backup, replace the table name below with the actual prefixed name (for example, shop_pw_home_pages when DB_PREFIX is shop_). This permanently deletes all languages, drafts, published layouts and history.

```sql
DROP TABLE IF EXISTS pw_home_pages;
```

Remove images/pw_home/ only after checking that no pages still use the files. Unused uploads are never automatically deleted. Check references in current pages, drafts and history before removing individual files.

## Changes

### v1.0.3

- Apply homepage styles before the blocks appear to reduce layout movement.
- Keep linked images clickable and warn about missing alternative text before publishing.
- Preserve measurements such as `<5m` in catalog names, image titles and alternative text.
- Size grid image requests by column count and limit numeric inputs to supported ranges.
- Give each product grid its own random selection and keep previews stable during style edits.
- Identify the slide with a missing button destination and explain that only the button is hidden.

v1.0.2 randomizes Featured, Specials and New Products. It corrects catalog names and the Catalog shortcut. It validates numeric input and checks JSON encoding before writing. It preserves emoji with older database connections, protects column edits during redraw, reduces preview requests, adds heading and link controls, uses native storefront grid images, improves slider navigation and moves styles and scripts to external files.

v1.0.1 adds a data-preserving upgrade, checks uploads and layout submissions, rejects invalid revision numbers, prevents stale language tabs from silently switching the session, keeps empty buttons editable, and locks editing during image uploads. It also respects login-only catalog access when rendering grids.

v1.0.0 introduces the visual builder, ten blocks, slide sorting, device previews, drafts, publication and revision recovery.

## Troubleshooting and support

If the editor is missing from Tools, confirm the plugin is enabled in Plugin Manager and check the admin profile permissions. For missing content, check the active language and published layout. If an image upload fails, check PHP upload limits and the image directory permissions.

For support, use the [Zen Cart forum thread](https://www.zen-cart.com/threads/207603). Include the plugin, Zen Cart and PHP versions and steps to reproduce the issue. Remove credentials and private store data from any screenshots.

## License

Free software distributed under the GNU General Public License version 2, without warranty. See LICENSE. Installation, configuration and customization services are not included.
