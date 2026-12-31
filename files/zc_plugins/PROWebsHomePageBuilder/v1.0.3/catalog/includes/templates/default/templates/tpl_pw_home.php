<?php
if (!defined('IS_ADMIN_FLAG') || IS_ADMIN_FLAG) exit;
?>
<div id="indexDefault" class="centerColumn">
<link rel="stylesheet" href="<?= PwHome::assets() ?>home.css?buttons=1">
<?php
// Emit distinct rules before painting. slides.js covers stores blocking embedded CSS.
preg_match_all('/ data-pwh-style="([^"]+)"/',$GLOBALS['pwHomeContent'],$pwRules);
?>
<style>
<?php foreach (array_unique($pwRules[1]) as $pwRule) {
    if (preg_match('/^[a-zA-Z0-9:;#.,%() -]+$/D',$pwRule)) {
        echo '#indexDefault [data-pwh-style="',$pwRule,'"]{',$pwRule,"}\n";
    }
} ?>
</style>
<?= $GLOBALS['pwHomeContent'] ?>
<script src="<?= PwHome::assets() ?>slides.js" defer></script>
</div>
