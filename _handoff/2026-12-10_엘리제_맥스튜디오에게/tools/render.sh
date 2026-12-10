cd /tmp/claude-0/s/634668176986/scratchpad/ser
curl -s -o /dev/null http://localhost:8773/ || (cd /home/user/poianopks.github.io && nohup python3 -m http.server 8773 >/dev/null 2>&1 &); sleep 1
for mode in short long; do
  N=$(python3 -c "import json,math;print(math.ceil(json.load(open('/tmp/claude-0/s/634668176986/scratchpad/ser/ser-'+'$mode'+'.json'))['end']*30))")
  Q=$(( (N+3)/4 ))
  for i in 0 1 2 3; do A=$((i*Q)); B=$(((i+1)*Q)); [ $B -gt $N ] && B=$N; node rec.js $mode $A $B $mode-p$i.mp4 > $mode-log$i.txt 2>&1 & done; wait
  printf "file $mode-p0.mp4\nfile $mode-p1.mp4\nfile $mode-p2.mp4\nfile $mode-p3.mp4\n" > $mode-parts.txt
  ffmpeg -loglevel error -y -f concat -i $mode-parts.txt -i ser-$mode.wav -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart schubert-serenade-$mode.mp4 && echo "$mode DONE"
done
