"""
CLI entry point for AI log analysis.
Called by the Express backend: python3 ai_core/analyze_cli.py <build_id>
"""

import sys
import os
import json

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from ai_core.preprocessor import preprocess_logs
from ai_core.analyzer import analyze_build_logs


def main():
    if len(sys.argv) < 2:
        print(json.dumps({"error": "Usage: python3 analyze_cli.py <build_id>"}))
        sys.exit(1)

    build_id = sys.argv[1]
    builds_dir = os.path.join(os.path.dirname(__file__), '..', 'builds', build_id)
    logs_path = os.path.join(builds_dir, 'logs.txt')

    if not os.path.exists(logs_path):
        print(json.dumps({"error": f"Logs not found for build {build_id}"}))
        sys.exit(1)

    with open(logs_path, 'r', encoding='utf-8') as f:
        raw_logs = f.read()

    if not raw_logs.strip():
        print(json.dumps({"error": "Build logs are empty"}))
        sys.exit(1)

    preprocessed = preprocess_logs(raw_logs)
    analysis = analyze_build_logs(preprocessed['processed_text'])

    print(json.dumps(analysis))


if __name__ == "__main__":
    main()
