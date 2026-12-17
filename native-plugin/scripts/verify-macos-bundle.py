#!/usr/bin/env python3
"""Reject a release whose CPU, version or advertised macOS differs from its binary."""
import plistlib
from pathlib import Path
import re
import subprocess
import sys


def version(value):
    return tuple((list(map(int, value.split('.'))) + [0, 0, 0])[:3])


def main():
    bundle = Path(sys.argv[1])
    expected_arch, expected_version = sys.argv[2:4]
    with (bundle / 'Contents/Info.plist').open('rb') as f:
        info = plistlib.load(f)
    binary = bundle / 'Contents/MacOS' / info['CFBundleExecutable']
    arches = subprocess.check_output(['lipo', '-archs', str(binary)], text=True).split()
    if arches != [expected_arch]:
        raise ValueError(f'Expected only {expected_arch}, found {arches}')
    for key in ('CFBundleShortVersionString', 'CFBundleVersion'):
        if info[key] != expected_version:
            raise ValueError(f'{key} is {info[key]}, expected {expected_version}')
    commands = subprocess.check_output(['otool', '-l', str(binary)], text=True)
    match = re.search(r'cmd LC_BUILD_VERSION\b.*?\bminos ([\d.]+)', commands, re.S)
    if not match:
        match = re.search(r'cmd LC_VERSION_MIN_MACOSX\b.*?\bversion ([\d.]+)', commands, re.S)
    if not match or version(match[1]) != version(info['LSMinimumSystemVersion']):
        raise ValueError('Mach-O minimum macOS does not match Info.plist')
    rpaths = re.findall(r'cmd LC_RPATH\b.*?\bpath (.*?) \(offset', commands, re.S)
    if rpaths != ['@executable_path/../Frameworks']:
        raise ValueError(f'Expected host-relative OBS search path, found {rpaths}')
    for locale in ('en-US', 'en-GB'):
        if not (bundle / f'Contents/Resources/locale/{locale}.ini').stat().st_size:
            raise ValueError(f'Missing locale {locale}')
    print(f'Bundle verified: {expected_arch}, v{expected_version}, macOS {match[1]}+')


if __name__ == '__main__':
    main()
