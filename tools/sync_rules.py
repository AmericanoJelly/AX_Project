#!/usr/bin/env python3
"""SlideDesignRules.md 전문을 InterxDs.html 의 RULES_MD 상수로 동기화한다.
사용: python3 tools/sync_rules.py   (규칙 md 를 고친 뒤 실행)"""
import json, pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
md = (root / 'SlideDesignRules.md').read_text(encoding='utf8').strip()
js = json.dumps(md, ensure_ascii=False).replace('</', '<\\/').replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')
p = root / 'InterxDs.html'
s = p.read_text(encoding='utf8')
new, n = re.subn(r'/\*RULES_MD_START\*/.*?/\*RULES_MD_END\*/', lambda m: '/*RULES_MD_START*/const RULES_MD=' + js + ';/*RULES_MD_END*/', s, flags=re.S)
assert n == 1, 'RULES_MD 마커를 찾지 못했습니다'
p.write_text(new, encoding='utf8')
print('synced', len(md), 'chars')
