<?php
if (!defined('IS_ADMIN_FLAG') || !IS_ADMIN_FLAG) exit;

class zcObserverPwHomeAdmin extends base
{
    public function __construct()
    {
        // The active language and admin page helpers are now available.
        if (!defined('BOX_TOOLS_PW_HOME')) {
            define('BOX_TOOLS_PW_HOME', 'Home Page Builder');
        }
        if (zen_page_key_exists('pwHomeBuilder')) {
            return;
        }

        // Only repair an installed builder. Existing page and profile rows stay intact.
        global $db;
        $table = zen_db_input(DB_PREFIX . 'pw_home_pages');
        if (!$db->Execute("SHOW TABLES LIKE '$table'")->EOF) {
            require dirname(__DIR__, 4) . '/menu.php';
        }
    }
}
