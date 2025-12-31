$in = 'c:\Users\Asus\Desktop\wish\family-vibe-378378.mp3'
$out = 'c:\Users\Asus\Desktop\wish\family-vibe-378378.b64'
$b = [Convert]::ToBase64String([IO.File]::ReadAllBytes($in))
$b -split '(.{76})' | Where-Object { $_ } | Set-Content -Path $out -Encoding ascii
