#!/bin/sh
# Start the Course Site Editor on Linux or macOS (needs python3).
cd "$(dirname "$0")" || exit 1
if [ -f _editor-next/course_editor.py ]; then
  echo "Installing the update..."
  rm -rf _editor-old
  if mv _editor _editor-old && mv _editor-next _editor; then
    rm -rf _editor-old
    echo "Update installed."
  else
    [ -d _editor ] || mv _editor-old _editor
    echo "The update could not be installed. The old version starts now."
  fi
fi
exec python3 -I _editor/course_editor.py "$@"
