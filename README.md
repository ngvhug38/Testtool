# Testtool

## Vendored: PPT Master skill

`vendor/ppt-master/` is an unmodified copy of the `skills/ppt-master` folder
from [hugohe3/ppt-master](https://github.com/hugohe3/ppt-master)
(MIT, Copyright (c) 2025-2026 Hugo He; see `vendor/ppt-master/LICENSE`).

- Upstream commit: `36da87803977e55bb6ea5de6ec1deab18f4656c2`
- Skill version: 6.10.1

Do not edit files in that folder. The skill's integrity check
(`scripts/attribution_guard.py`) refuses to run if its attribution files or
gate scripts have been changed.

### Setup

```bash
pip install -r vendor/ppt-master/requirements.txt
```

It is registered as a Claude Code project skill through the symlink
`.claude/skills/ppt-master -> ../../vendor/ppt-master`, so Claude Code loads it
automatically when this repository is opened.

Then ask, for example, "Create a PPT from projects/my-deck/sources/report.pdf".

### Updating

```bash
git clone --depth 1 https://github.com/hugohe3/ppt-master /tmp/ppt-master
rm -rf vendor/ppt-master
cp -a /tmp/ppt-master/skills/ppt-master vendor/ppt-master
```

Then update the upstream commit listed above.
