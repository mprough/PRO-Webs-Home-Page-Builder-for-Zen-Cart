<?php
if (!defined('IS_ADMIN_FLAG') || IS_ADMIN_FLAG) exit;
class zcObserverPwHome extends base
{
    public function __construct()
    {
        $this->attach($this,['NOTIFY_HEADER_INDEX_MAIN_TEMPLATE_VARS_PAGE_BODY']);
    }
    protected function updateNotifyHeaderIndexMainTemplateVarsPageBody(&$caller,$event,$params,&$body)
    {
        global $db, $current_category_id;
        if ($body !== 'tpl_index_default.php' || $current_category_id ||
            array_intersect(['manufacturers_id','music_genre_id','record_company_id'],array_keys($_GET))) return;
        $row=$db->Execute('SELECT live FROM '.DB_PREFIX.'pw_home_pages WHERE lang='.(int)$GLOBALS["_SESSION"]['languages_id']);
        $blocks=json_decode($row->fields['live'] ?? '[]',true);
        if (!$blocks || !is_array($blocks)) return;
        require_once dirname(__DIR__,4).'/Home.php';
        $html=PwHome::render($blocks);
        if (trim($html)!=='') {
            $GLOBALS['pwHomeContent']=$html;
            $body='tpl_pw_home.php';
        }
    }
}
