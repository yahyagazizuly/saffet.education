#!/bin/zsh
# Prints build/<name>.html to ../<out>.pdf with headless Chrome
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
cd "${0:a:h}"
"$CHROME" --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=8000 --run-all-compositor-stages-before-draw --print-to-pdf="../$2.pdf" "file://$PWD/$1.html" 2>/dev/null
