# src/build
This folder contains all of the build tooling for Conscipendium.

## build.py
build.py creates all of the HTML files in the dist folder. It also adds the necessary assets in a folder contained therein.
Flags:
--clean: Clears the cache and checks all files in src
--fails: Prints which files fail build.py
--unsafe: Drops files which would fail build.py before building

## check.py
Checks the content to ensure it meets quality guidelines.