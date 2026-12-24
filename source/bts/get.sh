#!/bin/bash
# The Bureau of Transportation Statistics' flight-by-flight filings, one zip a month, newest first.
cd /home/claude/bts; get() { f="m_$1_$2.zip"; [ -s "$f" ] && unzip -tq "$f" >/dev/null 2>&1 && return; curl -s --retry 3 --max-time 900 -o "$f.part" "https://transtats.bts.gov/PREZIP/On_Time_Marketing_Carrier_On_Time_Performance_Beginning_January_2018_$1_$2.zip" && mv "$f.part" "$f"; echo "$(date +%T) $f $(stat -c %s $f)"; }; export -f get
echo "2026 10
2026 9
2026 8
2026 7
2026 6
2026 5
2026 4
2026 3
2026 2
2026 1
2025 12
2025 11" | xargs -P 3 -L 1 bash -c 'get $0 $1'
echo done
