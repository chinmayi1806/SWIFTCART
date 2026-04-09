#!/usr/bin/env python
import os
import sys
from pathlib import Path


BASE_DIR = Path(__file__).resolve().parent
LOCAL_PACKAGES = BASE_DIR / ".packages"
LEGACY_PACKAGES = Path(r"C:\Users\CHINMAYI\OneDrive\Documents\New project\backend\.packages")

for package_path in [LOCAL_PACKAGES, LEGACY_PACKAGES]:
    if package_path.exists():
        sys.path.insert(0, str(package_path))


def main():
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "ecommerce.settings")
    try:
        from django.core.management import execute_from_command_line
    except ImportError as exc:
        raise ImportError(
            "Couldn't import Django. Are you sure it's installed and available on your "
            "PYTHONPATH environment variable? Did you forget to activate a virtual environment?"
        ) from exc
    execute_from_command_line(sys.argv)


if __name__ == "__main__":
    main()
