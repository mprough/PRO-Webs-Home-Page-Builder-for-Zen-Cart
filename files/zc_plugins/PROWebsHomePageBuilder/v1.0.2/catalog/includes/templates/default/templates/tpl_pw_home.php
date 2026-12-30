<?php
if (!defined('IS_ADMIN_FLAG') || IS_ADMIN_FLAG) exit;
?>
<div id="indexDefault" class="centerColumn">
<link rel="stylesheet" href="<?= PwHome::assets() ?>home.css?buttons=1">
<?= $GLOBALS['pwHomeContent'] ?>
<script src="<?= PwHome::assets() ?>slides.js" defer></script>
</div>
