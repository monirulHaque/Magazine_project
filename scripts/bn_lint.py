#!/usr/bin/env python3
"""bn_lint.py - flag common house-style issues in Bangla Markdown.
Usage: python bn_lint.py "issues/**/*.md" [--fix]
"""
import glob, re, sys

BN = "ঀ-৿"
RULES = [
    (re.compile(rf"(?<![{BN}])ভুত(?=ের|ে|$|[^{BN}])"), "ভূত", "ভূত বানান (ঊ-কার)"),
    (re.compile(r"[ \t]+।"), "।", "দাঁড়ির আগে স্পেস"),
    (re.compile(r"(?<=\S) {2,}(?=\S)"), " ", "একাধিক স্পেস"),
    (re.compile(r"\.\.\."), "…", "তিন ডট → …"),
]
LATIN_NUM = re.compile(r"(?<![\w/.:-])[0-9]+(?![\w/.:-])")
FENCE = "`" * 3                                   # a Markdown code fence


def lint(path, fix):
    with open(path, encoding="utf-8") as f:
        lines = f.read().splitlines(keepends=True)
    out, in_code, in_front, issues = [], False, False, 0
    for n, line in enumerate(lines, 1):
        s = line.strip()
        if n == 1 and s == "---":
            in_front = True
        elif in_front:
            in_front = s != "---"
        elif s.startswith(FENCE):
            in_code = not in_code
        elif not in_code:
            for rx, repl, msg in RULES:
                if rx.search(line):
                    print(f"{path}:{n}: {msg}")
                    issues += 1
                    if fix:
                        line = rx.sub(repl, line)
            if re.search(f"[{BN}]", line) and LATIN_NUM.search(line):
                print(f"{path}:{n}: ইংরেজি অঙ্ক; বাংলা অঙ্ক ব্যবহার করবেন?")
                issues += 1
        out.append(line)
    if fix:
        with open(path, "w", encoding="utf-8") as f:
            f.write("".join(out))
    return issues


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")      # Bangla output on Windows consoles
    fix = "--fix" in sys.argv
    files = [p for a in sys.argv[1:] if a != "--fix" for p in glob.glob(a, recursive=True)]
    total = sum(lint(p, fix) for p in files)
    print(f"\n{total} issue(s) in {len(files)} file(s)")
