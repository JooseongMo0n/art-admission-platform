#!/bin/bash
cd "$(dirname "$0")/../.."

# 159번째 줄부터 고유 대학명 추출
universities=$(tail -n +159 ../ai/resources/수시_학생부.csv | cut -d',' -f2 | sort -u)

total=$(echo "$universities" | wc -l | tr -d ' ')
count=0

for univ in $universities; do
  count=$((count + 1))
  echo ""
  echo "========== [$count/$total] $univ =========="
  node scripts/cutline/extract-susi.js "$univ" 2>&1 | tail -5
  
  # rate limit 방지를 위해 2초 대기
  sleep 2
done

echo ""
echo "========== 전체 완료 =========="
