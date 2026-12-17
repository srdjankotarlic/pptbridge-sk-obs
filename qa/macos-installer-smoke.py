#!/usr/bin/env python3
"""Exercise the real installer against temporary folders, never the user's OBS."""
import hashlib
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile


def snapshot(path):
    return {str(p.relative_to(path)): hashlib.sha256(p.read_bytes()).hexdigest()
            for p in path.rglob('*') if p.is_file()}


def main():
    package, obs = map(Path, sys.argv[1:3])
    with tempfile.TemporaryDirectory(prefix='pptbridge-installer-') as directory:
        root = Path(directory)
        payload = root / 'package'
        shutil.copytree(package, payload)
        target = root / 'plugins'
        target.mkdir()
        installer = payload / '1-Install-PPTBridge-SK.command'
        text = installer.read_text()
        text = text.replace('TARGET_DIR="$HOME/Library/Application Support/obs-studio/plugins"',
                            f'TARGET_DIR="{target}"')
        text = text.replace('/Applications/OBS.app', str(obs))
        installer.write_text(text)
        commands = root / 'commands'
        commands.mkdir()
        def stub(name, body):
            path = commands / name
            path.write_text('#!/bin/bash\n' + body + '\n')
            path.chmod(0o755)
        stub('uname', 'echo x86_64')
        stub('pgrep', 'exit 1')
        stub('open', 'exit 0')
        # Simulate only the host version and CPU. Real lipo, ditto, codesign,
        # shlock and file moves validate the payload and installation behavior.
        stub('sw_vers', 'echo 15.7')
        env = {**os.environ, 'PATH': str(commands) + ':' + os.environ['PATH']}
        installed = target / 'pptbridge-obs.plugin'
        def run(label, success):
            result = subprocess.run(['/bin/bash', str(installer)], env=env,
                                    input='', text=True, capture_output=True)
            if (result.returncode == 0) != success:
                raise AssertionError(label + '\n' + result.stdout + result.stderr)
            print(label + ': PASS')
        for label in ('Fresh install', 'Reinstall'):
            run(label, True)
            assert snapshot(installed) == snapshot(payload / 'pptbridge-obs.plugin')
        baseline = snapshot(installed)
        stub('uname', 'echo arm64')
        run('Reject wrong CPU without replacing installed plugin', False)
        assert snapshot(installed) == baseline
        stub('uname', 'echo x86_64')
        stub('sw_vers', 'echo 11.7')
        run('Reject old macOS without replacing installed plugin', False)
        assert snapshot(installed) == baseline
        stub('sw_vers', 'echo 15.7')
        locale = payload / 'pptbridge-obs.plugin/Contents/Resources/locale/en-US.ini'
        original = locale.read_bytes()
        locale.write_bytes(original + b'\ncorruption\n')
        run('Reject invalid signature without replacing installed plugin', False)
        assert snapshot(installed) == baseline
        locale.write_bytes(original)
        stub('mv', 'case "$1" in */.pptbridge-install.*/pptbridge-obs.plugin) exit 1 ;; esac\nexec /bin/mv "$@"')
        run('Restore previous plugin after activation failure', False)
        assert snapshot(installed) == baseline
        (commands / 'mv').unlink()
        lock = target / '.pptbridge-install.lock'
        lock.write_text(str(os.getpid()) + '\n')
        run('Reject concurrent activation without replacing installed plugin', False)
        assert snapshot(installed) == baseline
        lock.unlink()
        assert not list(target.glob('.pptbridge-install.*'))


if __name__ == '__main__':
    main()
