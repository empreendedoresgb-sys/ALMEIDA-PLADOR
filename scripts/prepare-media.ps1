param([switch]$SkipVideo)

$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$logoSrc = Join-Path $root 'LOGO WEB ALMEIDA PLADUR'
$photoSrc = Join-Path $root 'ALMEIDA PLADUR TRABALHOS REALIZADOS FOTO DA GALLERIA'
$brandOut = Join-Path $root 'public\brand'
$mediaOut = Join-Path $root 'public\media'

New-Item -ItemType Directory -Force -Path $brandOut | Out-Null
New-Item -ItemType Directory -Force -Path $mediaOut | Out-Null

# 1. Copy official untouched SVGs
Copy-Item (Join-Path $logoSrc 'LOGO WEB ALMEIDA PLADUR-01.svg') (Join-Path $brandOut 'logo-stacked.svg') -Force
Copy-Item (Join-Path $logoSrc 'LOGO WEB ALMEIDA PLADUR-02.svg') (Join-Path $brandOut 'logo-stacked-dark-emblem.svg') -Force
Copy-Item (Join-Path $logoSrc 'LOGO WEB ALMEIDA PLADUR-3.svg') (Join-Path $brandOut 'logo-stacked-black-wordmark.svg') -Force
Copy-Item (Join-Path $logoSrc 'LOGO WEB ALMEIDA PLADUR-04.svg') (Join-Path $brandOut 'logo-horizontal.svg') -Force

# 2. Favicon derived strictly from original SVG by cropping viewBox around the AP emblem
$svgRaw = Get-Content (Join-Path $logoSrc 'LOGO WEB ALMEIDA PLADUR-01.svg') -Raw -Encoding UTF8
$faviconSvg = $svgRaw -replace 'viewBox="0 0 841\.89 595\.28"', 'viewBox="185 110 520 235"'
$faviconSvg = $faviconSvg -replace 'enable-background:new 0 0 841\.89 595\.28;', 'enable-background:new 185 110 520 235;'
[System.IO.File]::WriteAllText((Join-Path $root 'public\favicon.svg'), $faviconSvg, [System.Text.UTF8Encoding]::new($false))

function Convert-Image {
    param(
        [string]$SourceName,
        [string]$DestName,
        [int]$MaxWidth = 1920,
        [string]$FilterExtra = ''
    )
    $srcPath = Join-Path $photoSrc $SourceName
    $dstPath = Join-Path $mediaOut $DestName
    if (-not (Test-Path $srcPath)) {
        throw "Missing source image: $srcPath"
    }
    $vf = if ($FilterExtra) { "$FilterExtra,scale='min($MaxWidth,iw)':-2" } else { "scale='min($MaxWidth,iw)':-2" }
    & ffmpeg -y -v error -i $srcPath -vf $vf -sws_flags lanczos -q:v 2 $dstPath
    if ($LASTEXITCODE -ne 0) {
        throw "FFmpeg failed converting $SourceName -> $DestName"
    }
}

# 3. Hero, Promoter & Service reference images (up to 4K UHD 3840px without upscaling)
Convert-Image 'Galeria de projetos antes e depois 3.jpg' 'hero-living.jpg' 3840
Convert-Image 'Tetos falsos.jpg' 'service-tetos.jpg' 3840
Convert-Image 'Divisórias em Pladur.jpg' 'service-divisorias.jpg' 3840
Convert-Image 'Isolamento.jpg' 'service-isolamento.jpg' 3840
Convert-Image 'Barramento.jpg' 'service-barramento.jpg' 3840
Convert-Image 'Pintura.jpg' 'service-pintura.jpg' 3840
Convert-Image 'Decoração.jpg' 'service-decoracao.jpg' 3840
Convert-Image 'REMODELADOR PROMOTOR.webp' 'promotor-nandinho.jpg' 2400

# 4. Before / After pairs (clean split crops without center line)
Convert-Image 'Galeria de projetos antes e depois 4.jpg' 'ba-remodelacao-antes.jpg' 1200 'crop=iw*0.492:ih:0:0'
Convert-Image 'Galeria de projetos antes e depois 4.jpg' 'ba-remodelacao-depois.jpg' 1200 'crop=iw*0.492:ih:iw*0.508:0'

Convert-Image 'Galeria de projetos antes e depois 5.jpg' 'ba-teto-led-antes.jpg' 1200 'crop=iw*0.488:ih:iw*0.005:0'
Convert-Image 'Galeria de projetos antes e depois 5.jpg' 'ba-teto-led-depois.jpg' 1200 'crop=iw*0.488:ih:iw*0.507:0'

Convert-Image 'IMG-20251207-WA0022.jpg' 'ba-parede-antes.jpg' 1200
Convert-Image 'IMG-20251207-WA0021.jpg' 'ba-parede-depois.jpg' 1200

# 5. Curated real on-site project photos (deduplicated & watermark-free)
Convert-Image 'IMG-20251207-WA0017.jpg' 'sanitarios-01.jpg' 1400
Convert-Image 'IMG-20251207-WA0019.jpg' 'sanitarios-02.jpg' 1400
Convert-Image 'IMG-20251207-WA0016.jpg' 'sanitarios-03.jpg' 1400
Convert-Image 'IMG-20251207-WA0020.jpg' 'sanitarios-04.jpg' 1400
Convert-Image 'IMG-20251207-WA0014.jpg' 'sanitarios-05.jpg' 1200

Convert-Image 'IMG-20251207-WA0015.jpg' 'glasroc-01.jpg' 1200
Convert-Image 'IMG-20251207-WA0018.jpg' 'glasroc-02.jpg' 1400

Convert-Image 'FB_IMG_1765130748843.jpg' 'comercial-01.jpg' 1400
Convert-Image 'FB_IMG_1765130762644.jpg' 'comercial-02.jpg' 1400
Convert-Image 'FB_IMG_1765130769482.jpg' 'comercial-03.jpg' 1200

Convert-Image 'IMG-20251206-WA0039.jpg' 'moradia-01.jpg' 1400
Convert-Image 'IMG-20251206-WA0040.jpg' 'moradia-02.jpg' 1200
Convert-Image 'IMG-20251206-WA0036.jpg' 'moradia-03.jpg' 1200
Convert-Image 'IMG-20251206-WA0032.jpg' 'moradia-04.jpg' 1200
Convert-Image 'IMG-20251206-WA0034.jpg' 'moradia-05.jpg' 1200
Convert-Image 'FB_IMG_1765130816999.jpg' 'moradia-06.jpg' 1400

Convert-Image 'IMG-20251207-WA0022.jpg' 'porta-correr-01.jpg' 1400
Convert-Image 'IMG-20251207-WA0023.jpg' 'porta-correr-02.jpg' 1400
Convert-Image 'IMG-20251207-WA0021.jpg' 'porta-correr-03.jpg' 1400

Convert-Image 'FB_IMG_1765130852467.jpg' 'sala-lareira-01.jpg' 1200

# 5b. Additional unique photos & comparisons extracted from original folder
Convert-Image 'FB_IMG_1765130772227.jpg' 'corredor-teto-01.jpg' 1400
Convert-Image 'FB_IMG_1765130873968.jpg' 'teto-led-azul-01.jpg' 1200
Convert-Image 'FB_IMG_1765130877440.jpg' 'pilar-hidrofugo-01.jpg' 1200
Convert-Image 'IMG-20251206-WA0033.jpg' 'moradia-07-exaustor.jpg' 1400
Convert-Image 'IMG-20251206-WA0038.jpg' 'moradia-08-vao-antes.jpg' 1400
Convert-Image 'IMG-20251206-WA0037.jpg' 'moradia-09-vao-depois.jpg' 1400
Convert-Image 'Galeria de projetos antes e depois 1.jpg' 'ba-apartamento-arco.jpg' 1400
Convert-Image 'Galeria de projetos antes e depois 2.jpg' 'ba-sala-led-antes.jpg' 1200 'crop=iw*0.462:ih*0.950:iw*0.022:ih*0.024'
Convert-Image 'Galeria de projetos antes e depois 2.jpg' 'ba-sala-led-depois.jpg' 1200 'crop=iw*0.462:ih*0.950:iw*0.516:ih*0.024'
Convert-Image 'Galeria de projetos antes e depois 6.jpg' 'ba-cozinha-antes.jpg' 1200 'crop=iw*0.375:ih*0.83:iw*0.012:ih*0.155'
Convert-Image 'Galeria de projetos antes e depois 6.jpg' 'ba-cozinha-depois.jpg' 1200 'crop=iw*0.580:ih*0.83:iw*0.405:ih*0.155'
Convert-Image 'IMG-20251207-WA0035.jpg' 'estudo-peninsula-01.jpg' 1200
Convert-Image 'IMG-20251207-WA0036.jpg' 'estudo-peninsula-02.jpg' 1200

# 6. Scroll-controlled architectural showcase MP4 (1280x720, 24fps, dense keyframes for bidirectional scroll scrubbing)
$videoOut = Join-Path $mediaOut 'almeida-showcase.mp4'
$posterOut = Join-Path $mediaOut 'almeida-showcase-poster.jpg'
if (-not $SkipVideo -or -not (Test-Path $videoOut) -or -not (Test-Path $posterOut)) {

$f1 = Join-Path $mediaOut 'hero-living.jpg'
$f2 = Join-Path $mediaOut 'service-tetos.jpg'
$f3 = Join-Path $mediaOut 'service-divisorias.jpg'
$f4 = Join-Path $mediaOut 'service-decoracao.jpg'

$filterComplex = @(
    "[0:v]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,zoompan=z='min(zoom+0.0012,1.12)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=72:s=1920x1080:fps=24,format=yuv420p[v0];",
    "[1:v]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,zoompan=z='1.10-0.0012*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=72:s=1920x1080:fps=24,format=yuv420p[v1];",
    "[2:v]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,zoompan=z='min(zoom+0.0012,1.12)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=72:s=1920x1080:fps=24,format=yuv420p[v2];",
    "[3:v]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,zoompan=z='1.10-0.0012*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=72:s=1920x1080:fps=24,format=yuv420p[v3];",
    "[v0][v1]xfade=transition=fade:duration=0.5:offset=2.5[x1];",
    "[x1][v2]xfade=transition=fade:duration=0.5:offset=5.0[x2];",
    "[x2][v3]xfade=transition=fade:duration=0.5:offset=7.5[vout]"
) -join ''

& ffmpeg -y -v error -i $f1 -i $f2 -i $f3 -i $f4 -filter_complex $filterComplex -map '[vout]' -c:v libx264 -preset fast -crf 24 -g 2 -keyint_min 2 -sc_threshold 0 -pix_fmt yuv420p -movflags +faststart -an $videoOut
if ($LASTEXITCODE -ne 0) {
    throw 'FFmpeg failed generating almeida-showcase.mp4'
}

& ffmpeg -y -v error -i $videoOut -ss 00:00:00.1 -vframes 1 -q:v 3 $posterOut
if ($LASTEXITCODE -ne 0) {
    throw 'FFmpeg failed generating almeida-showcase-poster.jpg'
}
}

Write-Host 'Media preparation complete.'
Get-ChildItem $brandOut, $mediaOut | Select-Object Name, Length | Format-Table -AutoSize
