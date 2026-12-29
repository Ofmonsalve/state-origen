#!/bin/sh
# Rehace vivo147.js desde vivo146.js: cambios5 y luego cambios6, una sola vez
set -e
cp /home/claude/state-origen/src/parts/v146/vivo146.js /home/claude/state-origen/src/parts/v147/vivo147.js
python3 /home/claude/w146/nuevo147.py
python3 /home/claude/w146/nuevo147b.py
node --check /home/claude/state-origen/src/parts/v147/vivo147.js
