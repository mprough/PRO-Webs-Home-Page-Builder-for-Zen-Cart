<?php
if (!defined('IS_ADMIN_FLAG') || !IS_ADMIN_FLAG) exit;

// Admin bootstrap loads plugin functions before admin_access.php.
// Profile checks need the filename before the admin observers run.
if (!defined('FILENAME_PW_HOME')) {
    define('FILENAME_PW_HOME', 'pw_home');
}
