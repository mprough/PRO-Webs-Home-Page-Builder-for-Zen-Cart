# PRO-Webs Home Page Builder for Zen Cart

Free GPL v2 plugin by PRO-Webs, Inc. Development build v1.0.0 for staging.

## Install

1. Back up the files and database. Use a development copy of Zen Cart 2.1.0, 2.1.1, 2.2.1, 2.2.2 or 2.2.3.
2. Upload the zc_plugins folder inside files to the store root. No admin rename, core edits or template overwrites.
3. Install PRO-Webs Home Page Builder with Admin > Modules > Plugin Manager. Grant trusted admin profiles access to Tools > Home Page Builder if needed.
4. Open Tools > Home Page Builder. Select the store language by switching the admin language before opening the editor. Each language starts blank. Editor labels are English.

## Design and publish

Drag a tile to the canvas or click to append. Select a section to edit it, drag to reorder or use the arrow buttons. The right panel has Content and Style tabs. Text is plain text. Columns supports one to six columns. Drag a content block into a column or click its drop area and choose a tile. Select Edit column row to change the count. Reducing the count moves extra contents into the last remaining column. Select the Columns row or click Edit column row inside a child block. Under Content choose Column widths for a preset or edit individual whole percentages. The last other column balances first, then earlier columns if needed. Gaps are deducted before calculating widths. Custom widths use one row above 540 pixels of available space and stack at 540 pixels or less. Changing the count resets the widths to equal. Use Preview to check that products and buttons fit. Rows cannot be nested. Old two-column text layouts are converted when edited. Add a slider, use Add slide for more images and drag slides into order. Link to a category, a store-relative path or an HTTP(S) URL. Use JPG, PNG or WebP up to 5 MB and 32 megapixels. Server limits also apply. Uploads save immediately under images/pw_home even before publishing. That directory needs write access and should serve static images only.

Featured, Specials and New Products use active products already available, newest first. Categories shows active top-level categories. Check custom catalog restrictions before use. Storefront prices use Zen Cart price display. The admin preview omits prices and disables navigation. Device controls constrain the canvas to the available space. Preview hides the editor panels. Actual theme styles and sideboxes can affect the storefront.

Save Draft keeps the live page unchanged. Publish replaces the default homepage center content for the current language, including the original greeting, define page and centerboxes. Test with the active template. The header, sideboxes, footer, categories and product pages stay in place. An empty product grid is omitted. If nothing renders, Zen Cart uses its usual homepage. Up to 60 blocks, 20 slides per slider and 120 KB of layout text.

Load a prior draft or the published layout from Revision history. Publish to make a restored draft live. The last eight saved drafts are retained. Use original homepage restores the normal center content and saves the editor as a draft. Reload after a conflicting edit. Save before closing.

## Removal

Use original homepage for each language first if you want the site to remain unpublished on reinstall. Uninstall through Plugin Manager, then remove only this plugin directory. The prefixed pw_home_pages table and uploaded images are retained deliberately. Reinstalling can reactivate retained published layouts. Back up and review those assets before any manual cleanup.

## Changes

v1.0.0 introduces the visual builder, ten blocks, slide sorting, device previews, drafts, publication and revision recovery. No Zen Cart Library ID assigned.

## Validation

Component tests used Zen Cart loaders and observer dispatch with test doubles for DB and menu registration, plus MariaDB 10.11 offline SQL checks against the five target schemas. PHP 8.3, 8.4 and 8.6 were checked. Chrome exercised the editor with simulated catalog and session data. Full installation, image upload, admin profiles, custom pricing, multilingual operation, and real Bootstrap and Responsive Classic storefronts still need staging verification. Other PHP versions remain unverified.

[GitHub](https://github.com/mprough/PRO-Webs-Home-Page-Builder-for-Zen-Cart) | [PRO-Webs Help Desk](https://pro-webs.net/zen-cart-support-helpdesk.php)
