# PRO-Webs Home Page Builder for Zen Cart

Free GPL v2 plugin by PRO-Webs, Inc. Development build v1.0.1 for staging.

## Install

1. Back up the files and database. Use a development copy of Zen Cart 2.1.0, 2.1.1, 2.2.1, 2.2.2 or 2.2.3.
2. Upload the zc_plugins folder inside files to the store root. No admin rename, core edits or template overwrites.
3. Install PRO-Webs Home Page Builder with Admin > Modules > Plugin Manager. Grant trusted admin profiles access to Tools > Home Page Builder if needed.
4. Open Tools > Home Page Builder. Select the store language by switching the admin language before opening the editor. Each language starts blank. Editor labels are English.

## Upgrade from v1.0.0

Back up the site and database and save any open drafts. Upload files/zc_plugins to the store root alongside the existing plugin version. Keep v1.0.0 in place. In Modules > Plugin Manager, choose Upgrade to v1.0.1 and confirm. Do not uninstall. Reload open builder tabs before editing. Check the published page and revision history for each language.

## Design and publish

Drag a tile to the canvas or click to append. Select a section to edit it, drag to reorder or use the arrow buttons. The right panel has Content and Style tabs. Text is plain text. Columns supports one to six columns. Drag a content block into a column or click its drop area and choose a tile. Select Edit column row to change the count. Reducing the count moves extra contents into the last remaining column. Select the Columns row or click Edit column row inside a child block. Under Content choose Column widths for a preset or edit individual whole percentages. The last other column balances first, then earlier columns if needed. Gaps are deducted before calculating widths. Custom widths use one row above 540 pixels of available space and stack at 540 pixels or less. Changing the count resets the widths to equal. Use Preview to check that products and buttons fit. Rows cannot be nested. Old two-column text layouts are converted when edited. Add a slider, use Add slide for more images and drag slides into order. Link to a category, a store-relative path or an HTTP(S) URL. Use JPG, PNG or WebP up to 5 MB and 32 megapixels. Server limits also apply. Uploads save immediately under images/pw_home even before publishing. That directory needs write access and should serve static images only.

Featured, Specials and New Products use active products already available, newest first. Categories shows active top-level categories. Check custom catalog restrictions before use. Storefront prices use Zen Cart price display. The admin preview omits prices and disables navigation. Device controls constrain the canvas to the available space. Preview hides the editor panels. Actual theme styles and sideboxes can affect the storefront.

Save Draft keeps the live page unchanged. Publish replaces the default homepage center content for the current language, including the original greeting, define page and centerboxes. Test with the active template. The header, sideboxes, footer, categories and product pages stay in place. An empty product grid is omitted. If nothing renders, Zen Cart uses its usual homepage. Up to 60 blocks, 20 slides per slider and 120 KB of layout text.

Load a prior draft or the published layout from Revision history. Publish to make a restored draft live. The last eight saved drafts are retained. Use original homepage restores the normal center content and saves the editor as a draft. Reload after a conflicting edit. Save before closing.

## Removal

Use original homepage for each language first if you want the site to remain unpublished on reinstall. Uninstall through Plugin Manager, then remove only this plugin directory. The prefixed pw_home_pages table and uploaded images are retained deliberately. Reinstalling can reactivate retained published layouts. Back up and review those assets before any manual cleanup.

## Changes

v1.0.1 adds a data-preserving upgrade, checks uploads and layout submissions, rejects invalid revision numbers, prevents stale language tabs from silently switching the session, keeps empty buttons editable, and locks editing during image uploads. It also respects login-only catalog access when rendering grids.

v1.0.0 introduces the visual builder, ten blocks, slide sorting, device previews, drafts, publication and revision recovery. No Zen Cart Library ID assigned.

## Validation

Local PHP 8.6.0 and MariaDB 10.11 tests covered Zen Cart 2.1.0, 2.1.1, 2.2.1, 2.2.2 and 2.2.3. The 2.1.1 fixture used the 2.1.0 base with 2.1.1 application changes, retaining the older bundled plugins. Each store upgraded through Plugin Manager with saved content. Tests covered Responsive Classic and ZCA Bootstrap (3.8.0 on 2.1.1 and 2.2.2, 3.8.1 on the others), draft and live pages, image uploads, restricted profiles, stale saves, category fallback, two language IDs using copied English language files, and uninstall/reinstall. A separate clean v1.0.1 installation passed on 2.2.3. No Zen Cart debug logs appeared there. Older versions logged PHP 8.6 core warnings and deprecations including session handling.

PHP 8.0 through 8.6 component checks covered rendering, styles, legacy content and column validation. PHP 8.0, 8.1, 8.2 and 8.5 used WebAssembly. Browser tests included 4,032 column measurements and 100 Bootstrap template checks. Test your own theme, translation pack and third-party pricing rules on staging.

[GitHub](https://github.com/mprough/PRO-Webs-Home-Page-Builder-for-Zen-Cart) | [PRO-Webs Help Desk](https://pro-webs.net/zen-cart-support-helpdesk.php)
