<?php
if (!defined('IS_ADMIN_FLAG')) exit;

final class PwHome
{
    public const TYPES=['Text','Image','Slider','Button','Columns','Spacer','Featured','Specials','New Products','Categories'];

    public static function assets(): string
    {
        return self::esc(rtrim(DIR_WS_CATALOG,'/').'/zc_plugins/'.basename(dirname(__DIR__)).'/'.basename(__DIR__).'/');
    }

    public static function catalogName(string $name): string
    {
        // Consume complete markup only. Measurements such as <5m are text.
        $markup='~<!--.*?-->|</?([a-z][a-z0-9:_-]*)(?=[\s/>])(?:[^<>"\']++|"[^"]*"|\'[^\']*\')*>~is';
        $plain=preg_replace_callback($markup,static function(array $tag): string {
            return strtolower($tag[1]??'')==='br' ? ' ' : '';
        },$name);
        return trim(html_entity_decode($plain??$name,ENT_QUOTES|ENT_HTML5,'UTF-8'));
    }

    private static function safeValue($value,$key): bool
    {
        if (!is_scalar($value)) return false;
        if (is_string($value) && !in_array($key,['padding','radius','height','seconds','count','columns','borderWidth'],true)) return true;
        if (!is_numeric($value)) return true;
        return is_finite((float)$value) && abs((float)$value)<=2147483647;
    }

    public static function valid($blocks): bool
    {
        $remaining=60;
        return self::checkList($blocks,$remaining,false);
    }

    private static function checkList($blocks,int &$remaining,bool $child): bool
    {
        if (!is_array($blocks) || array_values($blocks)!==$blocks || count($blocks)>60) return false;
        foreach ($blocks as $b) {
            if (!is_array($b) || !in_array($b['type']??null,self::TYPES,true)) return false;
            if (--$remaining<0 || ($child && $b['type']==='Columns')) return false;
            if (array_key_exists('widths',$b)) {
                $widths=$b['widths'];
                if ($b['type']!=='Columns' || !is_array($b['lanes']??null) ||
                    !is_array($widths) || array_values($widths)!==$widths ||
                    count($widths)!==count($b['lanes'])) return false;
                foreach ($widths as $width) {
                    if (!is_int($width) || $width<1 || $width>100) return false;
                }
                if (array_sum($widths)!==100) return false;
            }
            foreach ($b as $k=>$v) {
                if ($k==='widths') continue;
                if ($k==='lanes') {
                    if ($b['type']!=='Columns' || !is_array($v) || !$v || count($v)>6 || array_values($v)!==$v) return false;
                    foreach ($v as $lane) {
                        if (!self::checkList($lane,$remaining,true)) return false;
                    }
                    continue;
                }
                if ($k!=='slides' && !self::safeValue($v,$k)) return false;
            }
            if (array_key_exists('slides',$b) && $b['type']!=='Slider') return false;
            if ($b['type']==='Slider') {
                $slides=$b['slides']??[];
                if (!$slides || !is_array($slides) || array_values($slides)!==$slides || count($slides)>20) return false;
                foreach ($slides as $s) {
                    if (!is_array($s)) return false;
                    foreach ($s as $k=>$v) if (!self::safeValue($v,$k)) return false;
                }
            }
        }
        return true;
    }

    public static function esc($s): string
    {
        return htmlspecialchars((string)$s,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
    }

    private static function url($s): string
    {
        $s=trim((string)$s);
        if ($s==='' || preg_match('~[\x00-\x1f\\\\]~',$s) || str_starts_with($s,'//')) return '';
        if (preg_match('~^https?://[^/ ]+~i',$s)) return self::esc($s);
        if (str_contains($s,':')) return '';
        return self::esc((IS_ADMIN_FLAG && $s[0]!=='/' ? DIR_WS_CATALOG : '').$s);
    }

    private static function image($b): string
    {
        $src=self::url($b['image']??'');
        return $src ? '<img src="'.$src.'" alt="'.self::esc($b['alt']??'').'">' : '';
    }

    private static function link($b,$text): string
    {
        $url=self::url($b['link']??'');
        return $url && $text!=='' ? '<a href="'.$url.'">'.$text.'</a>' : $text;
    }

    private static function button($b): string
    {
        return empty($b['button']) || !self::url($b['link']??'') ? '' : self::link($b,'<span class="pwh-button">'.self::esc($b['button']).'</span>');
    }

    private static function heading(array $item, string $default=''): string
    {
        $title=trim((string)($item['heading']??$default));
        if (!empty($item['hideHeading']) || $title==='') return '';
        $tag=!empty($item['mainHeading']) ? 'h1' : 'h2';
        return "<$tag>".self::esc($title)."</$tag>";
    }

    private static function decoration(array $b): string
    {
        $css='';
        $border=$b['border']??'none';
        if (in_array($border,['solid','dotted','dashed','double'],true)) {
            $width=max(1,min(16,(int)($b['borderWidth']??1)));
            $color=preg_match('/^#[a-f0-9]{6}$/iD',$b['borderColor']??'') ? $b['borderColor'] : '#cbd4e1';
            $css.="border:{$width}px $border $color;";
        }
        if (!empty($b['radius'])) $css.='border-radius:'.max(0,min(100,(int)$b['radius'])).'px;';
        return $css;
    }

    private static function effect(array $b): string
    {
        $effect=$b['effect']??'none';
        return in_array($effect,['bump','lift','shadow','glow'],true) ? ' data-pwh-effect="'.$effect.'"' : '';
    }

    private static function grid($b): string
    {
        global $db;
        if (!IS_ADMIN_FLAG && defined('CUSTOMERS_APPROVAL') && CUSTOMERS_APPROVAL==='1' && !zen_is_logged_in()) return '';
        $lang=(int)$GLOBALS["_SESSION"]['languages_id'];
        $cols=max(1,min(6,(int)($b['columns']??3)));
        if (!IS_ADMIN_FLAG) {
            $width=max((int)SMALL_IMAGE_WIDTH,(int)ceil(1200/$cols));
            $height=(int)round($width*SMALL_IMAGE_HEIGHT/max(1,(int)SMALL_IMAGE_WIDTH));
        }
        $limit=max(1,min(24,(int)($b['count']??3)));
        $type=$b['type'];
        $cats=$type==='Categories';
        if ($cats) {
            $sql='SELECT c.categories_id id,d.categories_name title,c.categories_image img FROM '.TABLE_CATEGORIES.' c JOIN '.TABLE_CATEGORIES_DESCRIPTION." d ON c.categories_id=d.categories_id WHERE c.categories_status=1 AND c.parent_id=0 AND d.language_id=$lang ORDER BY c.sort_order,title";
        } else {
            // Filter the product pool before sampling. Multiple promotion rows
            // for one product must not increase its chance of selection.
            $eligible=match($type) {
                'Featured'=>' AND EXISTS (SELECT 1 FROM '.TABLE_FEATURED.' f WHERE f.products_id=p.products_id AND f.status=1)',
                'Specials'=>' AND EXISTS (SELECT 1 FROM '.TABLE_SPECIALS.' s WHERE s.products_id=p.products_id AND s.status=1)',
                'New Products'=>zen_get_new_date_range(),
            };
            if ($type!=='New Products') {
                $eligible.=' AND (p.products_date_available IS NULL OR p.products_date_available<=NOW())';
            }
            // One seed per product grid, stable across edits in this editor tab.
            static $slot=0;
            $base=IS_ADMIN_FLAG ? (int)($_POST['previewSeed']??0) : random_int(1,1000000000);
            $seed=($base & 0x3fffffff) + (++$slot * 7919);
            $sql='SELECT p.products_id id,d.products_name title,p.products_image img FROM '.TABLE_PRODUCTS.' p JOIN '.TABLE_PRODUCTS_DESCRIPTION." d ON p.products_id=d.products_id WHERE p.products_status=1 AND d.language_id=$lang $eligible ORDER BY RAND($seed)";
        }
        $items='';
        $cardStyle=!empty($b['cardBorder']) ? self::decoration($b) : '';
        $cardEffect=!empty($b['cardEffect']) ? self::effect($b) : '';
        foreach ($db->Execute("$sql LIMIT $limit") as $r) {
            $id=(int)$r['id'];
            $name=self::catalogName((string)$r['title']);
            $title=self::esc($name);
            // zen_image cleans raw markup, so pass the escaped label to preserve literal < signs.
            $img=IS_ADMIN_FLAG
                ? ($r['img'] ? self::image(['image'=>'images/'.$r['img'],'alt'=>$name]) : '')
                : (string)zen_image(DIR_WS_IMAGES.($r['img']??''),$title,$width,$height,'loading="lazy"');
            $card=$img.'<strong>'.$title.'</strong>';
            if (!IS_ADMIN_FLAG) {
                $url=$cats ? zen_href_link(FILENAME_DEFAULT,'cPath='.zen_get_generated_category_path_rev($id)) : zen_href_link(zen_get_info_page($id),'products_id='.$id);
                $card='<a href="'.$url.'">'.$card.'</a>';
                if (!$cats && !empty($b['prices'])) $card.='<div>'.zen_get_products_display_price($id).'</div>';
            }
            if (IS_ADMIN_FLAG) $card='<a href="#" draggable="false">'.$card.'</a>';
            $items.='<div class="pwh-card"'.$cardEffect.' data-pwh-style="'.$cardStyle.'">'.$card.'</div>';
        }
        if (!$items) return IS_ADMIN_FLAG ? '<p>No active items in this language</p>' : '';
        return self::heading($b,$type).'<div class="pwh-grid" data-pwh-style="--cols:'.$cols.'">'.$items.'</div>';
    }

    private static function slider($b): string
    {
        $out='';
        foreach ($b['slides'] as $s) {
            $out.='<div class="pwh-slide"'.($out ? ' hidden':'').'>'.self::image($s).'<div>'.self::heading($s).self::button($s).'</div></div>';
        }
        $delay=empty($b['auto']) ? 0 : min(60,max(2,(int)($b['seconds']??5)));
        $labels=[];
        foreach (['controls'=>'Slideshow controls','slide'=>'Show slide','play'=>'Play','pause'=>'Pause'] as $key=>$fallback) {
            $constant='PW_HOME_'.strtoupper($key);
            $labels[]='data-'.$key.'="'.self::esc(defined($constant) ? constant($constant) : $fallback).'"';
        }
        return '<div class="pwh-slider" '.implode(' ',$labels).' data-delay="'.$delay.'">'.$out.'</div>';
    }

    private static function columns(array $block): string
    {
        $lanes=$block['lanes'];
        $content='';
        $hasContent=false;
        foreach ($lanes as $number=>$lane) {
            $html=self::render($lane);
            if ($html!=='') $hasContent=true;
            $content.='<div class="pwh-lane" data-lane="'.$number.'">'.$html.'</div>';
        }
        if (!IS_ADMIN_FLAG && !$hasContent) return '';
        // Fractional tracks divide the space remaining after the grid gaps.
        $tracks='';
        if (isset($block['widths'])) {
            $parts=array_map(static fn(int $width): string => 'minmax(0,'.$width.'fr)', $block['widths']);
            $tracks=';--pwh-tracks:'.implode(' ',$parts);
        }
        return '<div class="pwh-columns" data-pwh-style="--lanes:'.count($lanes).$tracks.'">'.$content.'</div>';
    }

    public static function render(array $blocks): string
    {
        if (!self::valid($blocks)) return '';
        $html='';
        foreach ($blocks as $i=>$b) {
            $text=nl2br(self::esc($b['text']??''));
            $inside=match($b['type']) {
                'Slider'=>self::slider($b),
                'Text'=>self::heading($b).$text,
                'Columns'=>isset($b['lanes']) ? self::columns($b) : '<div class="pwh-grid" data-pwh-style="--cols:2"><div>'.$text.'</div><div>'.nl2br(self::esc($b['right']??'')).'</div></div>',
                'Spacer'=>'<div data-pwh-style="height:'.min(500,max(0,(int)($b['height']??30))).'px"></div>',
                'Image'=>self::link($b,self::image($b)) ?: (IS_ADMIN_FLAG?'Choose an image':''),
                'Button'=>self::button($b),
                default=>self::grid($b)
            };
            if ($inside==='' && IS_ADMIN_FLAG && in_array($b['type'],['Text','Button'],true)) $inside='<span></span>';
            if ($inside==='') continue;
            $style='padding:'.max(0,min(100,(int)($b['padding']??0))).'px;';
            foreach (['color','background'] as $key) {
                if (preg_match('/^#[a-f0-9]{6}$/i',$b[$key]??'')) $style.=$key.':'.$b[$key].';';
            }
            if (in_array($b['align']??'',['left','center','right'],true)) $style.='text-align:'.$b['align'].';';
            if (empty($b['cardBorder'])) $style.=self::decoration($b);
            if (!empty($b['linkHover'])) {
                $color=preg_match('/^#[a-f0-9]{6}$/iD',$b['hoverColor']??'') ? $b['hoverColor'] : '#0757b7';
                $style.='--pwh-hover:'.$color.';--pwh-line:'.(!empty($b['underline'])?'underline':'none').';';
                $style.='--pwh-image:'.(!empty($b['imageFade'])?'0.75':'1').';';
                if (!empty($b['hoverFill']) && preg_match('/^#[a-f0-9]{6}$/iD',$b['hoverBackground']??'#e7f0ff')) {
                    $style.='--pwh-fill:'.($b['hoverBackground']??'#e7f0ff').';';
                } else {
                    $style.='--pwh-fill:initial;';
                }
            }
            if (in_array($b['type'],['Button','Slider'],true)) {
                foreach (['buttonBackground'=>'bg','buttonColor'=>'text','buttonHoverBackground'=>'hover-bg','buttonHoverColor'=>'hover-text'] as $key=>$suffix) {
                    if (preg_match('/^#[a-f0-9]{6}$/iD',$b[$key]??'')) {
                        $style.='--pwh-btn-'.$suffix.':'.$b[$key].';';
                    }
                }
                $style.='--pwh-line:'.(!empty($b['underline'])?'underline':'none').';';
            }
            $effect=empty($b['cardEffect']) ? self::effect($b) : '';
            $links=!empty($b['linkHover']) ? ' data-pwh-links="yes"' : '';
            $html.='<section class="pwh"'.$links.$effect.' data-block="'.$i.'" data-pwh-style="'.$style.'">'.$inside.'</section>';
        }
        return $html;
    }
}
