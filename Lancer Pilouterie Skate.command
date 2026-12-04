#!/bin/zsh
exec /usr/bin/python3 -B "${0:A:h}/server/launch.py" "$@"
