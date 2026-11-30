#!/bin/sh
# folha.sh saida.png colunas img1 img2 ... -> folha de contato
out=$1; cols=$2; shift 2
n=$#; inputs=""; i=0; f=""
for a in "$@"; do inputs="$inputs -i $a"; f="$f[$i]scale=640:-1[s$i];"; i=$((i+1)); done
rows=$(( (n + cols - 1) / cols )); lay=""; i=0
while [ $i -lt $n ]; do c=$((i % cols)); r=$((i / cols)); lay="$lay${lay:+|}$((c))_$((r))"; i=$((i+1)); done
# layout em pixels: precisa da altura da miniatura
h=$(ffprobe -v error -select_streams v -show_entries stream=width,height -of csv=p=0 $1 | awk -F, '{print int(640*$2/$1)}')
lay=$(echo "$lay" | tr '|' '\n' | awk -F_ -v h=$h '{printf "%s%d_%d", (NR>1?"|":""), $1*640, $2*h}')
ins=""; i=0; while [ $i -lt $n ]; do ins="$ins[s$i]"; i=$((i+1)); done
ffmpeg -loglevel error -y $inputs -filter_complex "$f${ins}xstack=inputs=$n:layout=$lay:fill=black" $out
