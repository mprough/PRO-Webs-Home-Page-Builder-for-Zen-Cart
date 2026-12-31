<?php
/** Disposable database integration tests using real Zen Cart database and installer classes. */
declare(strict_types=1);
if (PHP_SAPI !== 'cli' || getenv('AS_DB_PORT') !== '33306' || !getenv('GITHUB_ACTIONS')) exit(1);
error_reporting(E_ALL);
set_error_handler(static function ($severity, $message, $file, $line) {
    if (error_reporting() & $severity) throw new ErrorException($message, 0, $severity, $file, $line);
    return false;
});
$core = rtrim((string)getenv('ZEN_CART_ROOT'), '/');
$mode = $argv[1] ?? 'fresh';
if (!is_file($core . '/includes/version.php')) throw new RuntimeException('Set ZEN_CART_ROOT.');
define('IS_ADMIN_FLAG', $mode !== 'store');
define('DB_PREFIX', 'hpb_');
define('DB_DATABASE', 'hpb_qa');
define('DB_PORT', (int)(getenv('AS_DB_PORT') ?: 3306));
define('DB_CHARSET', 'utf8mb4');
define('CHARSET', 'UTF-8');
define('DIR_FS_CATALOG', $core . '/');
define('DIR_FS_ADMIN', $core . '/admin/');
define('PLUGIN_INSTALL_SQL_FAILURE', 'Plugin SQL failure');
require $core . '/includes/version.php';
require $core . '/includes/database_tables.php';
foreach (['traits/Singleton.php', 'traits/NotifierManager.php', 'traits/ObserverManager.php', 'class.base.php', 'EventDto.php', 'db/mysql/query_factory.php'] as $file) require $core . '/includes/classes/' . $file;
require $core . '/includes/functions/database.php';
require $core . '/includes/functions/zen_define_default.php';
if (IS_ADMIN_FLAG) require $core . '/admin/includes/functions/admin_access.php';
foreach (['ScriptedInstallHelpers.php', 'PluginErrorContainer.php', 'ScriptedInstaller.php', 'ScriptedInstallerFactory.php'] as $file) if ($file !== 'ScriptedInstallHelpers.php' || is_file($core . '/includes/classes/PluginSupport/' . $file)) require $core . '/includes/classes/PluginSupport/' . $file;
if (is_file($core . '/includes/classes/DbRepositories/LayoutBoxRepository.php')) require $core . '/includes/classes/DbRepositories/LayoutBoxRepository.php';
function zen_record_admin_activity($message, $severity) {}
function zen_update_modules_cache() {}
$host = getenv('AS_DB_HOST') ?: '127.0.0.1';
$user = getenv('AS_DB_USER') ?: 'root';
$password = getenv('AS_DB_PASSWORD') ?: '';
$connection = new mysqli($host, $user, $password, '', DB_PORT);
if(in_array($mode,["legacy","fresh"],true)) { $connection->query("DROP DATABASE IF EXISTS hpb_qa"); $connection->query("CREATE DATABASE hpb_qa CHARACTER SET utf8mb4"); }
$db = new queryFactory();
$db->connect($host, $user, $password, DB_DATABASE, false, true);
$db->Execute("SET SESSION sql_mode = 'STRICT_ALL_TABLES,NO_ENGINE_SUBSTITUTION'");
function ok($v,$what){if(!$v) throw new RuntimeException($what);}
function val($s){global $db;return array_values($db->Execute($s)->fields)[0]??null;}
$ver=$mode==='legacy'||($argv[2]??'')==='legacy'?'v1.0.2':'v1.0.3';
$plugin=dirname(__DIR__).'/files/zc_plugins/PROWebsHomePageBuilder/'.$ver;
$_SESSION=['languages_id'=>1,'admin_id'=>1,'securityToken'=>'fixture'];
define('DIR_WS_CATALOG','/');
define('DIR_WS_INCLUDES',__DIR__.'/includes/');
if ($mode==='post') {
    define('SHOW_NEW_PRODUCTS_LIMIT',30); define('SHOW_NEW_PRODUCTS_UPCOMING_MASKED','1'); require $core.'/includes/functions/functions_products.php';
    chdir(__DIR__);
    $_SERVER['REQUEST_METHOD']='POST';
    $_POST=json_decode(stream_get_contents(STDIN),true);
    $_SESSION['languages_id']=$_POST['sessionLang']??1;
    require $plugin.'/admin/pw_home.php';
    exit;
}
if ($mode==='store') {
    require $core.'/includes/functions/functions_strings.php';
    require $core.'/includes/functions/html_output.php';
    foreach(['DIR_WS_IMAGES'=>'images/','DIR_WS_TEMPLATES'=>'templates/','IMAGE_REQUIRED'=>'true','PRODUCTS_IMAGE_NO_IMAGE_STATUS'=>'0','PROPORTIONAL_IMAGES_STATUS'=>'1','CONFIG_CALCULATE_IMAGE_SIZE'=>'true','SMALL_IMAGE_WIDTH'=>100,'SMALL_IMAGE_HEIGHT'=>80,'IMAGE_ALT_PREFIX'=>'(image for)','HTTP_SERVER'=>'https://example.test','SEARCH_ENGINE_FRIENDLY_URLS'=>'false','ENABLE_SSL'=>'false','FILENAME_DEFAULT'=>'index'] as $k=>$v) if(!defined($k))define($k,$v);
    function zen_get_info_page($id){return 'product_info';}
    function zen_get_generated_category_path_rev($id){return (string)$id;}
    function zen_get_new_date_range(){return ' AND p.products_status=1';}
    $session_started=false;$template_dir='template_default';$request_type='NONSSL';
    $zco_notifier=new base();
    require $plugin.'/catalog/includes/classes/observers/auto.pw_home.php';
    $obs=new zcObserverPwHome();
    foreach([1,0] as $current_category_id){
        $body='tpl_index_default.php';
        $zco_notifier->notify('NOTIFY_HEADER_INDEX_MAIN_TEMPLATE_VARS_PAGE_BODY',null,$body);
        ok($body===($current_category_id||($argv[2]??'')==='reset'?'tpl_index_default.php':'tpl_pw_home.php'),'homepage routing');
    }
    if($body==='tpl_pw_home.php')require $plugin.'/catalog/includes/templates/default/templates/tpl_pw_home.php';
    exit;
}
if(in_array($mode,['legacy','fresh'],true)){
    $sql=file_get_contents($core.'/zc_install/sql/install/mysql_zencart.sql');
    foreach(['layout_boxes','admin_pages','admin_pages_to_profiles','products','products_description','featured','specials','categories','categories_description'] as $table){
        ok(preg_match('/CREATE TABLE '.$table.' \(.*?;/s',$sql,$m),$table);
        $db->Execute(str_replace('CREATE TABLE '.$table.' ','CREATE TABLE hpb_'.$table.' ',$m[0]));
    }
    $db->Execute("INSERT INTO hpb_admin_pages(page_key) VALUES ('other')");
    $db->Execute("INSERT INTO hpb_admin_pages_to_profiles VALUES (8,'other')");
    for($i=171;$i<188;$i++){
        $name=$i===171?'Sample of <5m Product Type<strong>test</strong>':'Item '.$i;
        $active=$i===187?0:1;
        $db->Execute("INSERT INTO hpb_products(products_id,products_status,products_image,products_date_added) VALUES ($i,$active,'demo.jpg',NOW())");
        $db->Execute("INSERT INTO hpb_products_description(products_id,language_id,products_name,products_description) VALUES ($i,1,'$name','')");
        $db->Execute("INSERT INTO hpb_featured(products_id,status) VALUES ($i,1)");
        $db->Execute("INSERT INTO hpb_specials(products_id,status) VALUES ($i,1)");
    }
}
require $plugin.'/Installer/ScriptedInstaller.php';
$errors=new Zencart\PluginSupport\PluginErrorContainer();
$factory=new Zencart\PluginSupport\ScriptedInstallerFactory($db,$errors);
$installer=$factory->make($plugin);
$installer->setVersionDetails(['pluginKey'=>'PROWebsHomePageBuilder','pluginDir'=>$plugin,'version'=>$ver,'oldVersion'=>$mode==='upgrade'?'v1.0.2':null]);
function rows(){global $db; $a=[];foreach($db->Execute("SELECT * FROM hpb_pw_home_pages ORDER BY lang") as $r)$a[]=$r;return $a;}
if($mode==='legacy'||$mode==='fresh'){
    ok($installer->doInstall(),'install');
    $db->Execute("INSERT INTO hpb_admin_pages_to_profiles VALUES (7,'pwHomeBuilder')");
} else {
    $before=rows();
    ok(count($before)===2,'languages');
    if($mode==='upgrade'){
        ok($installer->doUpgrade('v1.0.2'),'upgrade');
        ok(val("SELECT COUNT(*) FROM hpb_admin_pages_to_profiles WHERE profile_id=7")==1,'grant');
        $db->Execute("DELETE FROM hpb_admin_pages WHERE page_key='pwHomeBuilder'");
        require $plugin.'/admin/includes/classes/observers/auto.pw_home_admin.php';
        new zcObserverPwHomeAdmin();
    } else {
        ok($installer->doUninstall(),'uninstall');
        ok(rows()===$before,'retained layouts');
        foreach(['admin_pages','admin_pages_to_profiles'] as $t)ok(val("SELECT GROUP_CONCAT(page_key) FROM hpb_$t")==='other','menu cleanup');
        ok($installer->doInstall(),'reinstall');
    }
    ok(rows()===$before,'preserve all rows');
}
ok(!$errors->hasErrors(),'installer errors');
ok(val("SELECT COUNT(*) FROM hpb_admin_pages WHERE page_key='pwHomeBuilder' AND menu_key='tools'")==1,'tools menu');
echo "$mode OK\n";
