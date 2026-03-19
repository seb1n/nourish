#!/bin/bash
unset CI
unset CURSOR_TRACE_ID
export CI=false
cd "$(dirname "$0")"
exec npx expo start --lan
