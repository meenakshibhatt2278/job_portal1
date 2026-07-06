@echo off
REM Always start Django using the project venv to avoid ImportError from system Python.
echo Starting Django with venv Python...
"%~dp0..\.venv\Scripts\python.exe" manage.py runserver
