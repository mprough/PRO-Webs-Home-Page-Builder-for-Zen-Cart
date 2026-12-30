<?php
if (!defined('IS_ADMIN_FLAG') || !IS_ADMIN_FLAG) exit;
class ScriptedInstaller extends \Zencart\PluginSupport\ScriptedInstaller
{
    protected function executeInstall(): bool
    {
        if (!$this->executeInstallerSql("CREATE TABLE IF NOT EXISTS ".DB_PREFIX."pw_home_pages (
            lang INT UNSIGNED PRIMARY KEY, rev INT UNSIGNED NOT NULL DEFAULT 0,
            draft MEDIUMTEXT NOT NULL, live MEDIUMTEXT NOT NULL, history MEDIUMTEXT NOT NULL
        ) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci")) return false;
        require __DIR__.'/../menu.php';
        return zen_page_key_exists('pwHomeBuilder');
    }

    protected function executeUpgrade($oldVersion): bool
    {
        // Idempotent creation and missing-menu repair preserve existing rows and grants.
        return $this->executeInstall();
    }

    protected function executeUninstall(): bool
    {
        // Retain merchant layouts when uninstalling or reinstalling.
        foreach ([TABLE_ADMIN_PAGES_TO_PROFILES,TABLE_ADMIN_PAGES] as $table) {
            if (!$this->executeInstallerSql("DELETE FROM $table WHERE page_key='pwHomeBuilder'")) return false;
        }
        return true;
    }
}
