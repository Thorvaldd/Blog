#!/bin/bash

# Run the Tailwind standalone CLI in watch mode for live CSS iteration.
# Use alongside `dotnet run` (Razor runtime compilation is enabled, so .cshtml edits hot-reload too).
# The CLI binary is downloaded automatically by `dotnet build` (EnsureTailwindCli target).

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Detect OS and set appropriate Tailwind CLI executable
if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    TAILWIND_EXE="$SCRIPT_DIR/../tools/tailwind/tailwindcss-linux-x64"
elif [[ "$OSTYPE" == "darwin"* ]]; then
    TAILWIND_EXE="$SCRIPT_DIR/../tools/tailwind/tailwindcss-macos-arm64"
elif [[ "$OSTYPE" == "msys" || "$OSTYPE" == "win32" ]]; then
    TAILWIND_EXE="$SCRIPT_DIR/../tools/tailwind/tailwindcss-windows-x64.exe"
else
    echo "Unsupported OS: $OSTYPE"
    exit 1
fi

# Check if Tailwind CLI exists
if [ ! -f "$TAILWIND_EXE" ]; then
    echo "Error: Tailwind CLI not found at $TAILWIND_EXE"
    echo "Run 'dotnet build' first to download the CLI"
    exit 1
fi

# Make executable (Linux/macOS)
if [[ "$OSTYPE" != "msys" && "$OSTYPE" != "win32" ]]; then
    chmod +x "$TAILWIND_EXE"
fi

# Run Tailwind in watch mode
"$TAILWIND_EXE" \
    -c "$SCRIPT_DIR/tailwind.config.js" \
    -i "$SCRIPT_DIR/Styles/input.css" \
    -o "$SCRIPT_DIR/wwwroot/css/app.css" \
    --watch