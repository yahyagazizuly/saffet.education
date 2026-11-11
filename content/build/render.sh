#!/bin/zsh
# Prints both language versions to ../ with headless Chrome
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
cd "${0:a:h}"
print_pdf() { "$CHROME" --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=8000 --run-all-compositor-stages-before-draw --print-to-pdf="../$2.pdf" "file://$PWD/$1.html" 2>/dev/null }
print_pdf content-plan "Контент-план на месяц"
print_pdf content-plan-tr "Aylık İçerik Planı"
print_pdf ideas-ru "ideas/50 идей для съёмки"
print_pdf ideas-tr "ideas/Çekim İçin 50 Fikir"
print_pdf ideas-kk "ideas/Түсірілімге 50 идея"
print_pdf report-ru "report/Отчёт"
print_pdf report-tr "report/Rapor"
