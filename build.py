from pathlib import Path
base = Path(__file__).parent
html = (base/'index.html').read_text(encoding='utf8')
html = html.replace('<link rel="stylesheet" href="style.css">','<style>'+(base/'style.css').read_text(encoding='utf8')+'</style>')
for script in ['core.js','app.js']:
    html = html.replace(f'<script src="{script}"></script>','<script>'+(base/script).read_text(encoding='utf8')+'</script>')
(base/'MechKit.html').write_text(html, encoding='utf8')
