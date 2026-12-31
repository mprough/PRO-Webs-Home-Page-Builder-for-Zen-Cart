<?php
if (!defined('IS_ADMIN_FLAG') || !IS_ADMIN_FLAG) exit;
require 'includes/application_top.php';
if (empty($_SESSION['admin_id'])) exit;
require_once dirname(__DIR__).'/Home.php';
$lang=(int)$_SESSION['languages_id'];
$table=DB_PREFIX.'pw_home_pages';
$row=$db->Execute("SELECT * FROM $table WHERE lang=$lang")->fields;
$rev=(int)($row['rev']??0);
$history=json_decode($row['history']??'[]',true);
$history=is_array($history) ? array_values(array_filter($history,static fn($entry)=>
    is_array($entry) && is_string($entry['when']??null) && PwHome::valid($entry['blocks']??null))) : [];
$live=json_decode($row['live']??'[]',true);
if (!PwHome::valid($live)) $live=[];
$draft=json_decode($row['draft']??'[]',true);
if (!PwHome::valid($draft)) $draft=$live ?: ($history[0]['blocks']??[]);
if ($_SERVER['REQUEST_METHOD']==='POST') {
    header('Content-Type: application/json; charset=utf-8');
    function pwReply($data) {
        echo json_encode($data,JSON_INVALID_UTF8_SUBSTITUTE);
        exit;
    }
    if (!is_scalar($_POST['lang']??null) || empty($_SESSION['securityToken']) || ($_POST['securityToken']??null)!==$_SESSION['securityToken']
        || (int)($_POST['lang']??0)!==$lang) pwReply(['error'=>'Session changed. Reload the builder.']);
    $action=$_POST['action']??'';
    if ($action==='upload') {
        $file=$_FILES['photo']??[];
        $tmp=$file['tmp_name']??'';
        if (($file['error']??null)!==UPLOAD_ERR_OK || !is_string($tmp) || !is_uploaded_file($tmp) || filesize($tmp)>5242880) pwReply(['error'=>'Choose an image up to 5 MB.']);
        $info=@getimagesize($tmp);
        $ext=[IMAGETYPE_JPEG=>'jpg',IMAGETYPE_PNG=>'png',IMAGETYPE_WEBP=>'webp'][$info[2]??0]??null;
        if (!$ext || $info[0]<1 || $info[1]<1 || $info[0]*$info[1]>32000000) pwReply(['error'=>'Use JPG, PNG or WebP up to 32 megapixels.']);
        $dir=DIR_FS_CATALOG.'images/pw_home/';
        $name=bin2hex(random_bytes(16)).'.'.$ext;
        if ((!is_dir($dir) && !@mkdir($dir,0755)) || !@move_uploaded_file($tmp,$dir.$name)) pwReply(['error'=>'Check images/pw_home write permissions.']);
        pwReply(['image'=>'images/pw_home/'.$name]);
    }
    $encoded=$_POST['layout']??null;
    if (!is_string($encoded) || strlen($encoded)>160000) pwReply(['error'=>'Layout must be under 120 KB.']);
    $raw=base64_decode($encoded,true);
    if ($raw===false || !str_starts_with(ltrim($raw),'[')) pwReply(['error'=>'Invalid layout.']);
    $blocks=json_decode($raw?:'',true,12);
    if (strlen((string)$raw)>120000 || !PwHome::valid($blocks)) pwReply(['error'=>'Invalid layout. Limit 60 blocks, 20 slides per slider and 120 KB of text.']);
    if ($action==='render') pwReply(['html'=>PwHome::render($blocks)]);
    if (!in_array($action,['draft','publish','reset'],true)) pwReply(['error'=>'Unknown action.']);
    $conflict=['error'=>'Another editor saved changes. Reload before saving.'];
    if (($_POST['rev']??null)!==(string)$rev) pwReply($conflict);
    if ($action==='publish' && !$blocks) pwReply(['error'=>'Add a block first.']);
    if ($rev) {
        array_unshift($history,['when'=>gmdate('Y-m-d H:i').' UTC','blocks'=>$draft]);
        $history=array_slice($history,0,8);
    }
    if ($action==='publish') $live=$blocks;
    if ($action==='reset') $live=[];
    $values=[];
    foreach (['draft'=>$blocks,'live'=>$live,'history'=>$history] as $key=>$value) {
        $json=json_encode($value,JSON_UNESCAPED_SLASHES);
        if ($json===false) pwReply(['error'=>'Unable to encode the layout. Nothing saved.']);
        $values[]=$key."=UNHEX('".bin2hex($json)."')";
    }
    $set=implode(',',$values);
    $db->Execute($rev ? "UPDATE $table SET $set,rev=rev+1 WHERE lang=$lang AND rev=$rev" :
        "INSERT IGNORE INTO $table SET lang=$lang,rev=1,$set");
    if ($db->affectedRows()!==1) pwReply($conflict);
    pwReply(['rev'=>$rev+1,'history'=>$history,'live'=>$live]);
}
$choices=[];
foreach ($db->Execute('SELECT c.categories_id,d.categories_name FROM '.TABLE_CATEGORIES.' c JOIN '.TABLE_CATEGORIES_DESCRIPTION." d ON c.categories_id=d.categories_id WHERE d.language_id=$lang AND c.categories_status=1 ORDER BY d.categories_name") as $category) {
    $choices[]=[(int)$category['categories_id'],PwHome::catalogName((string)$category['categories_name'])];
}
$config=['types'=>PwHome::TYPES,'categories'=>$choices,'lang'=>$lang,'rev'=>$rev,'token'=>$_SESSION['securityToken'],
    'base'=>DIR_WS_CATALOG,'history'=>$history,'live'=>$live,'blocks'=>$draft];
?>
<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Home Page Builder | PRO-Webs</title>
<link rel="stylesheet" href="<?= PwHome::assets() ?>home.css?buttons=1">
<link rel="stylesheet" href="<?= PwHome::assets() ?>admin/editor.css"></head>
<body>
<nav id="bar"><a id="back-admin" href="index.php?cmd=home">&larr; Back to Zen Cart Admin</a>
<a href="<?= zen_href_link(FILENAME_CATEGORY_PRODUCT_LISTING) ?>">Catalog</a>
<span class="grow"></span><a href="https://pro-webs.net/zen-cart-support-helpdesk.php" target="_blank" rel="noopener">Help Desk</a>
<span><?= PwHome::esc($_SESSION['admin_name']??'Admin') ?></span></nav>
<header><strong>PRO-Webs</strong><b>Home Page Builder</b><small id="status"></small>
<button id="undo" title="Undo">&#8630;</button><button id="redo" title="Redo">&#8631;</button>
<span class="grow"></span><div id="devices"></div><span class="grow"></span>
<button id="preview">Preview</button><button id="draft">Save Draft</button><button id="publish">Publish</button></header>
<main><aside id="tools"><b>Add blocks</b><input type="search" placeholder="Search blocks..." id="search">
<div id="tiles"></div><hr><label>Revision history<select id="history"></select></label>
<button id="reset">Use original homepage</button></aside>
<div id="work"><div id="paper"><div id="canvas"></div><button id="add">+ Add section</button></div></div>
<aside id="settings"></aside></main>
<script type="application/json" id="pw-config"><?= json_encode($config,JSON_HEX_TAG|JSON_INVALID_UTF8_SUBSTITUTE) ?></script>
<script src="<?= PwHome::assets() ?>slides.js?preview=2"></script>
<script src="<?= PwHome::assets() ?>admin/editor.js?preview=4"></script>
</body></html>
<?php require DIR_WS_INCLUDES.'application_bottom.php'; ?>
