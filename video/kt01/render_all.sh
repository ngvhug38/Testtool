#!/bin/bash
set -e
B=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/chrome-*/chrome-headless-shell|head -1)
M() { ffmpeg -v error -y -i out/$1.mp4 -c:v copy -af "loudnorm=I=-14:TP=-3:LRA=11,volume=0.8dB,alimiter=limit=0.6:attack=0.5:release=60:level=false,aresample=48000" -c:a aac -b:a 192k out/m_$1.mp4; }
npx remotion render src/index.ts Kt01 out/bgm.mp4 --browser-executable=$B --crf=18 --concurrency=3 > out-bgm.log 2>&1
M bgm
npx remotion render src/index.ts Kt01 out/nobgm.mp4 --browser-executable=$B --crf=18 --concurrency=3 --props=props-nobgm.json > out-nobgm.log 2>&1
M nobgm
for f in m_bgm m_nobgm; do echo $f $(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 out/$f.mp4); ffmpeg -hide_banner -i out/$f.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2; done
echo ALLDONE
