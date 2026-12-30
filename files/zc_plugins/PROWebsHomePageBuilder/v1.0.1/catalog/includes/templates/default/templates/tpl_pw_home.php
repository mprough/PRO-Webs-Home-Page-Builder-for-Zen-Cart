<?php
if (!defined('IS_ADMIN_FLAG') || IS_ADMIN_FLAG) exit;
?>
<div id="indexDefault" class="centerColumn">
<style><?= file_get_contents(dirname(__DIR__,5).'/home.css') ?></style>
<?= $GLOBALS['pwHomeContent'] ?>
<script><?= file_get_contents(dirname(__DIR__,5).'/slides.js') ?>pwHomeSlides();</script>
</div>
