#!/usr/bin/env python3
"""Extract function/control/operation metadata; never execute or publish PDF scripts."""
import argparse
import importlib.util
import json
import pathlib
import subprocess
import tempfile

ROOT = pathlib.Path(__file__).resolve().parents[1]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('pdf', type=pathlib.Path)
    parser.add_argument('--output', type=pathlib.Path, required=True)
    args = parser.parse_args()
    spec = importlib.util.spec_from_file_location('scanner', ROOT / 'scripts/scan-adobe-sheet.py')
    scanner = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(scanner)
    reader = scanner.PdfReader(args.pdf)
    names = scanner.obj(reader.trailer['/Root'].get('/Names', {}))
    modules = [{'name': name, 'script': scanner.script(scanner.obj(ref))}
               for name, ref in scanner.named_pairs(names.get('/JavaScript'))]
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='adobe-private-source-') as temporary:
        private = pathlib.Path(temporary) / 'source.json'
        private.write_text(json.dumps({'modules': modules}))
        subprocess.run(['node', 'scripts/test-profiles.cjs', 'run', 'core', '--', 'node',
                        'scripts/inspect-adobe-menus.cjs', str(private), str(args.output.resolve())],
                       cwd=ROOT, check=True)


if __name__ == '__main__':
    main()
