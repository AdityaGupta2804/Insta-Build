"""
Log preprocessor: extracts relevant error information from build logs,
removes noise, and chunks long logs for LLM consumption.
"""

import re


MAX_CONTEXT_LENGTH = 4000  # characters to send to LLM


def preprocess_logs(raw_logs: str) -> dict:
    """
    Preprocess build logs for LLM analysis.
    Returns structured data with error lines, context, and summary.
    """
    lines = raw_logs.split('\n')

    error_lines = []
    warning_lines = []
    context_lines = []

    error_patterns = [
        r'(?i)\berror\b',
        r'(?i)\bfailed\b',
        r'(?i)\bexception\b',
        r'(?i)\btraceback\b',
        r'(?i)\bfatal\b',
        r'(?i)\bcannot find\b',
        r'(?i)\bmodule not found\b',
        r'(?i)\bsyntax error\b',
        r'(?i)\btype error\b',
        r'(?i)\breference error\b',
        r'(?i)\bcommand failed\b',
        r'(?i)\bexit code [1-9]',
        r'(?i)\bnpm ERR\b',
        r'(?i)\bERROR\b',
    ]

    warning_patterns = [
        r'(?i)\bwarning\b',
        r'(?i)\bdeprecated\b',
    ]

    noise_patterns = [
        r'^\s*$',
        r'^npm warn',
        r'^added \d+ packages',
        r'^\s*\d+ packages? .* looking for funding',
        r'^run `npm fund`',
    ]

    for i, line in enumerate(lines):
        is_noise = any(re.search(p, line) for p in noise_patterns)
        if is_noise:
            continue

        is_error = any(re.search(p, line) for p in error_patterns)
        is_warning = any(re.search(p, line) for p in warning_patterns)

        if is_error:
            start = max(0, i - 2)
            end = min(len(lines), i + 3)
            error_lines.append({
                'line_number': i + 1,
                'content': line.strip(),
                'context': '\n'.join(lines[start:end])
            })
        elif is_warning:
            warning_lines.append({
                'line_number': i + 1,
                'content': line.strip()
            })

    error_text = '\n'.join([e['context'] for e in error_lines[:10]])
    if not error_text:
        error_text = '\n'.join(lines[-50:])

    if len(error_text) > MAX_CONTEXT_LENGTH:
        error_text = error_text[:MAX_CONTEXT_LENGTH] + "\n... [truncated]"

    return {
        'error_count': len(error_lines),
        'warning_count': len(warning_lines),
        'error_lines': error_lines[:10],
        'processed_text': error_text,
        'total_lines': len(lines),
        'has_errors': len(error_lines) > 0,
    }
