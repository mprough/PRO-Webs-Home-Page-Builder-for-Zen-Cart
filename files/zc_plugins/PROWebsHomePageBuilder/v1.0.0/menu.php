<?php
if (!defined('IS_ADMIN_FLAG') || !IS_ADMIN_FLAG) exit;
defined('BOX_TOOLS_PW_HOME') || define('BOX_TOOLS_PW_HOME','Home Page Builder');
defined('FILENAME_PW_HOME') || define('FILENAME_PW_HOME','pw_home');
if (!zen_page_key_exists('pwHomeBuilder')) {
    zen_register_admin_page('pwHomeBuilder','BOX_TOOLS_PW_HOME','FILENAME_PW_HOME','','tools','Y',73);
}
