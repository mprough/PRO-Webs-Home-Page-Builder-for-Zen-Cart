<?php
if (!defined('IS_ADMIN_FLAG') || !IS_ADMIN_FLAG) exit;
if (function_exists('zen_page_key_exists') && function_exists('zen_register_admin_page')
    && !$GLOBALS['db']->Execute("SHOW TABLES LIKE '".zen_db_input(DB_PREFIX."pw_home_pages")."'")->EOF) {
    require dirname(__DIR__,4).'/menu.php';
}
